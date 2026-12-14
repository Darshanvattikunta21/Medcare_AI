import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { medicines } from "@medicare/core";
import { asTrimmedString } from "../lib/validation";
import { inferMedicineSuggestionsFromText } from "./medication-safety.service";

type OcrPayload = {
  doctorName?: string;
  patientName?: string;
  notes?: string;
  medicines?: string[];
  fileName?: string;
  fileType?: string;
  fileContentBase64?: string;
};

export type BufferOcrResult = {
  text: string;
  confidence: number;
  provider: string;
  warning?: string;
};

type TesseractWorkerLike = {
  recognize: (image: Buffer) => Promise<{ data?: { text?: string; confidence?: number } }>;
  terminate: () => Promise<unknown>;
};

let workerPromise: Promise<TesseractWorkerLike> | null = null;
let recognizeChain: Promise<unknown> = Promise.resolve();

function resolveLocalLangPath() {
  try {
    const pkgDir = path.dirname(require.resolve("@tesseract.js-data/eng"));
    const bestIntDir = path.join(pkgDir, "4.0.0_best_int");
    if (fs.existsSync(path.join(bestIntDir, "eng.traineddata.gz"))) {
      return bestIntDir;
    }
    const baseDir = path.join(pkgDir, "4.0.0");
    if (fs.existsSync(path.join(baseDir, "eng.traineddata.gz"))) {
      return baseDir;
    }
  } catch {
    // Fallback to tesseract.js default
  }
  return undefined;
}

async function getTesseractWorker(): Promise<TesseractWorkerLike> {
  if (!workerPromise) {
    workerPromise = (async () => {
      const { createWorker } = await import("tesseract.js");
      const langPath = resolveLocalLangPath();
      const cachePath = path.join(os.tmpdir(), "medicare-tesseract-cache");
      fs.mkdirSync(cachePath, { recursive: true });
      const worker = await createWorker(
        "eng",
        1,
        langPath ? { langPath, gzip: true, cachePath } : { cachePath }
      );
      return worker as unknown as TesseractWorkerLike;
    })().catch((err) => {
      workerPromise = null;
      throw err;
    });
  }
  return workerPromise;
}

function enqueueOcr<T>(task: () => Promise<T>): Promise<T> {
  const run = recognizeChain.then(task, task);
  recognizeChain = run.catch(() => undefined);
  return run;
}

function isLikelyPlainText(buffer: Buffer) {
  if (buffer.length === 0) return false;
  // Reject binary file signatures
  if (
    (buffer[0] === 0xff && buffer[1] === 0xd8) || // JPEG
    (buffer[0] === 0x89 && buffer[1] === 0x50) || // PNG
    buffer.subarray(0, 5).toString("ascii") === "%PDF-"
  ) {
    return false;
  }
  const sample = buffer.subarray(0, Math.min(buffer.length, 512));
  let printable = 0;
  for (const byte of sample) {
    if (byte === 9 || byte === 10 || byte === 13 || (byte >= 32 && byte <= 126)) {
      printable++;
    }
  }
  return printable / sample.length > 0.85;
}

function extractPdfStringsFromContent(content: string) {
  const chunks: string[] = [];
  const literalRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)/g;
  let match: RegExpExecArray | null;
  while ((match = literalRegex.exec(content)) !== null) {
    const cleaned = match[1]
      .replace(/\\n/g, "\n")
      .replace(/\\r/g, " ")
      .replace(/\\t/g, " ")
      .replace(/\\([()\\])/g, "$1")
      .trim();
    if (cleaned.length >= 2 && /[a-zA-Z0-9]/.test(cleaned)) {
      chunks.push(cleaned);
    }
  }
  return chunks.join(" ");
}

function extractTextFromPdfBuffer(buffer: Buffer): string {
  const raw = buffer.toString("latin1");
  const pieces: string[] = [];

  // 1. Decompress FlateDecode / compressed PDF streams
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let streamMatch: RegExpExecArray | null;
  while ((streamMatch = streamRegex.exec(raw)) !== null) {
    const streamBytes = Buffer.from(streamMatch[1], "latin1");
    try {
      const inflated = zlib.inflateSync(streamBytes).toString("latin1");
      const text = extractPdfStringsFromContent(inflated);
      if (text) pieces.push(text);
    } catch {
      const text = extractPdfStringsFromContent(streamMatch[1]);
      if (text) pieces.push(text);
    }
  }

  // 2. Fallback: raw text literals outside streams
  if (pieces.length === 0) {
    const rawLiterals = extractPdfStringsFromContent(raw);
    if (rawLiterals) pieces.push(rawLiterals);
  }

  return pieces.join("\n").trim();
}

function extractEmbeddedJpegFromPdf(buffer: Buffer): Buffer | null {
  const start = buffer.indexOf(Buffer.from([0xff, 0xd8, 0xff]));
  if (start === -1) return null;
  const end = buffer.indexOf(Buffer.from([0xff, 0xd9]), start + 3);
  if (end === -1) return null;
  return buffer.subarray(start, end + 2);
}

function isSupportedImageBuffer(buffer: Buffer, mimeType?: string, fileName?: string) {
  const mime = (mimeType ?? "").toLowerCase();
  const ext = path.extname(fileName ?? "").toLowerCase();
  const hasJpegMagic = buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const hasPngMagic = buffer.length >= 4 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  const hasBmpMagic = buffer.length >= 2 && buffer[0] === 0x42 && buffer[1] === 0x4d;
  if (hasJpegMagic || hasPngMagic || hasBmpMagic) return true;
  return ["image/jpeg", "image/jpg", "image/png", "image/bmp", "image/tiff"].includes(mime) || [".jpg", ".jpeg", ".png", ".bmp", ".tif", ".tiff"].includes(ext);
}

export async function terminateOcrWorker() {
  if (workerPromise) {
    try {
      const worker = await workerPromise;
      await worker.terminate();
    } catch {
      // Ignore cleanup errors
    } finally {
      workerPromise = null;
    }
  }
}

export async function recognizeTextFromBuffer(
  buffer: Buffer,
  mimeType?: string,
  fileName?: string
): Promise<BufferOcrResult> {
  if (!buffer || buffer.length === 0) {
    return { text: "", confidence: 0, provider: "none" };
  }

  const mime = (mimeType ?? "").toLowerCase();
  const ext = path.extname(fileName ?? "").toLowerCase();

  if (mime.startsWith("text/") || ext === ".txt" || isLikelyPlainText(buffer)) {
    const text = buffer.toString("utf8").trim();
    return {
      text,
      confidence: text ? 0.96 : 0,
      provider: "local-text-parser"
    };
  }

  const isPdf = mime === "application/pdf" || ext === ".pdf" || buffer.subarray(0, 5).toString("ascii") === "%PDF-";
  if (isPdf) {
    const pdfText = extractTextFromPdfBuffer(buffer);
    if (pdfText.length >= 6) {
      return {
        text: pdfText,
        confidence: 0.9,
        provider: "local-pdf-text-parser"
      };
    }

    const embeddedJpeg = extractEmbeddedJpegFromPdf(buffer);
    if (embeddedJpeg) {
      return recognizeTextFromBuffer(embeddedJpeg, "image/jpeg", "embedded-page.jpg");
    }

    return {
      text: "",
      confidence: 0,
      provider: "local-pdf-text-parser",
      warning: "Scanned PDF contains no embedded readable text or JPEG image."
    };
  }

  if (!isSupportedImageBuffer(buffer, mimeType, fileName)) {
    return {
      text: "",
      confidence: 0,
      provider: "tesseract-unsupported-format",
      warning: "Unsupported image format for OCR. Please upload JPEG or PNG."
    };
  }

  try {
    const result = await enqueueOcr(async () => {
      const worker = await getTesseractWorker();
      return worker.recognize(buffer);
    });
    const text = (result.data?.text ?? "").trim();
    const rawConf = typeof result.data?.confidence === "number" ? result.data.confidence : 0;
    const normalizedConf = text ? Math.max(0.4, Math.min(0.98, rawConf > 1 ? rawConf / 100 : rawConf)) : 0;

    return {
      text,
      confidence: normalizedConf,
      provider: "tesseract-ocr"
    };
  } catch (err) {
    const warning = err instanceof Error ? err.message : "OCR engine error";
    return {
      text: "",
      confidence: 0,
      provider: "tesseract-ocr",
      warning
    };
  }
}

function decodePlainTextContent(base64?: string) {
  if (!base64) {
    return "";
  }

  try {
    const raw = Buffer.from(base64, "base64");
    if (!isLikelyPlainText(raw)) {
      return "";
    }
    return raw.toString("utf8");
  } catch {
    return "";
  }
}

function unique<T>(values: T[]) {
  return [...new Set(values)];
}

function extractDoctorName(text: string, fallback?: string) {
  const explicit = asTrimmedString(fallback, "doctorName");
  if (explicit) return explicit;

  const match = text.match(/\bdr\.?\s+[a-z][a-z.'-]*(?:\s+[a-z][a-z.'-]*){0,2}/i);
  return match ? match[0].trim() : "Dr. Mehta";
}

function extractPatientName(text: string, fallback?: string) {
  const explicit = asTrimmedString(fallback, "patientName");
  if (explicit) return explicit;

  const match = text.match(/patient(?:\s*name)?[:\s-]+([a-z][a-z\s.'-]{1,35}?)(?=\r?\n|,|\bage\b|\bdob\b|\bdate\b|$)/i);
  return match?.[1]?.trim() || "Patient";
}

function extractDosageSummary(text: string, selectedMedicines: string[]) {
  const lines = text
    .split(/\r?\n|\|/)
    .map((item) => item.trim())
    .filter(Boolean);

  const dosageLines = lines.filter((line) =>
    /\b(\d+\s?(?:mg|ml|mcg|iu)|[01]-[01]-[01]|od|bd|tds|qid|hs|sos|once|twice|thrice|after meals|before meals|daily|night|\d+\s*days?)\b/i.test(line)
  );

  if (dosageLines.length > 0) {
    return unique(dosageLines).slice(0, 8);
  }

  return selectedMedicines.map((name) => `${name}: verify dosage with pharmacist`);
}

function buildExtractedPayload(
  payload: OcrPayload,
  recognizedText: string,
  provider: string,
  ocrConfidence?: number
) {
  const fileHints = [recognizedText, payload.notes, payload.fileName].filter(Boolean).join("\n");
  const explicitMedicineNames = (payload.medicines ?? []).map((item) => item.trim()).filter(Boolean);
  const inferredMedicines = inferMedicineSuggestionsFromText(fileHints).map((item) => item.name);
  const selectedMedicines = unique(
    [...explicitMedicineNames, ...inferredMedicines].filter(Boolean)
  );
  const extractedText = [recognizedText, payload.notes, payload.fileName].filter(Boolean).join("\n").trim();
  const baseConf = ocrConfidence && ocrConfidence > 0 ? Math.round(ocrConfidence * 100) : 48;
  const confidenceScore = Math.min(
    96,
    Math.max(
      baseConf,
      48 +
        selectedMedicines.length * 12 +
        (recognizedText ? 18 : 0) +
        (payload.fileContentBase64 ? 8 : 0) +
        (payload.doctorName ? 6 : 0) +
        (payload.patientName ? 6 : 0)
    )
  );

  const validationIssues: string[] = [];
  if (!payload.fileContentBase64 && !recognizedText) {
    validationIssues.push("No source image or PDF was attached, so OCR relied on typed metadata only.");
  }
  if (!recognizedText) {
    validationIssues.push("The uploaded file could not be converted into readable text locally.");
  }
  if (selectedMedicines.length === 0) {
    validationIssues.push("No medicine names were confidently extracted from the prescription.");
  }

  const ocrStatus =
    selectedMedicines.length === 0 ? "failed" : confidenceScore < 70 || validationIssues.length > 1 ? "low_confidence" : "completed";

  return {
    ocrProvider: provider,
    ocrStatus,
    confidence: `${confidenceScore}%`,
    doctorName: extractDoctorName(fileHints, payload.doctorName),
    patientName: extractPatientName(fileHints, payload.patientName),
    medicines: selectedMedicines.length > 0 ? selectedMedicines : medicines.slice(0, 1).map((item) => item.name),
    dosageSummary: extractDosageSummary(fileHints, selectedMedicines),
    extractedText: extractedText || null,
    validationIssues
  };
}

export function extractPrescriptionData(payload: OcrPayload) {
  const fileText = decodePlainTextContent(payload.fileContentBase64);
  return buildExtractedPayload(
    payload,
    fileText,
    fileText ? "local-text-parser" : "local-heuristic-parser"
  );
}

export async function extractPrescriptionDataAsync(payload: OcrPayload) {
  if (!payload.fileContentBase64) {
    return extractPrescriptionData(payload);
  }

  const normalizedBase64 = payload.fileContentBase64.replace(/^data:[^;]+;base64,/, "");
  const buffer = Buffer.from(normalizedBase64, "base64");
  const ocrResult = await recognizeTextFromBuffer(buffer, payload.fileType, payload.fileName);
  return buildExtractedPayload(payload, ocrResult.text, ocrResult.provider, ocrResult.confidence);
}

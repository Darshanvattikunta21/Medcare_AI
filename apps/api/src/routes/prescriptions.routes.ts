import fs from "node:fs";
import { Router, Request, Response, NextFunction } from "express";
// multer optional import
import { analyzePrescription, getPrescription, listPrescriptionReviewQueue, listPrescriptions, updatePrescriptionStatus } from "../services/prescriptions.service";
import { listMedicines } from "../services/catalog.service";
import { inferMedicineSuggestionsFromText } from "../services/medication-safety.service";
import { extractPrescriptionData, recognizeTextFromBuffer } from "../services/ocr.service";

const asyncHandler = (fn: (req: Request, res: Response, next: NextFunction) => Promise<void>) => (req: Request, res: Response, next: NextFunction) => Promise.resolve(fn(req, res, next)).catch(next);
const getRouteParam = (value: string | string[] | undefined) => (typeof value === "string" ? value : "");

export const prescriptionsRouter = Router();
let uploadSingleFile: (req: Request, res: Response, next: NextFunction) => void = (_req, _res, next) => next();
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const multer = require("multer");
  const upload = multer({ limits: { fileSize: 8 * 1024 * 1024 } });
  uploadSingleFile = upload.single("file");
} catch {
  uploadSingleFile = (_req, _res, next) => next();
}

prescriptionsRouter.post("/verify", uploadSingleFile, asyncHandler(async (req: Request, res: Response) => {
  let textContent = "";
  let ocrProvider = "text-input";
  let ocrConfidence = 0.92;
  let ocrWarning: string | undefined;

  const customReq = req as any;
  if (customReq.body && typeof customReq.body.text === "string" && customReq.body.text.trim()) {
    textContent = customReq.body.text.trim();
  } else if (
    customReq.body &&
    typeof customReq.body.fileContentBase64 === "string" &&
    customReq.body.fileContentBase64.trim()
  ) {
    const cleanBase64 = customReq.body.fileContentBase64.replace(/^data:[^;]+;base64,/, "");
    const buffer = Buffer.from(cleanBase64, "base64");
    const fileType = typeof customReq.body.fileType === "string" ? customReq.body.fileType : "image/jpeg";
    const fileName = typeof customReq.body.fileName === "string" ? customReq.body.fileName : "prescription.jpg";
    const ocrResult = await recognizeTextFromBuffer(buffer, fileType, fileName);
    textContent = ocrResult.text;
    ocrProvider = ocrResult.provider;
    ocrConfidence = ocrResult.confidence;
    ocrWarning = ocrResult.warning;
  } else if (customReq.file) {
    const file = customReq.file as { buffer: Buffer; mimetype: string; originalname: string };
    const ocrResult = await recognizeTextFromBuffer(file.buffer, file.mimetype, file.originalname);
    textContent = ocrResult.text;
    ocrProvider = ocrResult.provider;
    ocrConfidence = ocrResult.confidence;
    ocrWarning = ocrResult.warning;
  }

  const suggestions = inferMedicineSuggestionsFromText(textContent);
  const matchedCatalogIds = suggestions.map((m) => m.id);
  const parsed = extractPrescriptionData({ notes: textContent, medicines: suggestions.map((m) => m.name) });

  if (matchedCatalogIds.length > 0) {
    const catalogResult = await listMedicines({ limit: 200 });
    const stockById = new Map(catalogResult.items.map((item) => [item.id, item.stockStatus]));
    const confidenceScore = Number(
      Math.max(0.75, Math.min(0.98, ocrConfidence * 0.7 + Math.min(0.28, matchedCatalogIds.length * 0.1))).toFixed(2)
    );

    // Record verified prescription in user's vault so Rx checkout succeeds immediately
    if (req.currentUserId) {
      try {
        await analyzePrescription(
          {
            doctorName: parsed.doctorName,
            patientName: parsed.patientName,
            notes: textContent,
            medicines: suggestions.map((m) => m.name)
          },
          req.currentUserId
        );
      } catch {
        // Non-critical vault logging failure should not block OCR verify response
      }
    }

    res.json({
      verificationStatus: "VERIFIED",
      confidenceScore,
      matchedCatalogIds,
      matchedMedicines: suggestions.map((m) => ({
        id: m.id,
        name: m.name,
        brand: m.brand,
        price: Number(String(m.price).replace(/[^0-9.]/g, "")) || 0,
        category: m.category,
        inStock: (stockById.get(m.id) ?? "in_stock") !== "out_of_stock"
      })),
      extractedText: textContent,
      doctorName: parsed.doctorName,
      patientName: parsed.patientName,
      dosageSummary: parsed.dosageSummary,
      ocrProvider,
      message: `Recognized ${matchedCatalogIds.length} medicine${matchedCatalogIds.length === 1 ? "" : "s"} from prescription.`
    });
    return;
  }

  const rejectionReason = ocrWarning
    ? ocrWarning
    : textContent.trim().length > 0
      ? "OCR read text from the prescription, but no catalog medicines matched cleanly. You can edit the extracted text or crop closer to the medicine names."
      : "No readable text could be extracted. Try brighter lighting, a flat angle, or crop closer to the medicine list.";

  res.json({
    verificationStatus: "REJECTED",
    confidenceScore: Number((textContent ? Math.min(0.45, Math.max(0.2, ocrConfidence * 0.5)) : 0.12).toFixed(2)),
    matchedCatalogIds: [],
    matchedMedicines: [],
    extractedText: textContent,
    doctorName: parsed.doctorName,
    patientName: parsed.patientName,
    dosageSummary: [],
    ocrProvider,
    message: rejectionReason
  });
}));

prescriptionsRouter.get("/", asyncHandler(async (req, res) => {
  res.json(await listPrescriptions(req.currentUserId));
}));

prescriptionsRouter.get("/review-queue", asyncHandler(async (req, res) => {
  res.json(await listPrescriptionReviewQueue(req.currentUserId));
}));

prescriptionsRouter.post("/analyze", asyncHandler(async (req, res) => {
  res.json(await analyzePrescription(req.body ?? {}, req.currentUserId));
}));

prescriptionsRouter.post("/upload", asyncHandler(async (req, res) => {
  res.json(await analyzePrescription(req.body ?? {}, req.currentUserId));
}));

prescriptionsRouter.patch("/:prescriptionId/status", asyncHandler(async (req, res) => {
  res.json(await updatePrescriptionStatus(getRouteParam(req.params.prescriptionId), req.body ?? {}, req.currentUserId));
}));

prescriptionsRouter.get("/:prescriptionId", asyncHandler(async (req, res) => {
  const prescription = await getPrescription(getRouteParam(req.params.prescriptionId), req.currentUserId);

  if (!prescription) {
    res.status(404).json({ message: "Prescription not found" });
    return;
  }

  res.json(prescription);
}));

prescriptionsRouter.get("/:prescriptionId/file", asyncHandler(async (req, res) => {
  const prescription = await getPrescription(getRouteParam(req.params.prescriptionId), req.currentUserId);

  if (!prescription?.sourcePath || !fs.existsSync(prescription.sourcePath)) {
    res.status(404).json({ message: "Prescription file not found" });
    return;
  }

  if (prescription.sourceFileName) {
    res.download(prescription.sourcePath, prescription.sourceFileName);
    return;
  }

  res.download(prescription.sourcePath);
}));

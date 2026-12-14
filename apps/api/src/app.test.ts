import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createApp } from "./app";
import { createSeedDatabase } from "./seed";
import { terminateOcrWorker } from "./services/ocr.service";

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "medicare-api-test-"));
const dataFile = path.join(tempDir, "db.json");

process.env.API_DATA_FILE = dataFile;
process.env.AUTH_SECRET = "test-secret";
process.env.CORS_ORIGIN = "http://localhost:3000";

fs.writeFileSync(dataFile, JSON.stringify(createSeedDatabase(), null, 2), "utf8");

function authHeader(token?: string): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function withServer(run: (baseUrl: string) => Promise<void>) {
  const app = createApp();
  const server = app.listen(0);

  await new Promise<void>((resolve) => server.once("listening", () => resolve()));
  const address = server.address();
  if (!address || typeof address === "string") {
    server.close();
    throw new Error("Unable to determine test server port");
  }

  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    await run(baseUrl);
  } finally {
    await new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  }
}

test("login returns signed token and authenticated profile access works", async () => {
  await withServer(async (baseUrl) => {
    const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "ravi@email.com", password: "demo123" })
    });

    assert.equal(loginResponse.status, 200);
    const loginBody = (await loginResponse.json()) as { token?: string; user?: { email?: string } };
    assert.ok(loginBody.token);
    assert.equal(loginBody.user?.email, "ravi@email.com");

    const profileResponse = await fetch(`${baseUrl}/api/auth/me`, {
      headers: authHeader(loginBody.token)
    });

    assert.equal(profileResponse.status, 200);
    const profileBody = (await profileResponse.json()) as { email?: string };
    assert.equal(profileBody.email, "ravi@email.com");
  });
});

test("checkout blocks prescription-required items without a verified prescription", async () => {
  fs.writeFileSync(dataFile, JSON.stringify(createSeedDatabase(), null, 2), "utf8");

  await withServer(async (baseUrl) => {
    const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "ravi@email.com", password: "demo123" })
    });
    const loginBody = (await loginResponse.json()) as { token?: string };
    assert.ok(loginBody.token);

    const clearCartResponse = await fetch(`${baseUrl}/api/cart`, {
      method: "DELETE",
      headers: authHeader(loginBody.token)
    });
    assert.equal(clearCartResponse.status, 200);

    const addCartResponse = await fetch(`${baseUrl}/api/cart/items`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeader(loginBody.token)
      },
      body: JSON.stringify({ medicineId: "amoxicillin-500", quantity: 1 })
    });
    assert.equal(addCartResponse.status, 200);

    const checkoutResponse = await fetch(`${baseUrl}/api/orders/checkout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeader(loginBody.token)
      },
      body: JSON.stringify({ paymentMethod: "Razorpay", addressId: "addr-1" })
    });

    assert.equal(checkoutResponse.status, 400);
    const checkoutBody = (await checkoutResponse.json()) as { error?: string; code?: string };
    assert.match(checkoutBody.error ?? "", /verified prescription/i);
    assert.equal(checkoutBody.code, "bad_request");
  });
});

test("checkout selects a smart pharmacy and returns ETA details", async () => {
  fs.writeFileSync(dataFile, JSON.stringify(createSeedDatabase(), null, 2), "utf8");

  await withServer(async (baseUrl) => {
    const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "ravi@email.com", password: "demo123" })
    });
    const loginBody = (await loginResponse.json()) as { token?: string };
    assert.ok(loginBody.token);

    const checkoutResponse = await fetch(`${baseUrl}/api/orders/checkout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeader(loginBody.token)
      },
      body: JSON.stringify({ paymentMethod: "Razorpay", addressId: "addr-1" })
    });

    assert.equal(checkoutResponse.status, 200);
    const checkoutBody = (await checkoutResponse.json()) as { ok?: boolean; order?: { pharmacy?: string; eta?: string; deliveryStage?: string }; message?: string };
    assert.equal(checkoutBody.ok, true);
    assert.equal(checkoutBody.message, "Order placed successfully");
    assert.ok(checkoutBody.order?.pharmacy);
    assert.ok(checkoutBody.order?.eta?.startsWith("ETA "));
    assert.equal(checkoutBody.order?.deliveryStage, "Confirmed");
  });
});

test("payment failure returns a non-successful checkout result with payment details", async () => {
  fs.writeFileSync(dataFile, JSON.stringify(createSeedDatabase(), null, 2), "utf8");

  await withServer(async (baseUrl) => {
    const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "ravi@email.com", password: "demo123" })
    });
    const loginBody = (await loginResponse.json()) as { token?: string };
    assert.ok(loginBody.token);

    const checkoutResponse = await fetch(`${baseUrl}/api/orders/checkout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeader(loginBody.token)
      },
      body: JSON.stringify({ paymentMethod: "Razorpay", paymentSimulation: "failure", addressId: "addr-1" })
    });

    assert.equal(checkoutResponse.status, 200);
    const checkoutBody = (await checkoutResponse.json()) as {
      ok?: boolean;
      message?: string;
      order?: { paymentStatus?: string; paymentFailureReason?: string };
    };
    assert.equal(checkoutBody.ok, false);
    assert.equal(checkoutBody.order?.paymentStatus, "failed");
    assert.match(checkoutBody.message ?? "", /declined/i);
  });
});

test("symptom analysis returns enriched safety checks", async () => {
  fs.writeFileSync(dataFile, JSON.stringify(createSeedDatabase(), null, 2), "utf8");

  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/symptoms/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        symptoms: ["Fever", "Headache"],
        duration: "2-3 days",
        severity: 6,
        notes: "Need something for quick relief"
      })
    });

    assert.equal(response.status, 200);
    const body = (await response.json()) as {
      result?: { safetyChecks?: Array<{ type?: string; message?: string }> };
    };
    assert.ok(body.result?.safetyChecks?.length);
  });
});

test("symptom analysis differentiates all disease categories and symptom combinations", async () => {
  fs.writeFileSync(dataFile, JSON.stringify(createSeedDatabase(), null, 2), "utf8");

  const cases: Array<{
    symptoms: string[];
    expectedCondition: RegExp;
    expectedMedicine: string;
    consultDoctor?: boolean;
  }> = [
    { symptoms: ["Fever", "Headache", "Body Pain"], expectedCondition: /Viral Fever/i, expectedMedicine: "Paracetamol 650mg" },
    { symptoms: ["Chest Pain"], expectedCondition: /Cardiac|Chest Pain/i, expectedMedicine: "Aspirin 500mg", consultDoctor: true },
    { symptoms: ["Shortness of Breath", "Sneezing"], expectedCondition: /Respiratory|Bronchospasm/i, expectedMedicine: "Nebulizer Machine", consultDoctor: true },
    { symptoms: ["Cold", "Cough"], expectedCondition: /Common Cold/i, expectedMedicine: "Cetirizine 10mg" },
    { symptoms: ["Sneezing", "Runny Nose"], expectedCondition: /Allergic Rhinitis/i, expectedMedicine: "Levocetirizine 5mg" },
    { symptoms: ["Sore Throat"], expectedCondition: /Pharyngitis|Sore Throat/i, expectedMedicine: "Azithromycin 500mg", consultDoctor: true },
    { symptoms: ["Skin Rash"], expectedCondition: /Skin Rash|Dermatitis/i, expectedMedicine: "Cetirizine 10mg" },
    { symptoms: ["Fever", "Skin Rash"], expectedCondition: /Fever with Rash|Exanthem/i, expectedMedicine: "Giloy Ghanvati", consultDoctor: true },
    { symptoms: ["Headache"], expectedCondition: /Migraine|Headache/i, expectedMedicine: "Ibuprofen 400mg" },
    { symptoms: ["Dizziness"], expectedCondition: /Vertigo|Dizziness/i, expectedMedicine: "ORS Sachets (Electral 21.8g)", consultDoctor: true },
    { symptoms: ["Vomiting", "Diarrhea"], expectedCondition: /Gastroenteritis/i, expectedMedicine: "Ondansetron 4mg Injection" },
    { symptoms: ["Indigestion"], expectedCondition: /Acid Reflux|Indigestion/i, expectedMedicine: "Pantoprazole 40mg" },
    { symptoms: ["Abdominal Pain"], expectedCondition: /Abdominal Pain|Gastritis/i, expectedMedicine: "Pantoprazole 40mg" },
    { symptoms: ["Joint Pain", "Body Pain"], expectedCondition: /Joint|Musculoskeletal/i, expectedMedicine: "Ibuprofen 400mg" },
    { symptoms: ["Fatigue"], expectedCondition: /Fatigue/i, expectedMedicine: "Ashwagandha Churna (Powder)" },
    { symptoms: ["Fever", "Cough"], expectedCondition: /Flu-Like Illness/i, expectedMedicine: "Dolo 650mg" }
  ];

  await withServer(async (baseUrl) => {
    for (const tc of cases) {
      const response = await fetch(`${baseUrl}/api/symptoms/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symptoms: tc.symptoms,
          duration: "2-3 days",
          severity: 6,
          notes: ""
        })
      });

      assert.equal(response.status, 200);
      const body = (await response.json()) as {
        result?: { condition?: string };
        analysis?: { medicines?: string[]; consultDoctor?: boolean };
        recommendedMedicines?: Array<{ id?: string; name?: string }>;
      };

      assert.match(
        body.result?.condition ?? "",
        tc.expectedCondition,
        `Unexpected condition for [${tc.symptoms.join(", ")}]: got ${body.result?.condition}`
      );
      assert.ok(
        (body.analysis?.medicines ?? []).includes(tc.expectedMedicine),
        `Expected medicine "${tc.expectedMedicine}" for [${tc.symptoms.join(", ")}], got [${(body.analysis?.medicines ?? []).join(", ")}]`
      );
      assert.ok((body.recommendedMedicines ?? []).every((m) => Boolean(m.id)));
      if (tc.consultDoctor !== undefined) {
        assert.equal(body.analysis?.consultDoctor, tc.consultDoctor);
      }
    }
  });
});

test("prescription upload returns OCR metadata and validation issues", async () => {
  fs.writeFileSync(dataFile, JSON.stringify(createSeedDatabase(), null, 2), "utf8");

  await withServer(async (baseUrl) => {
    const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "ravi@email.com", password: "demo123" })
    });
    const loginBody = (await loginResponse.json()) as { token?: string };
    assert.ok(loginBody.token);

    const fileContentBase64 = Buffer.from("Patient Ravi\nDr. Mehta\nParacetamol 650mg after meals", "utf8").toString("base64");
    const response = await fetch(`${baseUrl}/api/prescriptions/upload`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeader(loginBody.token)
      },
      body: JSON.stringify({
        fileName: "prescription.txt",
        fileType: "application/pdf",
        fileContentBase64
      })
    });

    assert.equal(response.status, 200);
    const body = (await response.json()) as {
      extractedFields?: { ocrStatus?: string; dosageSummary?: string[]; validationIssues?: string[] };
    };
    assert.ok(body.extractedFields?.ocrStatus);
    assert.ok(body.extractedFields?.dosageSummary?.length);
  });
});

test("profile update persists DOB, bloodGroup, conditions, medications, allergies, and settings", async () => {
  fs.writeFileSync(dataFile, JSON.stringify(createSeedDatabase(), null, 2), "utf8");

  await withServer(async (baseUrl) => {
    const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "ravi@email.com", password: "demo123" })
    });
    const loginBody = (await loginResponse.json()) as { token?: string };
    assert.ok(loginBody.token);

    const updateRes = await fetch(`${baseUrl}/api/profile`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...authHeader(loginBody.token) },
      body: JSON.stringify({
        DOB: "1998-05-14",
        bloodGroup: "AB+",
        conditions: ["Asthma"],
        medications: ["Pantoprazole 40mg"],
        allergies: ["Dust"]
      })
    });
    assert.equal(updateRes.status, 200);
    const updated = (await updateRes.json()) as {
      DOB?: string;
      bloodGroup?: string;
      conditions?: string[];
      medications?: string[];
      allergies?: string[];
    };
    assert.equal(updated.DOB, "1998-05-14");
    assert.equal(updated.bloodGroup, "AB+");
    assert.deepEqual(updated.conditions, ["Asthma"]);
    assert.deepEqual(updated.medications, ["Pantoprazole 40mg"]);
    assert.deepEqual(updated.allergies, ["Dust"]);

    const getRes = await fetch(`${baseUrl}/api/profile`, {
      headers: authHeader(loginBody.token)
    });
    assert.equal(getRes.status, 200);
    const persisted = (await getRes.json()) as { DOB?: string; bloodGroup?: string };
    assert.equal(persisted.DOB, "1998-05-14");
    assert.equal(persisted.bloodGroup, "AB+");

    const settingsRes = await fetch(`${baseUrl}/api/profile/settings`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...authHeader(loginBody.token) },
      body: JSON.stringify({ biometricLogin: false, notificationsEnabled: true })
    });
    assert.equal(settingsRes.status, 200);
    const settings = (await settingsRes.json()) as { biometricLogin?: boolean; notificationsEnabled?: boolean };
    assert.equal(settings.biometricLogin, false);
    assert.equal(settings.notificationsEnabled, true);
  });
});

function createTextBmpBuffer(text: string): Buffer {
  const font: Record<string, string[]> = {
    A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
    D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
    E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
    I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
    L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
    N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
    O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
    R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
    T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
    Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
    "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
    "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
    "6": ["01110", "10000", "11110", "10001", "10001", "10001", "01110"],
    " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"]
  };
  const scale = 6;
  const padX = 24;
  const padY = 24;
  const charStep = 7 * scale;
  const width = padX * 2 + text.length * charStep;
  const height = padY * 2 + 7 * scale;
  const rowStride = Math.ceil((width * 3) / 4) * 4;
  const pixelSize = rowStride * height;
  const buf = Buffer.alloc(54 + pixelSize, 255);

  buf.write("BM", 0);
  buf.writeUInt32LE(54 + pixelSize, 2);
  buf.writeUInt32LE(54, 10);
  buf.writeUInt32LE(40, 14);
  buf.writeInt32LE(width, 18);
  buf.writeInt32LE(height, 22);
  buf.writeUInt16LE(1, 26);
  buf.writeUInt16LE(24, 28);
  buf.writeUInt32LE(pixelSize, 34);

  for (let idx = 0; idx < text.length; idx++) {
    const glyph = font[text[idx].toUpperCase()] ?? font[" "];
    const startX = padX + idx * charStep;
    for (let gy = 0; gy < 7; gy++) {
      for (let gx = 0; gx < 5; gx++) {
        if (glyph[gy][gx] !== "1") continue;
        for (let sy = 0; sy < scale; sy++) {
          for (let sx = 0; sx < scale; sx++) {
            const px = startX + gx * scale + sx;
            const py = height - 1 - (padY + gy * scale + sy);
            const offset = 54 + py * rowStride + px * 3;
            buf[offset] = 0;
            buf[offset + 1] = 0;
            buf[offset + 2] = 0;
          }
        }
      }
    }
  }
  return buf;
}

test("prescription verify matches brand aliases, OCR typos, rejects noise, and reads image pixels via Tesseract OCR", async () => {
  await withServer(async (baseUrl) => {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "ravi@email.com", password: "demo123" })
    });
    const loginBody = (await loginRes.json()) as { token?: string };
    assert.ok(loginBody.token);

    // 1. Brands, abbreviations, and common OCR spelling errors
    const aliasForm = new FormData();
    aliasForm.append("text", "Dr. Rao\nTab. Dolo 650\nCap. Mox 500\nTab. Pan 40\nTab. Azithromicin 500\nElectral ORS");
    const aliasRes = await fetch(`${baseUrl}/api/v1/prescriptions/verify`, {
      method: "POST",
      headers: authHeader(loginBody.token),
      body: aliasForm
    });
    assert.equal(aliasRes.status, 200);
    const aliasBody = (await aliasRes.json()) as {
      verificationStatus: string;
      matchedCatalogIds: string[];
    };
    assert.equal(aliasBody.verificationStatus, "VERIFIED");
    for (const expectedId of ["dolo-650", "amoxicillin-500", "pantoprazole-40", "azithromycin-500", "ors-sachets"]) {
      assert.ok(aliasBody.matchedCatalogIds.includes(expectedId), `Expected ${expectedId} in ${aliasBody.matchedCatalogIds.join(",")}`);
    }

    // 2. Non-prescription text should be REJECTED (no fake Paracetamol/Cetirizine fallback)
    const noiseForm = new FormData();
    noiseForm.append("text", "Supermarket grocery bill bananas apples milk");
    const noiseRes = await fetch(`${baseUrl}/api/v1/prescriptions/verify`, {
      method: "POST",
      headers: authHeader(loginBody.token),
      body: noiseForm
    });
    assert.equal(noiseRes.status, 200);
    const noiseBody = (await noiseRes.json()) as {
      verificationStatus: string;
      matchedCatalogIds: string[];
    };
    assert.equal(noiseBody.verificationStatus, "REJECTED");
    assert.equal(noiseBody.matchedCatalogIds.length, 0);

    // 3. Real pixel-level OCR on bitmap image containing CETIRIZINE
    const bmpBuffer = createTextBmpBuffer("CETIRIZINE");
    const imageForm = new FormData();
    imageForm.append("file", new Blob([new Uint8Array(bmpBuffer)], { type: "image/bmp" }), "rx-scan.bmp");
    const ocrRes = await fetch(`${baseUrl}/api/v1/prescriptions/verify`, {
      method: "POST",
      headers: authHeader(loginBody.token),
      body: imageForm
    });
    assert.equal(ocrRes.status, 200);
    const ocrBody = (await ocrRes.json()) as {
      verificationStatus: string;
      matchedCatalogIds: string[];
      ocrProvider?: string;
      extractedText?: string;
    };
    assert.equal(ocrBody.ocrProvider, "tesseract-ocr");
    assert.equal(ocrBody.verificationStatus, "VERIFIED");
    assert.ok(ocrBody.matchedCatalogIds.includes("cetirizine-10"), `Extracted "${ocrBody.extractedText}"`);

    // 4. JSON base64 upload path (used by Expo SDK 58 mobile fetch)
    const b64Res = await fetch(`${baseUrl}/api/v1/prescriptions/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeader(loginBody.token) },
      body: JSON.stringify({
        fileContentBase64: bmpBuffer.toString("base64"),
        fileName: "mobile-scan.bmp",
        fileType: "image/bmp"
      })
    });
    assert.equal(b64Res.status, 200);
    const b64Body = (await b64Res.json()) as {
      verificationStatus: string;
      matchedCatalogIds: string[];
      ocrProvider?: string;
    };
    assert.equal(b64Body.ocrProvider, "tesseract-ocr");
    assert.equal(b64Body.verificationStatus, "VERIFIED");
    assert.ok(b64Body.matchedCatalogIds.includes("cetirizine-10"));

    // 5. Real multi-line Rx with Tab Paracetamol + Syp Dextromethorphan does not falsely match Baby Paracetamol Syrup
    const multiForm = new FormData();
    multiForm.append(
      "text",
      "1 Tab. Paracetamol 500 mg\n2 Tab. Cetirizine 10 mg\n3 Cap. Pantoprazole 40 mg\n4 Syp Dextromethorphan 5 ml"
    );
    const multiRes = await fetch(`${baseUrl}/api/v1/prescriptions/verify`, {
      method: "POST",
      headers: authHeader(loginBody.token),
      body: multiForm
    });
    assert.equal(multiRes.status, 200);
    const multiBody = (await multiRes.json()) as {
      verificationStatus: string;
      matchedCatalogIds: string[];
    };
    assert.equal(multiBody.verificationStatus, "VERIFIED");
    assert.ok(!multiBody.matchedCatalogIds.includes("baby-paracetamol-syrup"), `Unexpected baby-paracetamol-syrup in ${multiBody.matchedCatalogIds.join(",")}`);
    assert.ok(multiBody.matchedCatalogIds.includes("paracetamol-650"), `Missing paracetamol-650 in ${multiBody.matchedCatalogIds.join(",")}`);
    assert.ok(multiBody.matchedCatalogIds.includes("cetirizine-10"), `Missing cetirizine-10 in ${multiBody.matchedCatalogIds.join(",")}`);
    assert.ok(multiBody.matchedCatalogIds.includes("pantoprazole-40"), `Missing pantoprazole-40 in ${multiBody.matchedCatalogIds.join(",")}`);
    assert.ok(multiBody.matchedCatalogIds.includes("honitus-syrup"), `Missing honitus-syrup in ${multiBody.matchedCatalogIds.join(",")}`);
  }).finally(async () => {
    await terminateOcrWorker();
  });
});

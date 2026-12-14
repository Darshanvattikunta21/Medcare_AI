import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createApp } from "./app";
import { createSeedDatabase } from "./seed";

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

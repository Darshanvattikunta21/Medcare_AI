import fs from "node:fs";
import path from "node:path";
import { medicines } from "@medicare/core";

export type SymptomAnalysisInput = {
  symptoms?: string[];
  duration?: string;
  severity?: number;
  notes?: string;
};

export type SymptomAnalysisResult = {
  condition: string;
  confidence: string;
  matchedSymptoms: string[];
  warning: string;
  dosage: { label: string; value: string }[];
  safetyChecks: SymptomSafetyCheck[];
};

export type SymptomAnalysisSummary = {
  symptoms: string[];
  detectedSymptoms: string[];
  duration: string;
  severity: string;
  possibleConditions: string[];
  possibleDiseases: string[];
  medicines: string[];
  recommendedMedicines: string[];
  homeCare: string[];
  warnings: string[];
  consultDoctor: boolean;
  confidence: number;
};

export type SymptomAnalysisOutcome = {
  input: SymptomAnalysisInput;
  result: SymptomAnalysisResult;
  recommendedMedicines: typeof medicines;
  analysis: SymptomAnalysisSummary;
};

export type SymptomSafetyCheck = {
  type: "allergy" | "interaction" | "duplicate" | "general";
  message: string;
  medicineId?: string;
};

type DiseaseDefinition = {
  condition: string;
  name: string;
  patterns: string[];
  secondaryPatterns?: string[];
  comboPairs?: [string, string][];
  commonSymptoms: string[];
  baselineConfidence: number;
  priority?: number;
  consultDoctorRequired?: boolean;
  warning: string;
  dosage: { label: string; value: string }[];
  recommendedMedicineIds: string[];
  homeCare: string[];
  matchedSymptoms?: string[];
};

type AllergyRule = {
  allergy: string;
  medicineIds: string[];
  message: string;
};

type InteractionRule = {
  medicineIds: string[];
  userMedPatterns: string[];
  message: string;
};

type SymptomDataset = {
  metadata: {
    name: string;
    version: string;
    engine: string;
    totalDiseases: number;
  };
  unknownSymptomProfile: DiseaseDefinition;
  diseases: DiseaseDefinition[];
  safetyRules: {
    allergyRules: AllergyRule[];
    interactionRules: InteractionRule[];
  };
};

function resolveSymptomDatasetPath(): string {
  const candidates = [
    path.resolve(__dirname, "../../data/symptom-dataset.json"),
    path.resolve(__dirname, "../../../../data/symptom-dataset.json"),
    path.resolve(process.cwd(), "apps/api/data/symptom-dataset.json"),
    path.resolve(process.cwd(), "data/symptom-dataset.json")
  ];
  const found = candidates.find((candidate) => fs.existsSync(candidate));
  if (!found) {
    throw new Error(`Symptom dataset not found. Checked: ${candidates.join(", ")}`);
  }
  return found;
}

function loadSymptomDataset(): SymptomDataset {
  const datasetPath = resolveSymptomDatasetPath();
  const raw = fs.readFileSync(datasetPath, "utf8");
  return JSON.parse(raw) as SymptomDataset;
}

const symptomDataset = loadSymptomDataset();
const unknownSymptomProfile: DiseaseDefinition = symptomDataset.unknownSymptomProfile;
const diseaseKnowledgeBase: DiseaseDefinition[] = symptomDataset.diseases;

function normalizeText(value?: string) {
  return value?.trim().toLowerCase() ?? "";
}

function formatSymptomName(value: string) {
  const normalized = normalizeText(value);
  return normalized ? `${normalized.charAt(0).toUpperCase()}${normalized.slice(1)}` : "";
}

function getMedicinesByIds(ids: string[]) {
  const byId = new Map(medicines.map((item) => [item.id, item]));
  return ids.map((id) => byId.get(id)).filter((item): item is (typeof medicines)[number] => Boolean(item));
}

function scoreDisease(item: DiseaseDefinition, normalizedText: string, normalizedSymptoms: string[]) {
  const hasToken = (token: string) =>
    normalizedText.includes(token) || normalizedSymptoms.some((symptom) => symptom.includes(token));

  const matchedPrimary = item.patterns.filter(hasToken);
  const matchedSecondary = (item.secondaryPatterns ?? []).filter(hasToken);
  const matchedComboPairs = (item.comboPairs ?? []).filter(([a, b]) => hasToken(a) && hasToken(b));

  if (matchedPrimary.length === 0 && matchedComboPairs.length === 0) {
    return { item, score: 0, matchedPatterns: [] as string[] };
  }

  const exactCommon = item.commonSymptoms.filter((symptom) =>
    normalizedSymptoms.includes(normalizeText(symptom))
  );

  const rawMatchScore =
    matchedPrimary.length * 4 +
    matchedSecondary.length * 1.5 +
    matchedComboPairs.length * 6 +
    exactCommon.length * 1;

  return {
    item,
    score: rawMatchScore + (item.priority ?? 0),
    matchedPatterns: [...matchedPrimary, ...matchedSecondary]
  };
}

function findSymptomProfile(text: string, symptoms: string[]) {
  const normalizedText = normalizeText(text);
  const normalizedSymptoms = symptoms.map(normalizeText);
  const scored = diseaseKnowledgeBase
    .map((item) => scoreDisease(item, normalizedText, normalizedSymptoms))
    .sort((a, b) => b.score - a.score);

  const bestMatch = scored[0];
  return bestMatch && bestMatch.score > 0 ? bestMatch.item : unknownSymptomProfile;
}

function getPossibleConditions(text: string, symptoms: string[]) {
  const normalizedText = normalizeText(text);
  const normalizedSymptoms = symptoms.map(normalizeText);
  const matches = diseaseKnowledgeBase
    .map((item) => scoreDisease(item, normalizedText, normalizedSymptoms))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((entry) => entry.item.name);

  return matches.length > 0 ? matches : [unknownSymptomProfile.name];
}

function parseDuration(source: string) {
  const normalized = normalizeText(source);

  if (/\b(2\s*\+\s*weeks|two\s*\+?\s*weeks|14\s*days|fortnight)\b/.test(normalized)) {
    return "2+ weeks";
  }
  if (/\b(1\s*week|one\s*week|7\s*days)\b/.test(normalized)) {
    return "1 week";
  }
  if (/\b(1\s*day|one\s*day|today|today's|yesterday)\b/.test(normalized)) {
    return "1 day";
  }
  if (/\b(\d+)\s*days?\b/.test(normalized)) {
    const days = Number(normalized.match(/\b(\d+)\s*days?\b/)?.[1]);
    if (days >= 7) {
      return "2+ weeks";
    }
    if (days === 1) {
      return "1 day";
    }
    return "2-3 days";
  }

  return "2-3 days";
}

function classifySeverity(text: string, fallback = 5) {
  const normalized = normalizeText(text);

  if (/\b(very\s+severe|severe|terrible|excruciating|unbearable)\b/.test(normalized)) {
    return 9;
  }
  if (/\b(moderate|noticeable|significant|strong)\b/.test(normalized)) {
    return 6;
  }
  if (/\b(mild|slight|low|minor)\b/.test(normalized)) {
    return 3;
  }
  return fallback;
}

function normalizeSeverity(value: unknown, notes: string) {
  const parsed = typeof value === "number" ? value : Number(value);
  const fallback = Number.isFinite(parsed) ? parsed : classifySeverity(notes, 5);
  return Math.max(1, Math.min(10, Math.round(fallback)));
}

function extractSymptomsFromText(notes: string, selectedSymptoms: string[]) {
  const text = normalizeText(notes);
  const candidates = new Set<string>(selectedSymptoms.map(formatSymptomName).filter(Boolean));
  const aliases: Array<[RegExp, string]> = [
    [/\bbody\s+(ache|aches|pain|pains)\b/, "Body pain"],
    [/\bhead\s*(ache|pain)\b/, "Headache"],
    [/\bhigh\s+temperature\b/, "Fever"],
    [/\brunny\s+nose\b/, "Runny nose"],
    [/\bsore\s+throat\b/, "Sore throat"],
    [/\bchest\s+(pain|tightness|pressure)\b/, "Chest pain"],
    [/\bshortness\s+of\s+breath\b|\bbreathless\b|\bdifficulty\s+breathing\b/, "Shortness of breath"],
    [/\bskin\s+rash\b|\brash\b/, "Skin rash"],
    [/\bjoint\s+(pain|ache)\b/, "Joint pain"],
    [/\babdominal\s+pain\b|\bstomach\s+(pain|ache|cramps)\b/, "Abdominal pain"]
  ];

  aliases.forEach(([pattern, symptom]) => {
    if (pattern.test(text)) {
      candidates.add(symptom);
    }
  });

  diseaseKnowledgeBase.forEach((condition) => {
    [...condition.patterns, ...(condition.secondaryPatterns ?? [])].forEach((pattern) => {
      if (text.includes(pattern)) {
        const formatted = formatSymptomName(pattern);
        candidates.add(formatted);
      }
    });
  });

  return Array.from(candidates).map((symptom) => symptom.charAt(0).toUpperCase() + symptom.slice(1));
}

function buildHomeCareRecommendations(profile: { condition: string; homeCare?: string[] }, duration: string) {
  const recommendations = new Set<string>(
    profile.homeCare ?? [
      "Stay hydrated with water or ORS.",
      "Rest comfortably and avoid strenuous activity.",
      "Keep your environment cool and well-ventilated.",
      "Use simple home remedies like warm compresses and gentle stretching.",
      "Track symptoms and note any new warning signs."
    ]
  );

  if (profile.condition.toLowerCase().includes("fever")) {
    recommendations.add("Use a lukewarm sponge bath or cooling measures for fever.");
    recommendations.add("Avoid caffeine and alcohol while you have a fever.");
  }

  if (profile.condition.toLowerCase().includes("cold") || profile.condition.toLowerCase().includes("cough")) {
    recommendations.add("Sip warm fluids and use steam inhalation for nasal congestion.");
  }

  if (profile.condition.toLowerCase().includes("acid reflux") || profile.condition.toLowerCase().includes("indigestion")) {
    recommendations.add("Avoid spicy, oily, or acidic foods until symptoms improve.");
  }

  if (duration === "2+ weeks") {
    recommendations.add("Long-lasting symptoms should be evaluated by a healthcare provider.");
  }

  return Array.from(recommendations).slice(0, 5);
}

function getDynamicWarning(condition: string, baseWarning: string, severity: number, duration: string): string {
  if (severity >= 8) {
    switch (condition) {
      case "Possible Cardiac / Chest Pain":
        return "🚨 EMERGENCY: Severe chest pain requires immediate emergency medical evaluation. Do not ignore radiating pain or breathlessness.";
      case "Acute Respiratory Distress / Bronchospasm":
        return "🚨 EMERGENCY: Severe breathing difficulty requires urgent medical care. Monitor SpO2 and seek immediate help.";
      case "Viral Fever":
        return "🚨 HIGH SEVERITY FEVER: Seek medical consultation immediately. High fever can indicate a serious underlying infection or complication.";
      case "Common Cold & Cough":
        return "🚨 SEVERE COUGH/COLD: High severity respiratory symptoms can indicate pneumonia, acute bronchitis, or severe respiratory distress. Consult a doctor urgently.";
      case "Flu-Like Illness":
        return "🚨 SEVERE FLU SYMPTOMS: High risk of complications (e.g., secondary infection). Seek medical advice within 24 hours.";
      case "Allergic Rhinitis":
      case "Seasonal Allergy":
      case "Skin Rash / Contact Dermatitis":
        return "🚨 WARNING: Severe allergy symptoms detected. Monitor closely for signs of anaphylaxis (difficulty breathing, swallowing, or swelling). Seek emergency care if these occur.";
      case "Migraine & Severe Headache":
        return "🚨 ACUTE HEADACHE: Severe throbbing headache. If this is the worst headache of your life, or accompanied by stiff neck, fever, or confusion, seek emergency care immediately.";
      case "Gastroenteritis":
        return "🚨 SEVERE GASTROENTERITIS: High risk of severe dehydration and electrolyte imbalance. Seek intravenous rehydration therapy or clinical evaluation immediately.";
      case "Acid Reflux & Indigestion":
      case "Abdominal Pain / Gastritis":
        return "🚨 WARNING: Severe chest or abdominal pain can mimic cardiac or acute surgical emergencies. Seek immediate medical care if pain intensifies or radiates.";
      default:
        return `🚨 HIGH SEVERITY ALERT: Severe symptoms detected (${severity}/10). Consult a healthcare professional within 24 hours for a proper clinical evaluation.`;
    }
  }

  if (duration === "2+ weeks") {
    return `⚠️ CHRONIC SYMPTOMS: These symptoms have lasted for ${duration}. ${baseWarning}`;
  }

  return baseWarning;
}

function getDynamicDosage(baseDosage: { label: string; value: string }[], severity: number) {
  if (severity >= 8) {
    return [
      ...baseDosage,
      { label: "Caution", value: "Severe symptoms. Do not exceed recommended dosage; seek clinical evaluation." }
    ];
  }
  return baseDosage;
}

function buildGeneralWarnings(profile: { condition: string; warning: string }, severity: number, duration: string) {
  const baseWarning = getDynamicWarning(profile.condition, profile.warning, severity, duration);
  const warnings = [baseWarning];

  if (severity >= 8) {
    warnings.push("High severity symptoms should prompt prompt medical review.");
  }
  if (duration === "2+ weeks") {
    warnings.push("Symptoms lasting more than two weeks require clinical assessment.");
  }

  return warnings.filter(Boolean);
}

function shouldConsultDoctor(profile: DiseaseDefinition, severity: number, duration: string) {
  return (
    Boolean(profile.consultDoctorRequired) ||
    severity >= 8 ||
    duration === "2+ weeks" ||
    /infection|suspected bacterial|flu-like|migraine|chest pain|respiratory|cardiac|rash/i.test(profile.condition)
  );
}

function calculateConfidence(confidenceValue: number, severity: number, duration: string) {
  const parsed = Number(confidenceValue) || 70;
  let adjusted = parsed;
  if (severity >= 8 || duration === "2+ weeks") {
    adjusted = Math.min(100, adjusted + 5);
  }
  if (severity <= 3 && duration === "1 day") {
    adjusted = Math.max(50, adjusted - 5);
  }
  return adjusted;
}

function buildSafetyChecks(
  profile: { medications?: string[]; allergies?: string[] } = {},
  recommendedMedicines: typeof medicines,
  severity = 5,
  duration = "2-3 days"
): SymptomSafetyCheck[] {
  const allergies = (profile.allergies ?? []).map(normalizeText);
  const medications = (profile.medications ?? []).map(normalizeText);
  const checks: SymptomSafetyCheck[] = [];

  const { allergyRules, interactionRules } = symptomDataset.safetyRules;

  recommendedMedicines.forEach((medicine) => {
    allergyRules.forEach((rule) => {
      if (allergies.includes(rule.allergy) && rule.medicineIds.includes(medicine.id)) {
        checks.push({ type: "allergy", medicineId: medicine.id, message: rule.message });
      }
    });

    interactionRules.forEach((rule) => {
      if (
        rule.medicineIds.includes(medicine.id) &&
        medications.some((med) => rule.userMedPatterns.some((pattern) => med.includes(pattern)))
      ) {
        checks.push({ type: "interaction", medicineId: medicine.id, message: rule.message });
      }
    });
  });

  if (
    recommendedMedicines.some((item) => item.id === "paracetamol-650" || item.id === "dolo-650") &&
    medications.some((med) => /paracetamol|dolo|acetaminophen/.test(med))
  ) {
    checks.push({
      type: "duplicate",
      message: "Your profile contains another paracetamol-based medicine. Avoid duplicate dosing unless your doctor advises otherwise."
    });
  }

  if (severity >= 8) {
    checks.push({
      type: "general",
      message: "⚠️ HIGH SEVERITY - Consult a healthcare professional within 24 hours for proper evaluation."
    });
  } else if (severity >= 6) {
    checks.push({
      type: "general",
      message: "Moderate severity - Monitor symptoms closely and consult a doctor if they worsen."
    });
  }

  if (duration === "2+ weeks") {
    checks.push({
      type: "general",
      message: "Symptoms persisting longer than two weeks require medical review and diagnosis."
    });
  } else if (duration === "1 week") {
    checks.push({
      type: "general",
      message: "Symptoms lasting a week - Please monitor and seek medical advice if not improving."
    });
  }

  return checks;
}

export function analyzeSymptomInput(
  payload: SymptomAnalysisInput,
  profile: { medications?: string[]; allergies?: string[] } = {}
): SymptomAnalysisOutcome {
  const selectedSymptoms = payload.symptoms?.map((symptom) => normalizeText(symptom)).filter(Boolean) ?? [];
  const notes = normalizeText(payload.notes);
  const parsedDuration = payload.duration ? normalizeText(payload.duration) : parseDuration(notes);
  const parsedSeverity = normalizeSeverity(payload.severity, notes);
  const extractedSymptoms = extractSymptomsFromText(notes, selectedSymptoms);
  const searchText = `${extractedSymptoms.join(" ")} ${notes}`.trim();

  const profileMatch = findSymptomProfile(searchText, extractedSymptoms);
  const recommendedMedicines = getMedicinesByIds(profileMatch.recommendedMedicineIds);
  const safetyChecks = buildSafetyChecks(profile, recommendedMedicines, parsedSeverity, parsedDuration);
  const confidenceNumber = calculateConfidence(profileMatch.baselineConfidence, parsedSeverity, parsedDuration);

  const analysis: SymptomAnalysisSummary = {
    symptoms: extractedSymptoms,
    detectedSymptoms: extractedSymptoms,
    duration: parsedDuration,
    severity: `${parsedSeverity}/10`,
    possibleConditions: getPossibleConditions(searchText, extractedSymptoms),
    possibleDiseases: getPossibleConditions(searchText, extractedSymptoms),
    medicines: recommendedMedicines.map((medicine) => medicine.name),
    recommendedMedicines: recommendedMedicines.map((medicine) => medicine.name),
    homeCare: buildHomeCareRecommendations(profileMatch, parsedDuration),
    warnings: buildGeneralWarnings(profileMatch, parsedSeverity, parsedDuration),
    consultDoctor: shouldConsultDoctor(profileMatch, parsedSeverity, parsedDuration),
    confidence: confidenceNumber
  };

  validateSymptomAnalysisSummary(analysis);

  return {
    input: {
      symptoms: extractedSymptoms,
      duration: parsedDuration,
      severity: parsedSeverity,
      notes: payload.notes
    },
    result: {
      condition: profileMatch.condition,
      confidence: `${confidenceNumber}%`,
      matchedSymptoms:
        extractedSymptoms.length > 0 ? extractedSymptoms : profileMatch.matchedSymptoms ?? profileMatch.commonSymptoms,
      warning: getDynamicWarning(profileMatch.condition, profileMatch.warning, parsedSeverity, parsedDuration),
      dosage: getDynamicDosage(profileMatch.dosage, parsedSeverity),
      safetyChecks
    },
    recommendedMedicines,
    analysis
  };
}

export function validateSymptomAnalysisSummary(analysis: SymptomAnalysisSummary) {
  const arrayFields: Array<keyof SymptomAnalysisSummary> = [
    "symptoms",
    "detectedSymptoms",
    "possibleConditions",
    "possibleDiseases",
    "medicines",
    "recommendedMedicines",
    "homeCare",
    "warnings"
  ];

  const invalidArrayField = arrayFields.find((field) => {
    const value = analysis[field];
    return !Array.isArray(value) || !value.every((item) => typeof item === "string");
  });

  if (
    invalidArrayField ||
    typeof analysis.duration !== "string" ||
    typeof analysis.severity !== "string" ||
    typeof analysis.consultDoctor !== "boolean" ||
    typeof analysis.confidence !== "number"
  ) {
    throw new Error("Symptom analyzer produced an invalid response schema.");
  }

  return analysis;
}

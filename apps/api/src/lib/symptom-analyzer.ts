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

const unknownSymptomProfile: DiseaseDefinition = {
  condition: "General Symptom Review",
  name: "General Symptom Review",
  patterns: [],
  commonSymptoms: [],
  baselineConfidence: 45,
  warning:
    "The symptoms are not specific enough for a reliable condition match. Monitor changes and seek medical advice if they worsen or persist.",
  dosage: [
    { label: "Advice", value: "Use OTC medicines only for clearly recognized symptoms and follow label directions." },
    { label: "Avoid", value: "Do not start antibiotics or prescription medicines without a clinician." }
  ],
  recommendedMedicineIds: [],
  homeCare: [
    "Rest and track symptoms with timing and temperature if available.",
    "Drink enough fluids and eat light meals.",
    "Seek care if new warning signs appear."
  ]
};

const diseaseKnowledgeBase: DiseaseDefinition[] = [
  {
    condition: "Possible Cardiac / Chest Pain",
    name: "Possible Cardiac / Chest Pain",
    patterns: ["chest pain", "chest tightness", "chest pressure", "angina", "radiating arm pain"],
    secondaryPatterns: ["shortness of breath", "dizziness", "nausea", "sweating"],
    comboPairs: [["chest pain", "shortness of breath"]],
    commonSymptoms: ["chest pain", "shortness of breath", "dizziness"],
    baselineConfidence: 88,
    priority: 10,
    consultDoctorRequired: true,
    warning:
      "🚨 URGENT: Chest pain can signal a serious cardiac or pulmonary emergency. Seek immediate emergency medical care or call emergency services.",
    dosage: [
      { label: "Emergency", value: "Seek urgent clinical evaluation before self-medicating." },
      { label: "Monitoring", value: "Check blood pressure and rest upright while awaiting medical help." }
    ],
    recommendedMedicineIds: ["aspirin-500", "bp-monitor-digital"],
    homeCare: [
      "Stop physical activity immediately and sit or rest upright.",
      "Seek emergency medical attention if pain radiates to arm, jaw, or back.",
      "Do not drive yourself to the hospital if pain is severe."
    ]
  },
  {
    condition: "Acute Respiratory Distress / Bronchospasm",
    name: "Acute Respiratory Distress / Bronchospasm",
    patterns: ["shortness of breath", "difficulty breathing", "wheezing", "breathless", "asthma"],
    secondaryPatterns: ["cough", "chest pain", "fatigue", "sneezing"],
    commonSymptoms: ["shortness of breath", "cough", "wheezing"],
    baselineConfidence: 86,
    priority: 8,
    consultDoctorRequired: true,
    warning:
      "🚨 URGENT: Breathing difficulty requires prompt medical evaluation. Monitor oxygen levels (SpO2) and seek emergency care if lips turn bluish or breathing worsens.",
    dosage: [
      { label: "Respiratory", value: "Use prescribed inhaler or nebulizer therapy as directed by a clinician." },
      { label: "Monitoring", value: "Check SpO2 with a pulse oximeter; seek emergency care if < 94%." }
    ],
    recommendedMedicineIds: ["nebulizer-kit", "pulse-oximeter", "levocetirizine-5"],
    homeCare: [
      "Sit upright in a calm, well-ventilated space and take slow breaths.",
      "Avoid dust, smoke, cold air, and strong fumes.",
      "Seek urgent medical care if shortness of breath escalates."
    ]
  },
  {
    condition: "Viral Exanthem / Fever with Rash",
    name: "Viral Exanthem / Fever with Rash",
    patterns: ["fever with rash"],
    secondaryPatterns: ["fever", "skin rash", "rash", "body pain", "fatigue"],
    comboPairs: [
      ["fever", "skin rash"],
      ["fever", "rash"]
    ],
    commonSymptoms: ["fever", "skin rash", "fatigue"],
    baselineConfidence: 84,
    priority: 5,
    consultDoctorRequired: true,
    warning:
      "Fever accompanied by a rash should be evaluated by a physician to rule out viral exanthems, dengue, or drug reactions.",
    dosage: [
      { label: "Fever", value: "1 tablet Paracetamol 650mg every 6-8 hours if needed" },
      { label: "Itching", value: "1 tablet Cetirizine 10mg once at bedtime" },
      { label: "Caution", value: "Avoid NSAIDs/aspirin until dengue is ruled out by a doctor." }
    ],
    recommendedMedicineIds: ["paracetamol-650", "cetirizine-10", "giloy-ghanvati"],
    homeCare: [
      "Keep skin cool and wear loose cotton clothing.",
      "Stay hydrated with water and ORS.",
      "Consult a doctor promptly if rash spreads rapidly or does not blanch."
    ]
  },
  {
    condition: "Viral Fever",
    name: "Viral Fever",
    patterns: ["fever", "viral", "temperature", "high temperature"],
    secondaryPatterns: ["headache", "body pain", "fatigue", "chills"],
    commonSymptoms: ["fever", "headache", "body pain", "fatigue", "chills"],
    baselineConfidence: 90,
    warning:
      "Monitor fever closely and consult a doctor if it exceeds 103°F, persists beyond 3 days, or you develop weakness or confusion.",
    dosage: [
      { label: "Dosage", value: "1-2 tablets every 6-8 hours" },
      { label: "Duration", value: "Use for 3-5 days unless symptoms worsen" },
      { label: "Avoid", value: "Alcohol and duplicate paracetamol products" }
    ],
    recommendedMedicineIds: ["paracetamol-650", "vitamin-c-1000", "ors-sachets", "digital-thermometer"],
    homeCare: [
      "Stay hydrated with water or ORS.",
      "Rest in a cool, well-ventilated room.",
      "Use a lukewarm sponge bath if fever is high.",
      "Avoid caffeine and alcohol while you recover."
    ]
  },
  {
    condition: "Flu-Like Illness",
    name: "Flu-Like Illness",
    patterns: ["flu", "influenza", "chills", "body ache", "muscle pain"],
    secondaryPatterns: ["fever", "body pain", "fatigue", "headache", "cough"],
    comboPairs: [
      ["fever", "cough"],
      ["fever", "chills"]
    ],
    commonSymptoms: ["fever", "body pain", "fatigue", "chills", "headache"],
    baselineConfidence: 88,
    warning:
      "Flu-like illness can worsen quickly. Seek care if you develop chest pain, shortness of breath, or lightheadedness.",
    dosage: [
      { label: "Dosage", value: "1 tablet Dolo 650mg every 6-8 hours" },
      { label: "Duration", value: "Use for 5-7 days" },
      { label: "Advice", value: "Rest and hydrate aggressively." }
    ],
    recommendedMedicineIds: ["dolo-650", "vitamin-c-1000", "tulsi-drops", "pulse-oximeter"],
    homeCare: [
      "Get adequate rest and avoid strenuous activity.",
      "Drink warm fluids and electrolyte drinks.",
      "Monitor breathing and oxygenation if possible."
    ]
  },
  {
    condition: "Acute Pharyngitis / Sore Throat",
    name: "Acute Pharyngitis / Sore Throat",
    patterns: ["sore throat", "throat pain", "tonsillitis", "difficulty swallowing", "scratchy throat"],
    secondaryPatterns: ["fever", "cough", "cold"],
    commonSymptoms: ["sore throat", "fever", "cough"],
    baselineConfidence: 83,
    consultDoctorRequired: true,
    warning:
      "If sore throat is accompanied by high fever, swollen tonsils, or white patches, consult a doctor before taking antibiotics.",
    dosage: [
      { label: "Prescription", value: "Azithromycin 500mg requires a verified doctor prescription" },
      { label: "Soothing", value: "Use Tulsi drops in warm water 2-3 times daily" }
    ],
    recommendedMedicineIds: ["azithromycin-500", "tulsi-drops", "paracetamol-650"],
    homeCare: [
      "Gargle with warm salt water 3-4 times daily.",
      "Sip warm herbal fluids and rest your voice.",
      "Avoid cold drinks and smoky environments."
    ]
  },
  {
    condition: "Common Cold & Cough",
    name: "Common Cold & Cough",
    patterns: ["cold", "cough", "runny nose", "nasal congestion", "blocked nose"],
    secondaryPatterns: ["sore throat", "sneezing", "headache"],
    commonSymptoms: ["cough", "cold", "runny nose", "sore throat", "sneezing"],
    baselineConfidence: 85,
    warning:
      "If cough persists for more than 2 weeks, or you develop chest pain or difficulty breathing, seek medical review.",
    dosage: [
      { label: "Dosage", value: "1 tablet Cetirizine 10mg once at night + Vitamin C daily" },
      { label: "Duration", value: "Use for 5-7 days" },
      { label: "Tips", value: "Stay hydrated and use steam inhalation." }
    ],
    recommendedMedicineIds: ["cetirizine-10", "tulsi-drops", "vitamin-c-1000"],
    homeCare: [
      "Sip warm fluids and use steam inhalation for congestion.",
      "Keep your throat moist with warm drinks.",
      "Use a humidifier or breathe steam before bedtime."
    ]
  },
  {
    condition: "Allergic Rhinitis",
    name: "Allergic Rhinitis",
    patterns: ["allergy", "sneezing", "itchy eyes", "dust allergy", "pollen"],
    secondaryPatterns: ["runny nose", "nasal congestion", "cold"],
    comboPairs: [["sneezing", "runny nose"]],
    commonSymptoms: ["sneezing", "runny nose", "itchy eyes", "nasal congestion"],
    baselineConfidence: 82,
    warning:
      "Allergic symptoms are usually not dangerous, but consult a doctor if you develop wheezing or facial swelling.",
    dosage: [
      { label: "Dosage", value: "1 tablet Levocetirizine 5mg once daily" },
      { label: "Duration", value: "Continue until allergen exposure decreases" },
      { label: "Avoid", value: "Avoid known allergens and dusty environments." }
    ],
    recommendedMedicineIds: ["levocetirizine-5", "cetirizine-10"],
    homeCare: [
      "Rinse nasal passages with saline solution.",
      "Keep windows closed during high pollen days.",
      "Use air purifiers and avoid allergens."
    ]
  },
  {
    condition: "Skin Rash / Contact Dermatitis",
    name: "Skin Rash / Contact Dermatitis",
    patterns: ["skin rash", "rash", "hives", "itchy skin", "urticaria", "dermatitis"],
    secondaryPatterns: ["allergy", "itching", "sneezing"],
    commonSymptoms: ["skin rash", "itching"],
    baselineConfidence: 82,
    warning:
      "Seek urgent care if a rash spreads rapidly, blisters, or is accompanied by facial swelling or difficulty breathing.",
    dosage: [
      { label: "Oral", value: "1 tablet Cetirizine 10mg or Levocetirizine 5mg once daily" },
      { label: "Topical", value: "Clean affected skin gently; avoid harsh soaps and scratching." }
    ],
    recommendedMedicineIds: ["cetirizine-10", "levocetirizine-5", "savlon-antiseptic"],
    homeCare: [
      "Avoid potential triggers such as new detergents, soaps, or allergens.",
      "Apply a cool damp compress to soothe itching.",
      "Wear loose, breathable cotton fabrics."
    ]
  },
  {
    condition: "Migraine & Severe Headache",
    name: "Migraine & Severe Headache",
    patterns: ["migraine", "headache", "severe headache", "throbbing", "light sensitivity"],
    secondaryPatterns: ["nausea", "dizziness"],
    commonSymptoms: ["headache", "nausea", "light sensitivity"],
    baselineConfidence: 80,
    warning:
      "If headache is sudden, severe, or accompanied by weakness or vision changes, seek immediate medical attention.",
    dosage: [
      { label: "Dosage", value: "1 tablet Ibuprofen 400mg at first sign of headache" },
      { label: "Duration", value: "Repeat every 6-8 hours with food if needed, max 3 times daily" },
      { label: "Avoid", value: "Avoid bright lights and loud noises." }
    ],
    recommendedMedicineIds: ["ibuprofen-400", "aspirin-500"],
    homeCare: [
      "Rest in a dark, quiet room.",
      "Apply a cold compress to your forehead.",
      "Stay hydrated and avoid trigger foods."
    ]
  },
  {
    condition: "Vertigo / Orthostatic Dizziness",
    name: "Vertigo / Orthostatic Dizziness",
    patterns: ["dizziness", "vertigo", "lightheaded", "dizzy", "spinning", "fainting"],
    secondaryPatterns: ["nausea", "fatigue", "headache"],
    commonSymptoms: ["dizziness", "nausea", "fatigue"],
    baselineConfidence: 78,
    consultDoctorRequired: true,
    warning:
      "Dizziness can stem from dehydration, blood pressure changes, or inner ear issues. Seek urgent care if paired with chest pain, slurred speech, or fainting.",
    dosage: [
      { label: "Hydration", value: "Sip 1 sachet ORS dissolved in water slowly over 30-60 minutes" },
      { label: "Monitoring", value: "Check blood pressure sitting and standing." }
    ],
    recommendedMedicineIds: ["ors-sachets", "bp-monitor-digital", "vitamin-b12-inj"],
    homeCare: [
      "Sit or lie down immediately until the spinning sensation passes.",
      "Stand up slowly from sitting or lying positions.",
      "Hydrate steadily and avoid sudden head movements."
    ]
  },
  {
    condition: "Gastroenteritis",
    name: "Gastroenteritis",
    patterns: ["diarrhea", "vomiting", "loose motion", "food poisoning", "stomach flu"],
    secondaryPatterns: ["nausea", "abdominal pain", "stomach cramps", "fever"],
    comboPairs: [
      ["vomiting", "diarrhea"],
      ["nausea", "vomiting"]
    ],
    commonSymptoms: ["nausea", "vomiting", "diarrhea", "abdominal pain"],
    baselineConfidence: 84,
    warning:
      "Persistent vomiting or diarrhea for more than 24 hours requires medical review to prevent dehydration.",
    dosage: [
      { label: "Dosage", value: "Small frequent sips of ORS or electrolyte drink" },
      { label: "Duration", value: "Use until hydration is restored" },
      { label: "Avoid", value: "Avoid spicy, dairy, and fatty foods until symptoms ease." }
    ],
    recommendedMedicineIds: ["ors-sachets", "ondansetron-inj", "triphala-tablets"],
    homeCare: [
      "Sip clear fluids steadily.",
      "Eat bland foods like rice and toast when able.",
      "Avoid dairy and greasy meals."
    ]
  },
  {
    condition: "Acid Reflux & Indigestion",
    name: "Acid Reflux & Indigestion",
    patterns: ["indigestion", "acid", "reflux", "heartburn", "acidity", "gerd", "bloating"],
    secondaryPatterns: ["abdominal pain", "stomach pain", "nausea"],
    commonSymptoms: ["indigestion", "heartburn", "stomach pain", "abdominal pain"],
    baselineConfidence: 79,
    warning: "If you experience chest pain or vomiting blood, seek immediate medical attention.",
    dosage: [
      { label: "Dosage", value: "1 tablet Pantoprazole 40mg or Omeprazole 20mg before breakfast" },
      { label: "Duration", value: "Take for 7-14 days as needed" },
      { label: "Avoid", value: "Avoid spicy, fatty, and late-night meals." }
    ],
    recommendedMedicineIds: ["pantoprazole-40", "omeprazole-20", "triphala-tablets"],
    homeCare: [
      "Eat smaller meals more frequently.",
      "Avoid lying down immediately after eating.",
      "Elevate the head of the bed at night."
    ]
  },
  {
    condition: "Abdominal Pain / Gastritis",
    name: "Abdominal Pain / Gastritis",
    patterns: ["abdominal pain", "stomach pain", "stomach cramps", "gastritis"],
    secondaryPatterns: ["nausea", "indigestion"],
    commonSymptoms: ["abdominal pain", "nausea"],
    baselineConfidence: 77,
    warning:
      "Severe, worsening, or right-lower abdominal pain with fever requires immediate clinical evaluation to rule out appendicitis or acute infection.",
    dosage: [
      { label: "Dosage", value: "1 tablet Pantoprazole 40mg before breakfast; sip ORS if dehydrated" },
      { label: "Avoid", value: "Avoid NSAIDs (ibuprofen/aspirin) on an empty or irritated stomach." }
    ],
    recommendedMedicineIds: ["pantoprazole-40", "ors-sachets", "triphala-tablets"],
    homeCare: [
      "Eat light, bland meals and sip warm water.",
      "Avoid caffeine, spicy foods, and carbonated beverages.",
      "Seek urgent review if pain localizes sharply or worsens."
    ]
  },
  {
    condition: "Joint & Musculoskeletal Pain",
    name: "Joint & Musculoskeletal Pain",
    patterns: ["joint pain", "body pain", "muscle pain", "arthritis", "sprain", "back pain", "stiffness"],
    secondaryPatterns: ["fatigue"],
    comboPairs: [["joint pain", "body pain"]],
    commonSymptoms: ["joint pain", "body pain"],
    baselineConfidence: 81,
    warning:
      "Consult a doctor if joint swelling, redness, warmth, or pain after injury prevents weight-bearing.",
    dosage: [
      { label: "Dosage", value: "1 tablet Ibuprofen 400mg every 8 hours after food" },
      { label: "Support", value: "Apply compression support with crepe bandage if sprained." }
    ],
    recommendedMedicineIds: ["ibuprofen-400", "diclofenac-sodium-inj", "bandage-roll"],
    homeCare: [
      "Rest the affected joint and avoid heavy lifting.",
      "Apply ice for acute swelling or warm compress for stiffness.",
      "Perform gentle stretching once acute pain subsides."
    ]
  },
  {
    condition: "Fatigue & Nutritional Weakness",
    name: "Fatigue & Nutritional Weakness",
    patterns: ["fatigue", "tiredness", "weakness", "exhaustion", "lethargy"],
    secondaryPatterns: ["dizziness"],
    commonSymptoms: ["fatigue"],
    baselineConfidence: 75,
    warning:
      "Persistent unexplained fatigue lasting over 2 weeks should be evaluated with blood tests (CBC, Vitamin B12, thyroid, glucose).",
    dosage: [
      { label: "Daily", value: "1 tablet Vitamin C 1000mg daily with balanced meals" },
      { label: "Recovery", value: "Ensure 7-8 hours of sleep and adequate hydration." }
    ],
    recommendedMedicineIds: ["vitamin-c-1000", "ashwagandha-churna", "chyawanprash-500g"],
    homeCare: [
      "Prioritize consistent sleep and hydration.",
      "Include iron- and B12-rich foods in meals.",
      "Schedule a routine lab checkup if fatigue persists."
    ]
  }
];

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

  const allergyRules = [
    {
      allergy: "penicillin",
      medicineIds: ["amoxicillin-500"],
      message: "Avoid penicillin-related antibiotics when you have a penicillin allergy."
    }
  ];

  const interactionRules = [
    {
      medicineIds: ["amoxicillin-500", "azithromycin-500"],
      userMedPatterns: ["amlodipine", "metformin"],
      message: "This antibiotic may require additional monitoring with your current blood pressure or diabetes medications."
    },
    {
      medicineIds: ["paracetamol-650", "dolo-650"],
      userMedPatterns: ["dolo", "paracetamol", "acetaminophen"],
      message: "Avoid duplicate fever or pain medicines containing paracetamol. Maximum 3000mg per day."
    },
    {
      medicineIds: ["ibuprofen-400", "aspirin-500"],
      userMedPatterns: ["paracetamol", "dolo"],
      message: "Combining NSAIDs with paracetamol requires careful dosing. Take under medical supervision."
    },
    {
      medicineIds: ["ibuprofen-400", "aspirin-500"],
      userMedPatterns: ["warfarin", "aspirin"],
      message: "NSAIDs may increase bleeding risk with blood thinners. Consult your doctor before use."
    },
    {
      medicineIds: ["omeprazole-20", "pantoprazole-40"],
      userMedPatterns: ["metformin"],
      message: "Proton pump inhibitors may affect vitamin B12 absorption. Monitor levels if taking for extended periods."
    },
    {
      medicineIds: ["levocetirizine-5", "cetirizine-10"],
      userMedPatterns: ["alcohol"],
      message: "Avoid alcohol with antihistamines as it may cause drowsiness and impaired judgment."
    }
  ];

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

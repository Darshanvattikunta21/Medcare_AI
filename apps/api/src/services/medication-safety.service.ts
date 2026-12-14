import { medicines } from "@medicare/core";

export type SafetyCheck = {
  type: "allergy" | "interaction" | "duplicate" | "condition" | "general";
  message: string;
  medicineId?: string;
};

type InteractionRule = {
  medicines: string[];
  severity: "high" | "medium";
  message: string;
};

const interactionRules: InteractionRule[] = [
  {
    medicines: ["amoxicillin", "cetirizine"],
    severity: "medium",
    message: "This combination can increase drowsiness and should be reviewed by a pharmacist."
  },
  {
    medicines: ["paracetamol", "ibuprofen"],
    severity: "medium",
    message: "Taking multiple pain relievers together may increase stomach and liver stress."
  },
  {
    medicines: ["aspirin", "ibuprofen"],
    severity: "high",
    message: "Aspirin with ibuprofen may reduce aspirin effectiveness and increase bleeding risk."
  }
];

const allergyRules = [
  { trigger: "penicillin", medicines: ["amoxicillin"], message: "Penicillin allergy may contraindicate amoxicillin." },
  { trigger: "ibuprofen", medicines: ["ibuprofen"], message: "You reported an ibuprofen allergy." }
];

const conditionRules = [
  {
    trigger: "hypertension",
    medicines: ["ibuprofen"],
    message: "Ibuprofen can worsen blood-pressure control in some patients."
  },
  {
    trigger: "asthma",
    medicines: ["aspirin"],
    message: "Aspirin may trigger asthma symptoms in sensitive patients."
  },
  {
    trigger: "gastric ulcer",
    medicines: ["ibuprofen", "aspirin"],
    message: "This medicine can irritate the stomach and may not be suitable with ulcer history."
  }
];

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function normalizeSearchText(value: string) {
  return value
    .toLowerCase()
    .replace(/(\d+)\s*(mg|ml|mcg|iu|g)\b/gi, "$1$2")
    .replace(/[^a-z0-9.+/-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasTokenOrPhrase(haystack: string, phrase: string) {
  const escaped = escapeRegex(phrase.trim()).replace(/\s+/g, "\\s+");
  const pattern = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i");
  return pattern.test(haystack);
}

function normalizeOcrConfusables(token: string) {
  return token
    .replace(/0/g, "o")
    .replace(/1/g, "l")
    .replace(/5/g, "s")
    .replace(/rn/g, "m")
    .replace(/vv/g, "w");
}

function levenshtein(a: string, b: string) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 3) return 99;
  const prev = Array.from({ length: b.length + 1 }, (_, idx) => idx);
  const curr = new Array<number>(b.length + 1).fill(0);

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) {
      prev[j] = curr[j];
    }
  }
  return prev[b.length];
}

const MEDICINE_ALIAS_MAP: Record<string, string[]> = {
  "paracetamol-650": ["paracetamol", "acetaminophen", "pcm", "calpol", "crocin", "pacimol", "p-650", "p650", "febrinil"],
  "dolo-650": ["dolo", "dolo 650", "dolo-650", "dolo650"],
  "ibuprofen-400": ["ibuprofen", "brufen", "combiflam", "ibugesic"],
  "cetirizine-10": ["cetirizine", "cetrizine", "cetzine", "okacet", "zyrtec", "alerid", "incid"],
  "amoxicillin-500": ["amoxicillin", "amoxycillin", "augmentin", "amoxyclav", "mox", "novamox", "almox", "clamoxyl"],
  "metformin-500": ["metformin", "glycomet", "glucophage", "obimet", "cetapin"],
  "pantoprazole-40": ["pantoprazole", "pantoprazol", "pan 40", "pan-40", "pan40", "pan-d", "pantocid", "pantodac", "pantop"],
  "azithromycin-500": ["azithromycin", "azithromicin", "azithral", "azee", "azax", "zithromax", "azithro"],
  "atorvastatin-10": ["atorvastatin", "atorva", "lipitor", "tonact", "storvas", "atocor"],
  "vitamin-c-1000": ["vitamin c", "ascorbic acid", "limcee", "celin"],
  "aspirin-500": ["aspirin", "ecosprin", "disprin", "loprin", "acetylsalicylic"],
  "omeprazole-20": ["omeprazole", "omeprazol", "omez", "ocid", "prilosec", "lokit"],
  "levocetirizine-5": ["levocetirizine", "levocet", "xyzal", "montair lc", "levosiz", "teczine"],
  "montelukast-10": ["montelukast", "montair", "romilast", "montek", "singulair", "telekast"],
  "fexofenadine-120": ["fexofenadine", "allegra", "altiva", "fexova"],
  "amlodipine-5": ["amlodipine", "amlokind", "amlong", "stamlo", "amlovas", "norvasc"],
  "telmisartan-40": ["telmisartan", "telma", "telsartan", "telmikind", "tazloc", "micardis"],
  "losartan-50": ["losartan", "losar", "repace", "covance", "cozaar"],
  "glimepiride-2": ["glimepiride", "amaryl", "glimy", "glimer", "azulix"],
  "rosuvastatin-10": ["rosuvastatin", "rosuvas", "rozavel", "crestor", "rosulip"],
  "levothyroxine-50": ["levothyroxine", "thyronorm", "eltroxin", "thyrox", "synthroid"],
  "ondansetron-4": ["ondansetron", "emeset", "vomikind", "ondem", "zofran"],
  "domperidone-10": ["domperidone", "domstal", "vomistop", "motilium"],
  "loperamide-2": ["loperamide", "imodium", "eldoper", "lopamide"],
  "cefixime-200": ["cefixime", "taxim o", "taxim-o", "zifi", "cefix", "mahacef"],
  "ciprofloxacin-500": ["ciprofloxacin", "ciplox", "cifran", "cipro"],
  "diclofenac-50": ["diclofenac", "voveran", "reactin", "dynapar"],
  "vitamin-d3-60k": ["vitamin d3", "cholecalciferol", "uprise d3", "d-rise", "calcirol", "arachitol"],
  "zinc-bcomplex": ["becosules", "b-complex", "b complex", "zincovit", "supradyn"],
  "calcium-d3": ["shelcal", "calcium", "calcimax", "cipcal", "gemcal"],
  "ferrous-folic": ["autrin", "fefol", "livogen", "ferium", "folic acid"],
  "insulin-glargine": ["glargine", "lantus", "basalog", "insulin"],
  "insulin-lispro": ["lispro", "humalog"],
  "tt-injection": ["tetanus", "tt injection", "tetvac"],
  "vitamin-b12-inj": ["methylcobalamin", "mecobalamin", "vitamin b12", "neurobion"],
  "ceftriaxone-1g": ["ceftriaxone", "monocef", "rocephin"],
  "diclofenac-sodium-inj": ["diclofenac injection", "diclofenac sodium injection", "dynapar aq"],
  "dexamethasone-inj": ["dexamethasone", "dexona"],
  "ondansetron-inj": ["ondansetron injection", "emeset injection"],
  "pantoprazole-iv-40": ["pantoprazole iv", "pan iv", "pantocid iv"],
  "amoxicillin-clav-inj": ["co-amoxiclav", "amoxiclav injection", "augmentin iv"],
  "paracetamol-iv-1g": ["paracetamol iv", "paracetamol infusion", "febrinil iv"],
  "enoxaparin-40": ["enoxaparin", "clexane", "lonopin"],
  "ors-sachets": ["ors", "electral", "enerzal", "rehydration"],
  "baby-paracetamol-syrup": ["paracetamol syrup", "calpol syrup", "crocin syrup", "crocin drops"],
  "volini-pain-spray": ["volini", "pain spray", "diclofenac spray"],
  "betadine-antiseptic": ["betadine", "povidone"],
  "soframycin-cream": ["soframycin", "framycetin"],
  "burn-ointment": ["burnol", "burn ointment"],
  "dettol-antiseptic-liquid": ["dettol"],
  "savlon-antiseptic": ["savlon"],
  "liv52-tablets": ["liv 52", "liv.52", "liv52"],
  "honitus-syrup": ["honitus", "dextromethorphan", "dextromethor", "benadryl", "ascoril", "grilinctus", "cough syrup"],
  "ashwagandha-churna": ["ashwagandha"],
  "triphala-tablets": ["triphala"],
  "chyawanprash-500g": ["chyawanprash"],
  "giloy-ghanvati": ["giloy"],
  "tulsi-drops": ["tulsi", "panch tulsi"]
};

const STOP_WORDS = new Set([
  "tablet", "tablets", "tab", "capsule", "capsules", "cap", "syrup", "syp",
  "injection", "inj", "iv", "im", "infusion", "drops", "cream", "gel", "oil",
  "powder", "solution", "spray", "liquid", "pack", "roll", "kit", "sachets",
  "baby", "gentle", "organic", "ultra", "soft", "home", "clinical", "digital",
  "vitamin", "plus", "care", "stage"
]);

function extractPrimaryKeywords(name: string) {
  const clean = name
    .replace(/\([^)]*\)/g, " ")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ");
  return clean
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 5 && !/^\d+(mg|ml|mcg|iu|g|s|cm|l)?$/.test(w) && !STOP_WORDS.has(w));
}

function matchMedicineName(name: string) {
  const lowered = normalize(name);
  const direct =
    medicines.find((item) => lowered.includes(normalize(item.name)) || normalize(item.name).includes(lowered)) ?? null;
  if (direct) return direct;
  return inferMedicineSuggestionsFromText(name)[0] ?? null;
}

export function buildSafetyChecks(options: {
  recommendedMedicines: Array<{ id?: string; name: string }>;
  currentMedications?: string[];
  allergies?: string[];
  conditions?: string[];
}) {
  const checks: SafetyCheck[] = [];
  const recommendedNames = options.recommendedMedicines.map((item) => normalize(item.name));
  const activeMedicationNames = (options.currentMedications ?? []).map(normalize);
  const allergyNames = (options.allergies ?? []).map(normalize);
  const conditionNames = (options.conditions ?? []).map(normalize);

  for (const current of activeMedicationNames) {
    if (recommendedNames.some((candidate) => candidate.includes(current) || current.includes(candidate))) {
      checks.push({
        type: "duplicate",
        message: `Possible duplicate therapy detected with your current medication: ${current}.`
      });
    }
  }

  for (const allergyRule of allergyRules) {
    if (!allergyNames.some((item) => item.includes(allergyRule.trigger))) {
      continue;
    }

    for (const medicineName of allergyRule.medicines) {
      const matched = options.recommendedMedicines.find((item) => normalize(item.name).includes(medicineName));
      if (matched) {
        checks.push({
          type: "allergy",
          message: allergyRule.message,
          medicineId: matched.id
        });
      }
    }
  }

  for (const conditionRule of conditionRules) {
    if (!conditionNames.some((item) => item.includes(conditionRule.trigger))) {
      continue;
    }

    for (const medicineName of conditionRule.medicines) {
      const matched = options.recommendedMedicines.find((item) => normalize(item.name).includes(medicineName));
      if (matched) {
        checks.push({
          type: "condition",
          message: conditionRule.message,
          medicineId: matched.id
        });
      }
    }
  }

  const interactionPool = [...recommendedNames, ...activeMedicationNames];
  for (const rule of interactionRules) {
    if (rule.medicines.every((name) => interactionPool.some((item) => item.includes(name)))) {
      checks.push({
        type: "interaction",
        message: rule.message
      });
    }
  }

  if (checks.length === 0) {
    checks.push({
      type: "general",
      message: "No major conflicts were detected in the current rule set, but pharmacist review is still recommended."
    });
  }

  return checks;
}

export function inferMedicineSuggestionsFromText(text: string) {
  const trimmed = text.trim();
  if (!trimmed) {
    return [];
  }

  const lowered = normalize(trimmed);
  const normalizedText = normalizeSearchText(trimmed);
  const hasInjectionContext = /\b(inj|injection|iv|im|infusion|ampoule|vial|syringe)\b/i.test(lowered);
  const hasSyrupContext = /\b(syrup|syp|drops|pediatric|paediatric|baby|child)\b/i.test(lowered);
  const hasBabyContext = /\b(baby|infant|pediatric|paediatric|child)\b/i.test(lowered);
  const hasSprayContext = /\b(spray|topical|gel|ointment|cream)\b/i.test(lowered);

  const ocrTokens = Array.from(
    new Set(
      normalizedText
        .split(/\s+/)
        .map((t) => normalizeOcrConfusables(t.replace(/[^a-z0-9]/g, "")))
        .filter((t) => t.length >= 6)
    )
  );

  const scored: Array<{ medicine: (typeof medicines)[number]; score: number; index: number }> = [];

  medicines.forEach((item, index) => {
    const itemLower = normalize(item.name);
    const itemNormalized = normalizeSearchText(item.name);
    const itemCleanNoParens = normalizeSearchText(item.name.replace(/\([^)]*\)/g, " "));
    const aliases = MEDICINE_ALIAS_MAP[item.id] ?? [];
    const keywords = extractPrimaryKeywords(item.name);

    let score = 0;

    // 1. Exact catalog name match (either exact string or normalized dosage spacing)
    if (lowered.includes(itemLower) || normalizedText.includes(itemNormalized) || (itemCleanNoParens.length >= 6 && normalizedText.includes(itemCleanNoParens))) {
      score = 100;
    }

    // 2. Alias / brand / generic match
    if (score === 0) {
      for (const alias of aliases) {
        if (hasTokenOrPhrase(lowered, alias) || hasTokenOrPhrase(normalizedText, normalizeSearchText(alias))) {
          score = Math.max(score, 85);
          break;
        }
      }
    }

    // 3. Generic primary keyword match
    if (score === 0) {
      const matchedKeyword = keywords.some((kw) => hasTokenOrPhrase(normalizedText, kw));
      if (matchedKeyword) {
        score = 70;
      }
    }

    // 4. Fuzzy OCR typo match against primary keywords or single-word aliases (>= 6 chars)
    if (score === 0 && ocrTokens.length > 0) {
      const candidates = [
        ...keywords,
        ...aliases.filter((a) => !a.includes(" ") && !a.includes("-"))
      ]
        .map((c) => c.toLowerCase().replace(/[^a-z]/g, ""))
        .filter((c) => c.length >= 6);

      for (const candidate of candidates) {
        const maxDist = candidate.length >= 9 ? 2 : 1;
        if (ocrTokens.some((tok) => Math.abs(tok.length - candidate.length) <= maxDist && levenshtein(tok, candidate) <= maxDist)) {
          score = 60;
          break;
        }
      }
    }

    if (score === 0) {
      return;
    }

    // Disambiguate forms unless exact full name matched
    if (score < 100) {
      if (item.category === "injections" && !hasInjectionContext) {
        return;
      }
      if (item.id === "baby-paracetamol-syrup") {
        const hasAliasMatch = (MEDICINE_ALIAS_MAP[item.id] ?? []).some(
          (alias) => hasTokenOrPhrase(lowered, alias) || hasTokenOrPhrase(normalizedText, normalizeSearchText(alias))
        );
        if (!hasAliasMatch && !(hasBabyContext && hasSyrupContext)) {
          return;
        }
      }
      if (item.id === "volini-pain-spray" && !hasSprayContext && !hasTokenOrPhrase(normalizedText, "volini")) {
        return;
      }
      if (item.id === "paracetamol-iv-1g" && !hasInjectionContext) {
        return;
      }
      if (item.id === "pantoprazole-iv-40" && !hasInjectionContext) {
        return;
      }
      if (item.id === "ondansetron-inj" && !hasInjectionContext) {
        return;
      }
      if (item.id === "diclofenac-sodium-inj" && !hasInjectionContext) {
        return;
      }
      if (item.id === "amoxicillin-clav-inj" && !hasInjectionContext) {
        return;
      }
    }

    scored.push({ medicine: item, score, index });
  });

  scored.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.index - b.index));
  return scored.map((entry) => entry.medicine);
}

export function resolveMedicineId(name: string) {
  return matchMedicineName(name)?.id;
}

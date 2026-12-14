export type FeatureModule = {
  id: string;
  name: string;
  summary: string;
  icon: string;
};

export type AppRoute = {
  path: string;
  label: string;
  icon: string;
};

export type Highlight = {
  label: string;
  value: string;
};

export type Category = {
  id: string;
  name: string;
  icon: string;
  count: string;
};

export type Medicine = {
  id: string;
  name: string;
  brand: string;
  price: string;
  tag: string;
  category: string;
  description: string;
};

export type NotificationItem = {
  id: string;
  icon: string;
  title: string;
  message: string;
  time: string;
};

export type OrderItem = {
  id: string;
  status: string;
  eta: string;
  items: string[];
  pharmacy: string;
  deliveryStage?: string;
  pharmacyDetails?: {
    rating: number;
    distanceKm: number;
    load: number;
  };
};

export type SymptomChip = {
  label: string;
};

export type ProfileFact = {
  label: string;
  value: string;
};

export type ScreenDefinition = {
  id: number;
  slug: string;
  section: string;
  title: string;
  summary: string;
  cta: string;
};

export const featureModules: FeatureModule[] = [
  {
    id: "symptom-engine",
    name: "AI Symptom Engine",
    summary: "Accepts text or voice symptoms and returns likely conditions with medicine guidance.",
    icon: "🤖"
  },
  {
    id: "ocr-verification",
    name: "Prescription OCR",
    summary: "Extracts medicine names, dosages, and doctor details from printed or handwritten prescriptions.",
    icon: "📋"
  },
  {
    id: "drug-safety",
    name: "Drug Interaction Detector",
    summary: "Checks new medicines against history, allergies, and known interaction datasets.",
    icon: "💊"
  },
  {
    id: "pharmacy-selector",
    name: "Smart Pharmacy Selector",
    summary: "Ranks pharmacies by stock, distance, load, and rating before confirmation.",
    icon: "🏪"
  },
  {
    id: "delivery",
    name: "Delivery Tracking",
    summary: "Provides live tracking, ETA updates, OTP confirmation, and proof of delivery.",
    icon: "🚚"
  },
  {
    id: "health-profile",
    name: "Patient Health Profile",
    summary: "Stores conditions, refill history, allergies, and a lifetime prescription vault.",
    icon: "👤"
  }
];

export const primaryRoutes: AppRoute[] = [
  { path: "/", label: "Home", icon: "⌂" },
  { path: "/login", label: "Login", icon: "🔐" },
  { path: "/symptoms", label: "AI Doctor", icon: "⚕" },
  { path: "/catalog", label: "Medicines", icon: "💊" },
  { path: "/cart", label: "Cart", icon: "🛒" },
  { path: "/orders", label: "Orders", icon: "📦" },
  { path: "/prescriptions/upload", label: "Prescription", icon: "📋" },
  { path: "/profile", label: "Profile", icon: "👤" }
];

export const bottomNavRoutes: AppRoute[] = [
  { path: "/", label: "Home", icon: "⌂" },
  { path: "/symptoms", label: "AI Doctor", icon: "⚕" },
  { path: "/catalog", label: "Medicines", icon: "💊" },
  { path: "/orders", label: "Orders", icon: "📦" },
  { path: "/profile", label: "Profile", icon: "👤" }
];

export const dashboardHighlights: Highlight[] = [
  { label: "Medicines catalogued", value: "10,000+" },
  { label: "Target delivery time", value: "2-4 hrs" },
  { label: "AI diagnostic accuracy", value: "94%+" },
  { label: "Initial launch markets", value: "3 cities" }
];

export const categories: Category[] = [
  { id: "tablets", name: "Tablets", icon: "💊", count: "" },
  { id: "injections", name: "Injections", icon: "💉", count: "" },
  { id: "devices", name: "Devices", icon: "🩺", count: "" },
  { id: "ayurveda", name: "Ayurveda", icon: "🌿", count: "" },
  { id: "baby", name: "Baby Care", icon: "🍼", count: "" },
  { id: "first-aid", name: "First Aid", icon: "🩹", count: "" }
];

export const medicines: Medicine[] = [
  // ── Tablets ────────────────────────────────────────────────────────────────
  {
    id: "paracetamol-650",
    name: "Paracetamol 650mg",
    brand: "GSK Pharma",
    price: "₹28",
    tag: "AI Pick",
    category: "tablets",
    description: "First-line antipyretic for fever, headache, and body aches."
  },
  {
    id: "ibuprofen-400",
    name: "Ibuprofen 400mg",
    brand: "Combiflam",
    price: "₹48",
    tag: "Anti-inflammatory",
    category: "tablets",
    description: "NSAID for acute body pain, dental pain, and inflammation."
  },
  {
    id: "cetirizine-10",
    name: "Cetirizine 10mg",
    brand: "Cipla",
    price: "₹22",
    tag: "Anti-allergy",
    category: "tablets",
    description: "Antihistamine for runny nose, sneezing, cold, and skin allergies."
  },
  {
    id: "amoxicillin-500",
    name: "Amoxicillin 500mg",
    brand: "Sun Pharma",
    price: "₹85",
    tag: "Rx",
    category: "tablets",
    description: "Prescription broad-spectrum antibiotic for bacterial infections."
  },
  {
    id: "metformin-500",
    name: "Metformin 500mg",
    brand: "USV Pharma",
    price: "₹42",
    tag: "Diabetes",
    category: "tablets",
    description: "Oral anti-diabetic medication for managing blood glucose levels."
  },
  {
    id: "pantoprazole-40",
    name: "Pantoprazole 40mg",
    brand: "Alkem Labs",
    price: "₹68",
    tag: "Acidity",
    category: "tablets",
    description: "Proton pump inhibitor for severe acidity, GERD, and heartburn."
  },
  {
    id: "azithromycin-500",
    name: "Azithromycin 500mg",
    brand: "Zithromax",
    price: "₹95",
    tag: "Rx",
    category: "tablets",
    description: "Macrolide antibiotic for throat, chest, and sinus bacterial infections."
  },
  {
    id: "atorvastatin-10",
    name: "Atorvastatin 10mg",
    brand: "Zydus Healthcare",
    price: "₹75",
    tag: "Cholesterol",
    category: "tablets",
    description: "Statin medication to lower LDL cholesterol and protect heart health."
  },
  {
    id: "dolo-650",
    name: "Dolo 650mg",
    brand: "Micro Labs",
    price: "₹32",
    tag: "Popular",
    category: "tablets",
    description: "Fast-acting paracetamol formulation for high fever and body pain."
  },
  {
    id: "vitamin-c-1000",
    name: "Vitamin C 1000mg",
    brand: "HealthVit",
    price: "₹120",
    tag: "Immunity",
    category: "tablets",
    description: "Effervescent Vitamin C + Zinc for active immune defence."
  },
  {
    id: "aspirin-500",
    name: "Aspirin 500mg",
    brand: "Bayer",
    price: "₹45",
    tag: "Pain Relief",
    category: "tablets",
    description: "Analgesic and antiplatelet for headaches and cardiovascular support."
  },
  {
    id: "omeprazole-20",
    name: "Omeprazole 20mg",
    brand: "Cipla",
    price: "₹72",
    tag: "Acid Reflux",
    category: "tablets",
    description: "Reduces stomach acid secretion for heartburn and gastric ulcers."
  },
  {
    id: "levocetirizine-5",
    name: "Levocetirizine 5mg",
    brand: "Cipla",
    price: "₹35",
    tag: "Allergy",
    category: "tablets",
    description: "Non-drowsy 2nd-gen antihistamine for allergic rhinitis."
  },
  {
    id: "montelukast-10",
    name: "Montelukast 10mg",
    brand: "Cipla",
    price: "₹115",
    tag: "Allergy",
    category: "tablets",
    description: "Leukotriene receptor antagonist for allergic rhinitis and asthma prevention."
  },
  {
    id: "fexofenadine-120",
    name: "Fexofenadine 120mg (Allegra)",
    brand: "Sanofi",
    price: "₹185",
    tag: "Anti-allergy",
    category: "tablets",
    description: "Fast-acting non-sedating antihistamine for sneezing and hives."
  },
  {
    id: "amlodipine-5",
    name: "Amlodipine 5mg",
    brand: "Pfizer",
    price: "₹38",
    tag: "Blood Pressure",
    category: "tablets",
    description: "Calcium channel blocker for daily hypertension and angina control."
  },
  {
    id: "telmisartan-40",
    name: "Telmisartan 40mg",
    brand: "Glenmark",
    price: "₹92",
    tag: "Blood Pressure",
    category: "tablets",
    description: "ARB medication for 24-hour blood pressure and cardiovascular protection."
  },
  {
    id: "losartan-50",
    name: "Losartan 50mg",
    brand: "Torrent Pharma",
    price: "₹68",
    tag: "Blood Pressure",
    category: "tablets",
    description: "Angiotensin II blocker supporting blood pressure and kidney health."
  },
  {
    id: "glimepiride-2",
    name: "Glimepiride 2mg",
    brand: "Sanofi",
    price: "₹88",
    tag: "Diabetes",
    category: "tablets",
    description: "Once-daily sulfonylurea tablet to help manage Type 2 blood sugar."
  },
  {
    id: "rosuvastatin-10",
    name: "Rosuvastatin 10mg",
    brand: "AstraZeneca",
    price: "₹165",
    tag: "Cholesterol",
    category: "tablets",
    description: "High-potency statin to reduce LDL cholesterol and triglycerides."
  },
  {
    id: "levothyroxine-50",
    name: "Levothyroxine 50mcg",
    brand: "Abbott",
    price: "₹112",
    tag: "Thyroid",
    category: "tablets",
    description: "Morning thyroid hormone replacement for hypothyroidism management."
  },
  {
    id: "ondansetron-4",
    name: "Ondansetron 4mg (Emeset)",
    brand: "Cipla",
    price: "₹48",
    tag: "Nausea Relief",
    category: "tablets",
    description: "Fast-acting oral antiemetic tablet for nausea and vomiting."
  },
  {
    id: "domperidone-10",
    name: "Domperidone 10mg",
    brand: "Torrent Pharma",
    price: "₹34",
    tag: "Digestion",
    category: "tablets",
    description: "Prokinetic tablet to relieve nausea, bloating, and gastric fullness."
  },
  {
    id: "loperamide-2",
    name: "Loperamide 2mg (Imodium)",
    brand: "Johnson & Johnson",
    price: "₹29",
    tag: "Digestion",
    category: "tablets",
    description: "Rapidly controls acute diarrhea and reduces fluid loss."
  },
  {
    id: "cefixime-200",
    name: "Cefixime 200mg",
    brand: "Alkem Labs",
    price: "₹118",
    tag: "Rx",
    category: "tablets",
    description: "Prescription 3rd-generation cephalosporin for bacterial infections."
  },
  {
    id: "ciprofloxacin-500",
    name: "Ciprofloxacin 500mg",
    brand: "Cipla",
    price: "₹76",
    tag: "Rx",
    category: "tablets",
    description: "Prescription fluoroquinolone antibiotic for UTI and enteric infections."
  },
  {
    id: "diclofenac-50",
    name: "Diclofenac 50mg (Voveran)",
    brand: "Novartis",
    price: "₹54",
    tag: "Pain Relief",
    category: "tablets",
    description: "Potent NSAID for joint pain, sprains, and musculoskeletal inflammation."
  },
  {
    id: "vitamin-d3-60k",
    name: "Vitamin D3 60,000 IU",
    brand: "Alkem Labs",
    price: "₹135",
    tag: "Vitamin",
    category: "tablets",
    description: "Weekly cholecalciferol softgel for bone strength and immunity."
  },
  {
    id: "zinc-bcomplex",
    name: "B-Complex + Zinc (Becosules)",
    brand: "Pfizer",
    price: "₹49",
    tag: "Supplement",
    category: "tablets",
    description: "Daily multivitamin capsule for energy metabolism and mouth ulcer healing."
  },
  {
    id: "calcium-d3",
    name: "Calcium + Vitamin D3 (Shelcal)",
    brand: "Torrent Pharma",
    price: "₹128",
    tag: "Bone Health",
    category: "tablets",
    description: "Elemental calcium 500mg with Vitamin D3 for bone density support."
  },
  {
    id: "ferrous-folic",
    name: "Iron + Folic Acid (Autrin)",
    brand: "Pfizer",
    price: "₹96",
    tag: "Supplement",
    category: "tablets",
    description: "Hematinic capsule to replenish hemoglobin and treat iron deficiency."
  },

  // ── Injections ─────────────────────────────────────────────────────────────
  {
    id: "insulin-glargine",
    name: "Insulin Glargine 100IU/ml",
    brand: "Lantus (Sanofi)",
    price: "₹850",
    tag: "Rx",
    category: "injections",
    description: "Long-acting basal insulin cartridge for 24-hour glycemic control."
  },
  {
    id: "tt-injection",
    name: "TT Injection (Tetanus Toxoid)",
    brand: "Serum Institute",
    price: "₹45",
    tag: "Vaccine",
    category: "injections",
    description: "Active immunisation against tetanus for wounds, cuts, and injury prevention."
  },
  {
    id: "vitamin-b12-inj",
    name: "Vitamin B12 Injection (Methylcobalamin)",
    brand: "Optineuron / Neurobion",
    price: "₹65",
    tag: "Supplement",
    category: "injections",
    description: "Injectable Vitamin B12 complex for neuropathy, fatigue, and deficiency."
  },
  {
    id: "ceftriaxone-1g",
    name: "Ceftriaxone 1g Injection",
    brand: "Monocef (Aristo)",
    price: "₹120",
    tag: "Rx",
    category: "injections",
    description: "Hospital-grade IV/IM cephalosporin antibiotic for severe infections."
  },
  {
    id: "diclofenac-sodium-inj",
    name: "Diclofenac Sodium Injection 75mg",
    brand: "Dynapar AQ",
    price: "₹52",
    tag: "Pain Relief",
    category: "injections",
    description: "Fast-acting analgesic injection for acute post-op, renal colic, or trauma pain."
  },
  {
    id: "dexamethasone-inj",
    name: "Dexamethasone 4mg Injection",
    brand: "Samarth Pharma",
    price: "₹38",
    tag: "Anti-inflammatory",
    category: "injections",
    description: "Emergency corticosteroid injection for severe inflammation and allergic shock."
  },
  {
    id: "ondansetron-inj",
    name: "Ondansetron 4mg Injection",
    brand: "Emeset (Cipla)",
    price: "₹55",
    tag: "Anti-emetic",
    category: "injections",
    description: "Injectable 5-HT3 blocker to stop acute vomiting and nausea."
  },
  {
    id: "rabies-vaccine",
    name: "Rabies Vaccine (HDCV)",
    brand: "Rabipur (Bharat Biotech)",
    price: "₹650",
    tag: "Vaccine",
    category: "injections",
    description: "Purified chick embryo cell vaccine for animal bite rabies prophylaxis."
  },
  {
    id: "insulin-lispro",
    name: "Insulin Lispro Rapid-Acting",
    brand: "Humalog (Eli Lilly)",
    price: "₹980",
    tag: "Rx",
    category: "injections",
    description: "Fast-acting mealtime insulin pen cartridge for post-meal glucose control."
  },
  {
    id: "pantoprazole-iv-40",
    name: "Pantoprazole IV 40mg",
    brand: "Sun Pharma",
    price: "₹58",
    tag: "Rx",
    category: "injections",
    description: "Intravenous acid-suppressant vial for acute gastritis and GI bleeding."
  },
  {
    id: "amoxicillin-clav-inj",
    name: "Co-Amoxiclav 1.2g Injection",
    brand: "Augmentin (GSK)",
    price: "₹145",
    tag: "Rx",
    category: "injections",
    description: "Broad-spectrum IV antibiotic for severe respiratory and soft-tissue infections."
  },
  {
    id: "paracetamol-iv-1g",
    name: "Paracetamol IV Infusion 100ml",
    brand: "Cipla",
    price: "₹110",
    tag: "Fever Relief",
    category: "injections",
    description: "Ready-to-use intravenous antipyretic infusion for high hospital fever."
  },
  {
    id: "enoxaparin-40",
    name: "Enoxaparin 40mg Syringe",
    brand: "Clexane (Sanofi)",
    price: "₹460",
    tag: "Rx",
    category: "injections",
    description: "Low-molecular-weight heparin prefilled syringe for DVT prophylaxis."
  },
  {
    id: "iron-sucrose-inj",
    name: "Iron Sucrose 100mg Injection",
    brand: "Orofer-S (Emcure)",
    price: "₹240",
    tag: "Supplement",
    category: "injections",
    description: "Parenteral iron therapy for rapid correction of severe iron deficiency anemia."
  },
  {
    id: "hepatitis-b-vaccine",
    name: "Hepatitis B Vaccine",
    brand: "Genevac-B (Serum Institute)",
    price: "₹195",
    tag: "Vaccine",
    category: "injections",
    description: "Recombinant DNA vaccine for long-term Hepatitis B immunity."
  },

  // ── Devices ────────────────────────────────────────────────────────────────
  {
    id: "digital-thermometer",
    name: "Digital Thermometer",
    brand: "Dr. Morepen",
    price: "₹299",
    tag: "Essential",
    category: "devices",
    description: "High-precision 10-second beep alert oral and underarm fever thermometer."
  },
  {
    id: "bp-monitor-digital",
    name: "BP Monitor (Digital Upper Arm)",
    brand: "Omron Healthcare",
    price: "₹1,499",
    tag: "Popular",
    category: "devices",
    description: "Automatic Intellisense blood pressure monitor with hypertension indicator."
  },
  {
    id: "pulse-oximeter",
    name: "Pulse Oximeter (Fingertip)",
    brand: "Choicemmed",
    price: "₹899",
    tag: "Popular",
    category: "devices",
    description: "Dual-color OLED fingertip SpO2 oxygen saturation and pulse rate monitor."
  },
  {
    id: "glucometer-kit",
    name: "Glucometer Kit (Accu-Chek Instant)",
    brand: "Accu-Chek (Roche)",
    price: "₹1,200",
    tag: "AI Pick",
    category: "devices",
    description: "Blood glucose monitoring meter kit with 10 test strips, lancing device, and lancets."
  },
  {
    id: "nebulizer-kit",
    name: "Nebulizer Machine",
    brand: "Philips Respironics / Omron",
    price: "₹2,499",
    tag: "Respiratory",
    category: "devices",
    description: "Heavy-duty compressor nebulizer for asthma inhalant medication mist delivery."
  },
  {
    id: "weighing-scale",
    name: "Digital Weighing Scale",
    brand: "Seca Healthcare",
    price: "₹699",
    tag: "Fitness",
    category: "devices",
    description: "Precision tempered glass electronic body weight scale with step-on technology."
  },
  {
    id: "infrared-thermometer",
    name: "Infrared Forehead Thermometer",
    brand: "Dr. Morepen",
    price: "₹1,199",
    tag: "Essential",
    category: "devices",
    description: "1-second non-contact fever thermometer with fever alarm backlight."
  },
  {
    id: "steam-vaporizer",
    name: "Electric Steam Vaporizer",
    brand: "Rossmax",
    price: "₹399",
    tag: "Respiratory",
    category: "devices",
    description: "Dual-attachment facial steamer and nasal inhaler for cold and sinus relief."
  },
  {
    id: "heating-pad-ortho",
    name: "Orthopedic Electric Heating Pad",
    brand: "Flamingo",
    price: "₹799",
    tag: "Pain Relief",
    category: "devices",
    description: "3-temperature washable heat belt for backache, cramps, and muscle stiffness."
  },
  {
    id: "peak-flow-meter",
    name: "Peak Expiratory Flow Meter",
    brand: "Cipla Breathefree",
    price: "₹450",
    tag: "Respiratory",
    category: "devices",
    description: "Handheld lung-function monitor for tracking daily asthma airflow."
  },
  {
    id: "pill-organizer-7d",
    name: "7-Day AM/PM Pill Organizer",
    brand: "HealthSense",
    price: "₹249",
    tag: "Utility",
    category: "devices",
    description: "BPA-free weekly medication box with 14 snap-shut morning and evening compartments."
  },
  {
    id: "digital-tens-unit",
    name: "TENS Pain Relief Massager",
    brand: "Beurer",
    price: "₹1,899",
    tag: "Pain Relief",
    category: "devices",
    description: "Dual-channel transcutaneous electrical nerve stimulator for joint recovery."
  },
  {
    id: "ecg-smart-patch",
    name: "Portable ECG Heart Monitor",
    brand: "AliveCor Kardia",
    price: "₹4,999",
    tag: "Cardiac",
    category: "devices",
    description: "Pocket-sized medical-grade ECG pad for 30-second rhythm checks."
  },
  {
    id: "glucose-test-strips-50",
    name: "Accu-Chek Test Strips (50s)",
    brand: "Roche",
    price: "₹975",
    tag: "Diabetes",
    category: "devices",
    description: "No-coding capillary blood glucose strips compatible with Accu-Chek Instant."
  },
  {
    id: "n95-respirator-pack",
    name: "N95 Respirator Masks (5s)",
    brand: "3M Healthcare",
    price: "₹325",
    tag: "Protection",
    category: "devices",
    description: "5-layer NIOSH-grade particulate respirators for dust and airborne protection."
  },

  // ── Ayurveda ───────────────────────────────────────────────────────────────
  {
    id: "ashwagandha-churna",
    name: "Ashwagandha Churna (Powder)",
    brand: "Himalaya Wellness",
    price: "₹180",
    tag: "Adaptogen",
    category: "ayurveda",
    description: "Pure organic Ashwagandha root powder to reduce cortisol, stress, and anxiety."
  },
  {
    id: "triphala-tablets",
    name: "Triphala Tablets",
    brand: "Dabur",
    price: "₹95",
    tag: "Digestive",
    category: "ayurveda",
    description: "Classic Ayurvedic Haritaki, Bibhitaki, and Amalaki tri-herb digestive cleanser."
  },
  {
    id: "chyawanprash-500g",
    name: "Chyawanprash 500g",
    brand: "Dabur",
    price: "₹220",
    tag: "Immunity",
    category: "ayurveda",
    description: "Traditional rasayana with 40+ rejuvenating herbs and rich amla Vitamin C."
  },
  {
    id: "giloy-ghanvati",
    name: "Giloy Ghanvati",
    brand: "Patanjali / Baidyanath",
    price: "₹110",
    tag: "Immunity",
    category: "ayurveda",
    description: "Concentrated Tinospora cordifolia extract for platelet health and fever defence."
  },
  {
    id: "tulsi-drops",
    name: "Tulsi Drops (Panch Tulsi)",
    brand: "Dabur",
    price: "₹140",
    tag: "Wellness",
    category: "ayurveda",
    description: "Extract of 5 rare holy basil varieties for throat relief and respiratory immunity."
  },
  {
    id: "brahmi-capsule",
    name: "Brahmi Memory Capsule",
    brand: "Patanjali",
    price: "₹145",
    tag: "Brain Health",
    category: "ayurveda",
    description: "Bacopa monnieri herb capsule for memory clarity, focus, and restful sleep."
  },
  {
    id: "neem-karela-juice",
    name: "Neem Karela Juice 500ml",
    brand: "Baidyanath",
    price: "₹160",
    tag: "Sugar Control",
    category: "ayurveda",
    description: "Cold-pressed pure bitter gourd and neem juice for blood purification."
  },
  {
    id: "shilajit-resin",
    name: "Himalayan Shilajit Resin 20g",
    brand: "Kapiva",
    price: "₹799",
    tag: "Vitality",
    category: "ayurveda",
    description: "Lab-tested fulvic-acid rich mineral resin for stamina and recovery."
  },
  {
    id: "liv52-tablets",
    name: "Liv.52 DS Liver Care (60s)",
    brand: "Himalaya Wellness",
    price: "₹185",
    tag: "Liver Care",
    category: "ayurveda",
    description: "Double-strength hepatoprotective herbal formula supporting liver function."
  },
  {
    id: "karela-jamun-juice",
    name: "Karela Jamun Juice 1L",
    brand: "Kapiva",
    price: "₹299",
    tag: "Sugar Control",
    category: "ayurveda",
    description: "Fresh pressed bitter gourd and jamun seed juice for glycemic wellness."
  },
  {
    id: "honitus-syrup",
    name: "Honitus Herbal Cough Syrup 100ml",
    brand: "Dabur",
    price: "₹115",
    tag: "Cough Relief",
    category: "ayurveda",
    description: "Honey, tulsi, mulethi, and banaphsha non-drowsy soothing cough syrup."
  },
  {
    id: "pudin-hara-pearls",
    name: "Pudin Hara Active Pearls (10s)",
    brand: "Dabur",
    price: "₹30",
    tag: "Digestive",
    category: "ayurveda",
    description: "Peppermint and spearmint oil capsules for quick gas and acidity relief."
  },
  {
    id: "shatavari-granules",
    name: "Shatavari Kalpa Granules 200g",
    brand: "Baidyanath",
    price: "₹175",
    tag: "Wellness",
    category: "ayurveda",
    description: "Traditional adaptogenic herbal tonic supporting vitality and hormonal balance."
  },
  {
    id: "amla-juice-1l",
    name: "Organic Amla Juice 1L",
    brand: "Patanjali",
    price: "₹145",
    tag: "Immunity",
    category: "ayurveda",
    description: "Vitamin C rich cold-pressed Indian gooseberry juice for daily immunity."
  },
  {
    id: "mahanarayan-oil",
    name: "Mahanarayan Joint Oil 200ml",
    brand: "Baidyanath",
    price: "₹210",
    tag: "Pain Relief",
    category: "ayurveda",
    description: "Classical 50-herb sesame massage oil for stiff joints and muscle soreness."
  },

  // ── Baby Care ──────────────────────────────────────────────────────────────
  {
    id: "baby-diaper-rash-cream",
    name: "Diaper Rash Cream 50g",
    brand: "Sudocrem / Sebamed",
    price: "₹230",
    tag: "Skin Care",
    category: "baby",
    description: "Zinc oxide barrier cream to soothe, heal, and prevent infant diaper redness."
  },
  {
    id: "baby-gripe-water",
    name: "Gripe Water 120ml",
    brand: "Woodward's",
    price: "₹85",
    tag: "Colic Relief",
    category: "baby",
    description: "Alcohol-free dill oil and sodium bicarbonate for baby colic, gas, and teething."
  },
  {
    id: "baby-nasal-drops",
    name: "Baby Nasal Drops (Saline)",
    brand: "Nasoclear (FDC)",
    price: "₹75",
    tag: "Congestion",
    category: "baby",
    description: "Isotonic gentle purified saline drops to safely clear infant blocked noses."
  },
  {
    id: "baby-moisturizing-lotion",
    name: "Baby Moisturizing Lotion 200ml",
    brand: "Aveeno Baby",
    price: "₹290",
    tag: "Gentle Care",
    category: "baby",
    description: "Natural colloidal oatmeal lotion providing 24-hour nourishment for sensitive skin."
  },
  {
    id: "gentle-baby-wipes",
    name: "Gentle Baby Wipes (Pack of 72)",
    brand: "Huggies / Pampers",
    price: "₹150",
    tag: "Hygiene",
    category: "baby",
    description: "99% pure water wipes with organic aloe, paraben-free and dermatologist tested."
  },
  {
    id: "baby-vitamin-d3",
    name: "Baby Vitamin D3 Drops 15ml",
    brand: "D-Drops (400 IU)",
    price: "₹350",
    tag: "Supplement",
    category: "baby",
    description: "Pediatrician-recommended daily Vitamin D3 for infant bone and teeth growth."
  },
  {
    id: "baby-paracetamol-syrup",
    name: "Baby Paracetamol Syrup 60ml",
    brand: "Calpol 120 (GSK)",
    price: "₹65",
    tag: "Fever Relief",
    category: "baby",
    description: "Strawberry-flavoured pediatric paracetamol suspension for pain and fever."
  },
  {
    id: "baby-diapers-m",
    name: "Ultra-Soft Baby Diapers M (42s)",
    brand: "Pampers",
    price: "₹549",
    tag: "Essential",
    category: "baby",
    description: "12-hour absorption rash-shield pants with aloe vera lotion layer."
  },
  {
    id: "infant-formula-1",
    name: "Infant Formula Stage 1 (400g)",
    brand: "Nestle Nan Pro",
    price: "₹785",
    tag: "Nutrition",
    category: "baby",
    description: "Whey-predominant infant nutrition with DHA, ARA, and iron for 0–6 months."
  },
  {
    id: "baby-electrolyte-ors",
    name: "Pediatric Electrolyte 200ml",
    brand: "Pedialyte",
    price: "₹45",
    tag: "Hydration",
    category: "baby",
    description: "Ready-to-drink balanced zinc and electrolyte solution for kids."
  },
  {
    id: "baby-cough-rub",
    name: "Gentle Baby Vapor Rub 50g",
    brand: "Vicks BabyRub",
    price: "₹165",
    tag: "Cold Relief",
    category: "baby",
    description: "Soothing aloe, rosemary, and lavender balm gentle enough for infants."
  },
  {
    id: "baby-teething-gel",
    name: "Soothing Baby Teething Gel 15g",
    brand: "Dentinox",
    price: "₹195",
    tag: "Teething",
    category: "baby",
    description: "Sugar-free soothing gum gel to calm infant teething discomfort."
  },
  {
    id: "baby-thermometer-flex",
    name: "Flexible Tip Baby Thermometer",
    brand: "Chicco",
    price: "₹340",
    tag: "Essential",
    category: "baby",
    description: "Soft-tip waterproof pediatric thermometer with 60-second memory."
  },
  {
    id: "baby-wash-200ml",
    name: "Gentle Baby Wash & Shampoo 200ml",
    brand: "Cetaphil Baby",
    price: "₹420",
    tag: "Gentle Care",
    category: "baby",
    description: "Tear-free organic calendula cleanser for delicate newborn skin."
  },
  {
    id: "baby-probiotic-drops",
    name: "Pediatric Probiotic Drops 5ml",
    brand: "BioGaia",
    price: "₹620",
    tag: "Digestive",
    category: "baby",
    description: "Clinically studied L. reuteri drops for infant colic and gut comfort."
  },

  // ── First Aid ──────────────────────────────────────────────────────────────
  {
    id: "dettol-antiseptic-liquid",
    name: "Antiseptic Liquid (Dettol 250ml)",
    brand: "Reckitt Benckiser",
    price: "₹98",
    tag: "Disinfectant",
    category: "first-aid",
    description: "Hospital-trusted chloroxylenol liquid for wound disinfection and antiseptic cleaning."
  },
  {
    id: "savlon-antiseptic",
    name: "Savlon Antiseptic Liquid 100ml",
    brand: "ITC Healthcare",
    price: "₹50",
    tag: "Disinfectant",
    category: "first-aid",
    description: "Non-stinging cetrimide + chlorhexidine antiseptic solution for cuts and burns."
  },
  {
    id: "adhesive-bandages",
    name: "Adhesive Bandages (Pack of 20)",
    brand: "Band-Aid (Johnson & Johnson)",
    price: "₹45",
    tag: "Wound Care",
    category: "first-aid",
    description: "Water-resistant sterile adhesive strips with Quiltvent pad for fast healing."
  },
  {
    id: "gauze-swabs",
    name: "Sterile Gauze Swabs (Pack of 10)",
    brand: "Datt Mediproducts",
    price: "₹60",
    tag: "Wound Care",
    category: "first-aid",
    description: "100% cotton sterile absorbent surgical gauze sponges (7.5cm x 7.5cm)."
  },
  {
    id: "burn-ointment",
    name: "Burn Ointment (Burnol 30g)",
    brand: "Dr. Morepen",
    price: "₹85",
    tag: "Burns",
    category: "first-aid",
    description: "Aminacrine and cetrimide germicidal cream for immediate minor burn and scald relief."
  },
  {
    id: "micropore-tape",
    name: "Micropore Surgical Tape (1 inch x 9.1m)",
    brand: "3M Healthcare",
    price: "₹55",
    tag: "First Aid",
    category: "first-aid",
    description: "Hypoallergenic breathable medical paper tape that adheres gently to skin."
  },
  {
    id: "betadine-antiseptic",
    name: "Betadine Antiseptic Solution 100ml",
    brand: "Win-Medicare",
    price: "₹75",
    tag: "Wound Care",
    category: "first-aid",
    description: "Povidone-iodine 5% microbicidal solution for topical disinfection."
  },
  {
    id: "bandage-roll",
    name: "Crepe Bandage Roll 10cm",
    brand: "3M Healthcare",
    price: "₹55",
    tag: "Support",
    category: "first-aid",
    description: "High-stretch elastic compression bandage for sprains, muscle pulls, and joints."
  },
  {
    id: "ors-sachets",
    name: "ORS Sachets (Electral 21.8g)",
    brand: "FDC / Electral",
    price: "₹38",
    tag: "Hydration",
    category: "first-aid",
    description: "WHO-recommended oral rehydration formulation for rapid electrolyte recovery."
  },
  {
    id: "ice-cold-pack",
    name: "Reusable Hot & Cold Gel Pack",
    brand: "Flamingo",
    price: "₹220",
    tag: "Injury Care",
    category: "first-aid",
    description: "Flexible cryo/heat gel compress for swelling, bruises, and sprains."
  },
  {
    id: "volini-pain-spray",
    name: "Diclofenac Pain Spray 60g",
    brand: "Volini (Sun Pharma)",
    price: "₹195",
    tag: "Pain Relief",
    category: "first-aid",
    description: "Fast-acting micro-mist topical spray for back, knee, and neck sprains."
  },
  {
    id: "soframycin-cream",
    name: "Soframycin Skin Cream 30g",
    brand: "Sanofi",
    price: "₹58",
    tag: "Wound Care",
    category: "first-aid",
    description: "Framycetin antibacterial ointment for minor cuts, scrapes, and boils."
  },
  {
    id: "cotton-roll-200g",
    name: "Surgical Cotton Roll 200g",
    brand: "Johnson & Johnson",
    price: "₹95",
    tag: "Wound Care",
    category: "first-aid",
    description: "100% pure bleached absorbent cotton wool for wound dressing."
  },
  {
    id: "hydrogen-peroxide-100",
    name: "Hydrogen Peroxide 3% (100ml)",
    brand: "Merck",
    price: "₹42",
    tag: "Disinfectant",
    category: "first-aid",
    description: "Mild effervescent antiseptic cleanser to lift debris from minor wounds."
  },
  {
    id: "hand-sanitizer-500",
    name: "Clinical Hand Sanitizer 500ml",
    brand: "Lifebuoy",
    price: "₹190",
    tag: "Hygiene",
    category: "first-aid",
    description: "70% ethyl alcohol instant antiseptic pump gel killing 99.9% germs."
  },
  {
    id: "knee-cap-support",
    name: "Compression Knee Support",
    brand: "Tynor",
    price: "₹260",
    tag: "Support",
    category: "first-aid",
    description: "Four-way stretch anatomical knit brace for knee stability and relief."
  },
  {
    id: "first-aid-kit-box",
    name: "42-Piece Home First Aid Kit",
    brand: "MedKit Pro",
    price: "₹599",
    tag: "Essential",
    category: "first-aid",
    description: "Complete portable trauma box with bandages, antiseptic, scissors, and gauze."
  }
];


export const notifications: NotificationItem[] = [
  {
    id: "n1",
    icon: "📦",
    title: "Order shipped",
    message: "Your Paracetamol order is on the way from GreenLife Pharmacy.",
    time: "2 min ago"
  },
  {
    id: "n2",
    icon: "🤖",
    title: "AI tip",
    message: "Remember your evening dose of Metformin after dinner.",
    time: "1 hr ago"
  },
  {
    id: "n3",
    icon: "⚠️",
    title: "Drug interaction alert",
    message: "A new antibiotic may conflict with your current allergy medication.",
    time: "Today"
  }
];

export const orders: OrderItem[] = [
  {
    id: "MC-004521",
    status: "Out for delivery",
    eta: "ETA 18 mins",
    items: ["Paracetamol 650mg", "ORS Sachets"],
    pharmacy: "CarePlus Pharmacy"
  },
  {
    id: "MC-004487",
    status: "Delivered",
    eta: "Delivered yesterday",
    items: ["Metformin 500mg", "Atorvastatin 10mg"],
    pharmacy: "Metro Meds"
  }
];

export const symptomChips: SymptomChip[] = [
  { label: "Fever" },
  { label: "Headache" },
  { label: "Cold" },
  { label: "Cough" },
  { label: "Body Pain" },
  { label: "Fatigue" },
  { label: "Nausea" },
  { label: "Dizziness" },
  { label: "Sore Throat" },
  { label: "Runny Nose" },
  { label: "Sneezing" },
  { label: "Chest Pain" },
  { label: "Shortness of Breath" },
  { label: "Vomiting" },
  { label: "Diarrhea" },
  { label: "Abdominal Pain" },
  { label: "Indigestion" },
  { label: "Skin Rash" },
  { label: "Joint Pain" }
];

export const symptomDurations = ["1 day", "2-3 days", "1 week", "2+ weeks"];

export const aiResult = {
  condition: "Viral Fever",
  confidence: "94%",
  matchedSymptoms: ["Fever", "Headache", "Body pain", "Fatigue"],
  warning: "Consult a doctor if fever exceeds 103°F or lasts more than 3 days.",
  dosage: [
    { label: "Dosage", value: "1-2 tablets every 6-8 hours" },
    { label: "Duration", value: "Use for 3-5 days unless your doctor advises otherwise" },
    { label: "Avoid", value: "Alcohol and duplicate paracetamol products" }
  ]
};

export const userProfile = {
  name: "Ravi Kumar",
  email: "ravi@email.com",
  chronicConditions: ["Diabetes Type 2", "Hypertension"],
  currentMedications: ["Metformin 500mg", "Amlodipine 5mg"],
  allergies: ["Penicillin", "Dust"],
  facts: [
    { label: "Age", value: "34" },
    { label: "Weight", value: "72 kg" },
    { label: "Blood", value: "B+" }
  ] satisfies ProfileFact[]
};

export const onboardingSlides = [
  {
    title: "AI-powered medicine access",
    summary: "Search medicines, upload prescriptions, and get safe recommendations in one place."
  },
  {
    title: "Prescription OCR and verification",
    summary: "Supports printed and handwritten prescriptions with fast pharmacist escalation."
  },
  {
    title: "Smart delivery and refill care",
    summary: "Track orders live, manage chronic medications, and receive refill reminders."
  }
];

export const apiModules = [
  "auth",
  "users",
  "health-profile",
  "catalog",
  "prescriptions",
  "drug-safety",
  "cart",
  "orders",
  "pharmacy-network",
  "delivery",
  "payments"
] as const;

export const screenInventory: ScreenDefinition[] = [
  { id: 1, slug: "splash", section: "Onboarding", title: "Splash", summary: "Brand-first entry screen with MediCare AI identity and green hero treatment.", cta: "Open app" },
  { id: 2, slug: "onboarding-1", section: "Onboarding", title: "Onboarding 1", summary: "Introduces AI-powered medicine access and safer ordering.", cta: "Continue" },
  { id: 3, slug: "onboarding-2", section: "Onboarding", title: "Onboarding 2", summary: "Highlights prescription OCR for handwritten and printed documents.", cta: "Continue" },
  { id: 4, slug: "onboarding-3", section: "Onboarding", title: "Onboarding 3", summary: "Explains fast delivery, refill reminders, and patient-first care.", cta: "Get started" },
  { id: 5, slug: "login", section: "Authentication", title: "Login", summary: "Email, password, Google sign-in, and secure access flow.", cta: "Sign in" },
  { id: 6, slug: "sign-up", section: "Authentication", title: "Sign Up", summary: "Create account with name, email, phone, and password.", cta: "Create account" },
  { id: 7, slug: "otp-verify", section: "Authentication", title: "OTP Verify", summary: "Verify mobile number with 6-digit OTP confirmation.", cta: "Verify OTP" },
  { id: 8, slug: "forgot-password", section: "Authentication", title: "Forgot Password", summary: "Reset password via registered email recovery flow.", cta: "Send reset link" },
  { id: 9, slug: "home-dashboard", section: "Home & Dashboard", title: "Home Dashboard", summary: "Hero banner, search, categories, recommendations, and active orders.", cta: "Explore" },
  { id: 10, slug: "notifications", section: "Home & Dashboard", title: "Notifications", summary: "Alerts for orders, AI safety signals, reminders, and offers.", cta: "Review alerts" },
  { id: 11, slug: "search-active", section: "Home & Dashboard", title: "Search Active", summary: "Recent searches, search suggestions, and medicine results.", cta: "Search medicines" },
  { id: 12, slug: "quick-reorder", section: "Home & Dashboard", title: "Quick Reorder", summary: "One-tap reorder flow for chronic medications and repeat purchases.", cta: "Reorder all" },
  { id: 13, slug: "health-profile", section: "Home & Dashboard", title: "Health Profile", summary: "Patient demographics, conditions, medications, and care context.", cta: "Edit profile" },
  { id: 14, slug: "symptom-input", section: "AI Symptom Flow", title: "Symptom Input", summary: "Symptom chips, free-text input, duration selection, and severity scale.", cta: "Analyse symptoms" },
  { id: 15, slug: "ai-analysing", section: "AI Symptom Flow", title: "AI Analysing", summary: "Processing screen showing step-by-step AI analysis progress.", cta: "Analysing..." },
  { id: 16, slug: "ai-results", section: "AI Symptom Flow", title: "AI Results", summary: "Detected condition, confidence, symptoms matched, and warnings.", cta: "View medicines" },
  { id: 17, slug: "ai-recommendations", section: "AI Symptom Flow", title: "AI Recommendations", summary: "AI-generated medicine list with tags and guidance context.", cta: "Add recommended" },
  { id: 18, slug: "dosage-detail", section: "AI Symptom Flow", title: "Dosage Detail", summary: "Dosage rules, duration, food guidance, and side effect notes.", cta: "Add to cart" },
  { id: 19, slug: "browse-medicines", section: "Medicine Catalog", title: "Browse Medicines", summary: "Search-driven catalog home with categories and featured products.", cta: "Browse catalog" },
  { id: 20, slug: "category-view", section: "Medicine Catalog", title: "Category View", summary: "Filtered listing within a medicine category such as antibiotics.", cta: "Filter items" },
  { id: 21, slug: "medicine-detail", section: "Medicine Catalog", title: "Medicine Detail", summary: "Product hero, key facts, reviews, pricing, and quantity control.", cta: "Add to cart" },
  { id: 22, slug: "reviews", section: "Medicine Catalog", title: "Reviews", summary: "Ratings summary and customer review feed for a medicine.", cta: "Read reviews" },
  { id: 23, slug: "compare", section: "Medicine Catalog", title: "Compare", summary: "Side-by-side medicine comparison for brand, form, and price.", cta: "Compare options" },
  { id: 24, slug: "cart", section: "Cart & Checkout", title: "Cart", summary: "Cart review with quantities, subtotals, and checkout trigger.", cta: "Proceed to checkout" },
  { id: 25, slug: "delivery-address", section: "Cart & Checkout", title: "Delivery Address", summary: "Address selection with saved locations and delivery preferences.", cta: "Use address" },
  { id: 26, slug: "add-address", section: "Cart & Checkout", title: "Add Address", summary: "New address form with landmark, instructions, and labels.", cta: "Save address" },
  { id: 27, slug: "payment", section: "Cart & Checkout", title: "Payment", summary: "Razorpay, Stripe, and COD choices with confirmation summary.", cta: "Pay now" },
  { id: 28, slug: "order-confirm", section: "Cart & Checkout", title: "Order Confirm", summary: "Final order summary before successful placement.", cta: "Place order" },
  { id: 29, slug: "order-success", section: "Order Management", title: "Order Success", summary: "Post-purchase success state with receipt and next actions.", cta: "Track order" },
  { id: 30, slug: "live-tracking", section: "Order Management", title: "Live Tracking", summary: "GPS-style tracking, ETA, OTP confirmation, and rider status.", cta: "Track live" },
  { id: 31, slug: "order-history", section: "Order Management", title: "Order History", summary: "Historic list of delivered and active orders.", cta: "View orders" },
  { id: 32, slug: "order-detail", section: "Order Management", title: "Order Detail", summary: "Detailed order contents, pharmacy, payment, and delivery timeline.", cta: "See detail" },
  { id: 33, slug: "return-request", section: "Order Management", title: "Return Request", summary: "Submit damaged, wrong, or incomplete order return issues.", cta: "Request return" },
  { id: 34, slug: "upload-rx", section: "Prescription", title: "Upload Rx", summary: "Upload prescription image or PDF for OCR and pharmacist review.", cta: "Upload prescription" },
  { id: 35, slug: "rx-verified", section: "Prescription", title: "Rx Verified", summary: "Successful OCR verification state with extracted medicine list.", cta: "Continue to medicines" },
  { id: 36, slug: "rx-vault", section: "Prescription", title: "Rx Vault", summary: "Stored prescription archive with search and reuse options.", cta: "Open vault" },
  { id: 37, slug: "user-profile", section: "Settings & Profile", title: "User Profile", summary: "Account overview, health info, and saved settings.", cta: "Manage account" },
  { id: 38, slug: "edit-profile", section: "Settings & Profile", title: "Edit Profile", summary: "Editable personal details, age, address, and medical metadata.", cta: "Save changes" },
  { id: 39, slug: "app-settings", section: "Settings & Profile", title: "App Settings", summary: "Theme, language, notifications, biometrics, and preferences.", cta: "Update settings" },
  { id: 40, slug: "help-support", section: "Settings & Profile", title: "Help & Support", summary: "FAQ, support contact, and escalation options.", cta: "Get help" },
  { id: 41, slug: "about-terms", section: "Settings & Profile", title: "About / Terms", summary: "Company info, privacy, terms, and compliance references.", cta: "Read more" },
  { id: 42, slug: "rate-review", section: "Settings & Profile", title: "Rate & Review", summary: "Collect app feedback, star ratings, and product sentiment.", cta: "Submit review" }
];

export const screenSections = Array.from(new Set(screenInventory.map((screen) => screen.section)));

export function getScreenBySlug(slug: string) {
  return screenInventory.find((screen) => screen.slug === slug);
}

export type SymptomSafetyCheck = {
  type: "allergy" | "interaction" | "duplicate" | "general";
  message: string;
  medicineId?: string;
};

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
  recommendedMedicines: Medicine[];
  analysis: SymptomAnalysisSummary;
};

export type SymptomDiagnosis = {
  detectedSymptoms: string[];
  possibleDiseases: Array<{ name: string; confidence: number; reason: string }>;
  recommendedMedicines: string[];
  homeCare: string[];
  warnings: string[];
  consultDoctor: boolean;
  confidence: number;
};

const symptomNormalization: Array<[RegExp, string]> = [
  [/\b(high )?temperature\b/, "fever"],
  [/\b(pyrexia|feverish)\b/, "fever"],
  [/\b(body ache|body pain|muscle ache|muscle pain|aching)\b/, "body pain"],
  [/\b(headache|head pain|migraine)\b/, "headache"],
  [/\b(runny nose|nasal drip|post nasal|nasal congestion)\b/, "runny nose"],
  [/\b(sore throat|throat pain)\b/, "sore throat"],
  [/\b(cough|coughing)\b/, "cough"],
  [/\b(chills|cold sweat|shivering)\b/, "chills"],
  [/\b(fatigue|tired|exhausted|weakness)\b/, "fatigue"],
  [/\b(nausea|nauseous|queasy)\b/, "nausea"],
  [/\b(vomiting|throwing up)\b/, "vomiting"],
  [/\b(diarrhea|diarrhoea|loose motion|loose stools)\b/, "diarrhea"],
  [/\b(indigestion|acidity|heartburn|reflux)\b/, "indigestion"],
  [/\b(itching|itchy|rash|hives)\b/, "skin rash"],
  [/\b(joint pain|joint ache|arthritis|rheumatism)\b/, "joint pain"],
  [/\b(shortness of breath|breathless|difficulty breathing)\b/, "shortness of breath"],
  [/\b(chest pain|pressure in chest)\b/, "chest pain"],
  [/\b(sneezing|sneeze)\b/, "sneezing"],
  [/\b(cold|common cold|cold-like)\b/, "cold"],
  [/\b(allergy|allergic)\b/, "allergy"],
  [/\b(fever|temperature)\b/, "fever"]
];

type DiseaseDefinition = {
  condition: string;
  name: string;
  patterns: string[];
  commonSymptoms: string[];
  baselineConfidence: number;
  warning: string;
  dosage: { label: string; value: string }[];
  recommendedMedicineIds: string[];
  homeCare: string[];
  matchedSymptoms?: string[];
};

const diseaseKnowledgeBase: DiseaseDefinition[] = [
  {
    condition: "Viral Fever",
    name: "Viral Fever",
    patterns: ["fever", "body pain", "chills", "fatigue", "headache", "temperature", "viral"],
    commonSymptoms: ["fever", "headache", "body pain", "fatigue", "chills"],
    baselineConfidence: 90,
    warning: "Monitor fever closely and consult a doctor if it exceeds 103°F, persists beyond 3 days, or you develop weakness or confusion.",
    dosage: [
      { label: "Dosage", value: "1-2 tablets every 6-8 hours" },
      { label: "Duration", value: "Use for 3-5 days unless symptoms worsen" },
      { label: "Avoid", value: "Alcohol and duplicate paracetamol products" }
    ],
    recommendedMedicineIds: ["paracetamol-650", "vitamin-c-1000", "ors-sachets"],
    homeCare: [
      "Stay hydrated with water or ORS.",
      "Rest in a cool, well-ventilated room.",
      "Use a lukewarm sponge bath if fever is high.",
      "Avoid caffeine and alcohol while you recover."
    ]
  },
  {
    condition: "Common Cold & Cough",
    name: "Common Cold & Cough",
    patterns: ["cold", "cough", "sneezing", "runny nose", "nasal congestion", "sore throat"],
    commonSymptoms: ["cough", "cold", "runny nose", "sore throat", "sneezing"],
    baselineConfidence: 85,
    warning: "If cough persists for more than 2 weeks, or you develop chest pain or difficulty breathing, seek medical review.",
    dosage: [
      { label: "Dosage", value: "1-2 spoons of cough syrup three times daily" },
      { label: "Duration", value: "Use for 5-7 days" },
      { label: "Tips", value: "Stay hydrated and rest well." }
    ],
    recommendedMedicineIds: ["cough-syrup-100ml", "vitamin-c-1000", "cetirizine-10"],
    homeCare: [
      "Sip warm fluids and use steam inhalation for congestion.",
      "Keep your throat moist with warm drinks.",
      "Use a humidifier or breathe steam before bedtime."
    ]
  },
  {
    condition: "Flu-Like Illness",
    name: "Flu-Like Illness",
    patterns: ["flu", "influenza", "body ache", "muscle pain", "chills", "fatigue", "high temperature"],
    commonSymptoms: ["fever", "body pain", "fatigue", "chills", "headache"],
    baselineConfidence: 88,
    warning: "Flu-like illness can worsen quickly. Seek care if you develop chest pain, shortness of breath, or lightheadedness.",
    dosage: [
      { label: "Dosage", value: "1-2 tablets every 6-8 hours" },
      { label: "Duration", value: "Use for 5-7 days" },
      { label: "Advice", value: "Rest and hydrate aggressively." }
    ],
    recommendedMedicineIds: ["paracetamol-650", "ginger-turmeric", "vitamin-c-1000"],
    homeCare: [
      "Get adequate rest and avoid strenuous activity.",
      "Drink warm fluids and electrolyte drinks.",
      "Monitor breathing and oxygenation if possible."
    ]
  },
  {
    condition: "Allergic Rhinitis",
    name: "Allergic Rhinitis",
    patterns: ["allergy", "sneezing", "itchy eyes", "runny nose", "nasal congestion", "dust"],
    commonSymptoms: ["sneezing", "runny nose", "itchy eyes", "nasal congestion"],
    baselineConfidence: 80,
    warning: "Allergic symptoms are usually not dangerous, but consult a doctor if you develop wheezing or facial swelling.",
    dosage: [
      { label: "Dosage", value: "1 tablet once daily" },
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
    condition: "Migraine & Severe Headache",
    name: "Migraine & Severe Headache",
    patterns: ["migraine", "severe headache", "throbbing", "one side", "light sensitivity", "nausea"],
    commonSymptoms: ["headache", "nausea", "light sensitivity"],
    baselineConfidence: 78,
    warning: "If headache is sudden, severe, or accompanied by weakness or vision changes, seek immediate medical attention.",
    dosage: [
      { label: "Dosage", value: "1-2 tablets at first sign of headache" },
      { label: "Duration", value: "Repeat every 4-6 hours if needed, max 3 times daily" },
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
    condition: "Gastroenteritis",
    name: "Gastroenteritis",
    patterns: ["diarrhea", "vomiting", "nausea", "abdominal pain", "stomach cramps", "loose motion"],
    commonSymptoms: ["nausea", "vomiting", "diarrhea", "abdominal pain"],
    baselineConfidence: 83,
    warning: "Persistent vomiting or diarrhea for more than 24 hours requires medical review to prevent dehydration.",
    dosage: [
      { label: "Dosage", value: "Small frequent sips of ORS or electrolyte drink" },
      { label: "Duration", value: "Use until hydration is restored" },
      { label: "Avoid", value: "Avoid spicy and fatty foods until symptoms ease." }
    ],
    recommendedMedicineIds: ["ors-sachets", "vitamin-c-1000"],
    homeCare: [
      "Sip clear fluids steadily.",
      "Eat bland foods like rice and toast when able.",
      "Avoid dairy and greasy meals."
    ]
  },
  {
    condition: "Acid Reflux & Indigestion",
    name: "Acid Reflux & Indigestion",
    patterns: ["acid", "reflux", "heartburn", "indigestion", "stomach pain", "GERD"],
    commonSymptoms: ["indigestion", "heartburn", "stomach pain"],
    baselineConfidence: 75,
    warning: "If you experience chest pain or vomiting blood, seek immediate medical attention.",
    dosage: [
      { label: "Dosage", value: "1 tablet once daily before breakfast" },
      { label: "Duration", value: "Take for 7-14 days as needed" },
      { label: "Avoid", value: "Avoid spicy, fatty, and late-night meals." }
    ],
    recommendedMedicineIds: ["omeprazole-20", "vitamin-c-1000"],
    homeCare: [
      "Eat smaller meals more frequently.",
      "Avoid lying down immediately after eating.",
      "Elevate the head of the bed at night."
    ]
  }
];

const symptomProfiles = [
  {
    condition: "Viral Fever",
    patterns: ["fever", "headache", "body pain", "fatigue", "chills", "temperature"],
    confidence: "94%",
    warning: "Consult a doctor if fever exceeds 103°F, lasts more than 3 days, or if you feel severe weakness.",
    dosage: [
      { label: "Dosage", value: "1-2 tablets every 6-8 hours" },
      { label: "Duration", value: "Use for 3-5 days unless symptoms worsen" },
      { label: "Avoid", value: "Alcohol and duplicate paracetamol products" }
    ],
    recommendedMedicineIds: ["paracetamol-650", "vitamin-c-1000", "ors-sachets"],
    matchedSymptoms: ["Fever", "Headache", "Body pain", "Fatigue"]
  },
  {
    condition: "Common Cold & Cough",
    patterns: ["cold", "cough", "sneez", "runny nose", "nasal", "throat"],
    confidence: "87%",
    warning: "If cough persists for more than 2 weeks or you develop chest pain, consult a doctor.",
    dosage: [
      { label: "Dosage", value: "1-2 spoons of cough syrup three times daily" },
      { label: "Duration", value: "Use for 5-7 days" },
      { label: "Tips", value: "Stay hydrated, avoid dairy, and rest well" }
    ],
    recommendedMedicineIds: ["cough-syrup-100ml", "vitamin-c-1000", "cetirizine-10"],
    matchedSymptoms: ["Cough", "Cold", "Sore Throat"]
  },
  {
    condition: "Seasonal Allergy",
    patterns: ["allergy", "sneez", "itchy", "runny nose", "pollen", "nasal congestion"],
    confidence: "88%",
    warning: "Seasonal allergies are common. Seek a doctor if you develop wheezing, chest tightness, or severe swelling.",
    dosage: [
      { label: "Dosage", value: "1 tablet once daily in the morning" },
      { label: "Duration", value: "Continue for 5 days or until symptoms improve" },
      { label: "Avoid", value: "Allergens and other antihistamines without consulting your doctor" }
    ],
    recommendedMedicineIds: ["levocetirizine-5", "cetirizine-10", "vitamin-c-1000"],
    matchedSymptoms: ["Sneezing", "Runny nose", "Itchy eyes"]
  },
  {
    condition: "Acid Reflux & Indigestion",
    patterns: ["acid", "reflux", "indigestion", "heartburn", "gerd", "stomach"],
    confidence: "82%",
    warning: "If you experience chest pain, difficulty swallowing, or vomiting blood, seek immediate medical attention.",
    dosage: [
      { label: "Dosage", value: "1 tablet once daily before breakfast" },
      { label: "Duration", value: "Take for 7-14 days as needed" },
      { label: "Lifestyle", value: "Avoid spicy, fatty foods, caffeine, and eating late at night" }
    ],
    recommendedMedicineIds: ["omeprazole-20", "vitamin-c-1000"],
    matchedSymptoms: ["Indigestion", "Stomach pain", "Heartburn"]
  },
  {
    condition: "Dehydration Risk",
    patterns: ["dehyd", "vomit", "loose motion", "diarrhea", "nausea", "thirst"],
    confidence: "84%",
    warning: "Increase fluid intake and seek medical help if vomiting or diarrhea persists for more than 24 hours.",
    dosage: [
      { label: "Dosage", value: "Take 1 ORS sachet after each loose motion or vomiting episode" },
      { label: "Duration", value: "Use until hydration is restored, usually 1-2 days" },
      { label: "Avoid", value: "Sugary drinks, caffeine, and fatty foods until you recover" }
    ],
    recommendedMedicineIds: ["ors-sachets", "vitamin-c-1000"],
    matchedSymptoms: ["Vomiting", "Diarrhea", "Nausea"]
  },
  {
    condition: "Suspected Bacterial Infection",
    patterns: ["throat", "sore throat", "yellow phlegm", "swollen tonsils", "antibiotic", "feverish"],
    confidence: "79%",
    warning: "This may need prescription antibiotics. Review your allergies and current medication before starting treatment. Consult doctor urgently.",
    dosage: [
      { label: "Dosage", value: "1 tablet three times a day after food" },
      { label: "Duration", value: "Take for 7 days unless advised otherwise" },
      { label: "Avoid", value: "Skipping doses or stopping early may lead to resistance" }
    ],
    recommendedMedicineIds: ["azithromycin-500", "amoxicillin-500", "vitamin-c-1000"],
    matchedSymptoms: ["Sore throat", "Swollen glands", "Fever"]
  },
  {
    condition: "Flu-Like Illness",
    patterns: ["flu", "influenza", "body ache", "chills", "weakness", "muscle pain"],
    confidence: "85%",
    warning: "Flu can be serious. Monitor for difficulty breathing or chest pain. Seek doctor if symptoms worsen.",
    dosage: [
      { label: "Dosage", value: "1-2 tablets every 6-8 hours" },
      { label: "Duration", value: "Use for 5-7 days" },
      { label: "Rest", value: "Get adequate rest and stay hydrated" }
    ],
    recommendedMedicineIds: ["paracetamol-650", "dolo-650", "ginger-turmeric"],
    matchedSymptoms: ["Body Pain", "Fever", "Fatigue"]
  },
  {
    condition: "Migraine & Severe Headache",
    patterns: ["migraine", "severe headache", "throbbing", "one side", "light sensitive"],
    confidence: "80%",
    warning: "If accompanied by vision changes, weakness, or confusion, seek immediate medical help.",
    dosage: [
      { label: "Dosage", value: "1-2 tablets at first sign of migraine" },
      { label: "Duration", value: "Repeat every 4-6 hours if needed, max 3 times daily" },
      { label: "Prevention", value: "Keep a migraine diary and identify triggers" }
    ],
    recommendedMedicineIds: ["ibuprofen-400", "aspirin-500"],
    matchedSymptoms: ["Severe Headache", "Throbbing pain"]
  },
  {
    condition: "Joint & Muscle Pain",
    patterns: ["joint pain", "muscle pain", "arthritis", "rheumatism", "inflammation"],
    confidence: "78%",
    warning: "If pain is severe, accompanied by swelling, or doesn't improve in a week, consult a doctor.",
    dosage: [
      { label: "Dosage", value: "1 tablet three times daily with food" },
      { label: "Duration", value: "Use for 5-7 days" },
      { label: "Rest", value: "Apply ice for acute pain, heat for chronic stiffness" }
    ],
    recommendedMedicineIds: ["ibuprofen-400", "ginger-turmeric"],
    matchedSymptoms: ["Joint Pain", "Inflammation"]
  },
  {
    condition: "Skin Rash & Irritation",
    patterns: ["rash", "skin", "itching", "allergic", "hives", "eczema"],
    confidence: "76%",
    warning: "If rash spreads rapidly or you develop difficulty breathing, seek immediate medical attention.",
    dosage: [
      { label: "Dosage", value: "1 tablet once daily" },
      { label: "Duration", value: "Use for 5-7 days or until rash clears" },
      { label: "Care", value: "Keep the area clean and dry, avoid irritants" }
    ],
    recommendedMedicineIds: ["levocetirizine-5", "cetirizine-10"],
    matchedSymptoms: ["Skin Rash", "Itching"]
  },
  {
    condition: "Viral Fever",
    patterns: ["fever", "headache", "body pain", "fatigue", "chills", "temperature"],
    confidence: "94%",
    warning: "Consult a doctor if fever exceeds 103°F, lasts more than 3 days, or if you feel severe weakness.",
    dosage: [
      { label: "Dosage", value: "1-2 tablets every 6-8 hours" },
      { label: "Duration", value: "Use for 3-5 days unless symptoms worsen" },
      { label: "Avoid", value: "Alcohol and duplicate paracetamol products" }
    ],
    recommendedMedicineIds: ["paracetamol-650", "ors-sachets", "vitamin-c-1000"],
    matchedSymptoms: ["Fever", "Headache", "Body pain", "Fatigue"]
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
  return medicines.filter((item) => ids.includes(item.id));
}

function findSymptomProfile(text: string, symptoms: string[]) {
  const normalizedText = normalizeText(text);
  const normalizedSymptoms = symptoms.map(normalizeText);
  const scored = diseaseKnowledgeBase.map((item) => {
    const matchedPatterns = item.patterns.filter((pattern) =>
      normalizedText.includes(pattern) || normalizedSymptoms.some((symptom) => symptom.includes(pattern))
    );
    const score = matchedPatterns.length * 2 + item.commonSymptoms.filter((symptom) => normalizedSymptoms.includes(normalizeText(symptom))).length;
    return { item, score, matchedPatterns };
  });

  const bestMatch = scored.sort((a, b) => b.score - a.score)[0];
  return bestMatch && bestMatch.score > 0 ? bestMatch.item : diseaseKnowledgeBase[0];
}

function getPossibleConditions(text: string, symptoms: string[]) {
  const normalizedText = normalizeText(text);
  const scored = diseaseKnowledgeBase.map((item) => {
    const score = item.patterns.reduce((acc, pattern) => {
      if (normalizedText.includes(pattern)) {
        return acc + 2;
      }
      return acc + (symptoms.some((symptom) => normalizeText(symptom).includes(pattern)) ? 1 : 0);
    }, 0);
    return { condition: item.name, score };
  });

  const matches = scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => item.condition);

  return matches.length > 0 ? matches : [diseaseKnowledgeBase[0].name];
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

function extractSymptomsFromText(notes: string, selectedSymptoms: string[]) {
  const text = normalizeText(notes);
  const candidates = new Set<string>(selectedSymptoms.map(formatSymptomName).filter(Boolean));

  symptomProfiles.forEach((profile) => {
    profile.patterns.forEach((pattern) => {
      if (text.includes(pattern)) {
        const matched = profile.matchedSymptoms.map(normalizeText).find((symptom) => symptom.includes(pattern));
        if (matched) {
          candidates.add(matched);
        } else {
          candidates.add(pattern);
        }
      }
    });
  });

  diseaseKnowledgeBase.forEach((condition) => {
    condition.patterns.forEach((pattern) => {
      if (text.includes(pattern)) {
        const formatted = formatSymptomName(pattern);
        candidates.add(formatted);
      }
    });
  });

  return Array.from(candidates).map((symptom) => symptom.charAt(0).toUpperCase() + symptom.slice(1));
}

function buildHomeCareRecommendations(profile: { condition: string; homeCare?: string[] }, duration: string) {
  const recommendations = new Set<string>(profile.homeCare ?? [
    "Stay hydrated with water or ORS.",
    "Rest comfortably and avoid strenuous activity.",
    "Keep your environment cool and well-ventilated.",
    "Use simple home remedies like warm compresses and gentle stretching.",
    "Track symptoms and note any new warning signs."
  ]);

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
      case "Viral Fever":
        return "🚨 HIGH SEVERITY FEVER: Seek medical consultation immediately. High fever can indicate a serious underlying infection or complication.";
      case "Common Cold & Cough":
        return "🚨 SEVERE COUGH/COLD: High severity respiratory symptoms can indicate pneumonia, acute bronchitis, or severe respiratory distress. Consult a doctor urgently.";
      case "Flu-Like Illness":
        return "🚨 SEVERE FLU SYMPTOMS: High risk of complications (e.g., secondary infection). Seek medical advice within 24 hours.";
      case "Allergic Rhinitis":
      case "Seasonal Allergy":
        return "🚨 WARNING: Severe allergy symptoms detected. Monitor closely for signs of anaphylaxis (difficulty breathing, swallowing, or swelling). Seek emergency care if these occur.";
      case "Migraine & Severe Headache":
        return "🚨 ACUTE HEADACHE: Severe throbbing headache. If this is the worst headache of your life, or accompanied by stiff neck, fever, or confusion, seek emergency care immediately.";
      case "Gastroenteritis":
        return "🚨 SEVERE GASTROENTERITIS: High risk of severe dehydration and electrolyte imbalance. Seek intravenous rehydration therapy or clinical evaluation immediately.";
      case "Acid Reflux & Indigestion":
        return "🚨 WARNING: Severe chest burning or pain. Note that severe upper abdominal/chest pain can mimic cardiac events. Seek immediate medical care if chest pain radiates to your arm or jaw.";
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

function shouldConsultDoctor(profile: { condition: string; warning?: string }, severity: number, duration: string) {
  return severity >= 8 || duration === "2+ weeks" || /infection|suspected bacterial|flu-like|migraine|chest pain|difficulty breathing/i.test(profile.condition);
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
  recommendedMedicines: Medicine[],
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
      medicineIds: ["omeprazole-20"],
      userMedPatterns: ["metformin"],
      message: "Omeprazole may affect vitamin B12 absorption. Monitor levels if taking for extended periods."
    },
    {
      medicineIds: ["levocetirizine-5", "cetirizine-10"],
      userMedPatterns: ["alcohol"],
      message: "Avoid alcohol with antihistamines as it may cause drowsiness and impaired judgment."
    },
    {
      medicineIds: ["cough-syrup-100ml"],
      userMedPatterns: ["maois", "antidepressant"],
      message: "Some cough syrups may interact with certain antidepressants. Verify with your doctor."
    }
  ];

  recommendedMedicines.forEach((medicine) => {
    allergyRules.forEach((rule) => {
      if (allergies.includes(rule.allergy) && rule.medicineIds.includes(medicine.id)) {
        checks.push({ type: "allergy", medicineId: medicine.id, message: rule.message });
      }
    });

    interactionRules.forEach((rule) => {
      if (rule.medicineIds.includes(medicine.id) && medications.some((med) => rule.userMedPatterns.some((pattern) => med.includes(pattern)))) {
        checks.push({ type: "interaction", medicineId: medicine.id, message: rule.message });
      }
    });
  });

  if (recommendedMedicines.some((item) => item.id === "paracetamol-650") && medications.some((med) => /paracetamol|dolo|acetaminophen/.test(med))) {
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
  const parsedSeverity = payload.severity ?? classifySeverity(notes, 5);
  const extractedSymptoms = extractSymptomsFromText(notes, selectedSymptoms);
  const searchText = `${extractedSymptoms.join(" ")} ${notes}`.trim();

  const profileMatch = findSymptomProfile(searchText, extractedSymptoms);
  const recommendedMedicines = getMedicinesByIds(profileMatch.recommendedMedicineIds);
  const safetyChecks = buildSafetyChecks(profile, recommendedMedicines, parsedSeverity, parsedDuration);
  const confidenceNumber = calculateConfidence(profileMatch.baselineConfidence, parsedSeverity, parsedDuration);

  const analysis = {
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
      matchedSymptoms: extractedSymptoms.length > 0 ? extractedSymptoms : profileMatch.matchedSymptoms ?? profileMatch.commonSymptoms,
      warning: getDynamicWarning(profileMatch.condition, profileMatch.warning, parsedSeverity, parsedDuration),
      dosage: getDynamicDosage(profileMatch.dosage, parsedSeverity),
      safetyChecks
    },
    recommendedMedicines,
    analysis
  };
}

export type MedicineClinicalDetails = {
  activeIngredient: string;
  dosage: string;
  administration: string;
  uses: string;
  sideEffects: string;
  precautions: string;
};

const CLINICAL_DETAILS_BY_ID: Record<string, MedicineClinicalDetails> = {
  "paracetamol-650": {
    activeIngredient: "Paracetamol (Acetaminophen) 650mg",
    dosage: "1 tablet every 6–8 hours as needed (max 4 tablets / 2,600mg in 24 hours).",
    administration: "Swallow whole with water; can be taken with or after food.",
    uses: "Reduces fever and relieves mild-to-moderate headache, body ache, and toothache.",
    sideEffects: "Generally well tolerated; rare skin rash or mild nausea.",
    precautions: "Avoid combining with other paracetamol medicines (e.g. Dolo 650) or alcohol; use caution in liver disease."
  },
  "dolo-650": {
    activeIngredient: "Paracetamol IP 650mg",
    dosage: "1 tablet every 6–8 hours for fever or pain (do not exceed 4 tablets in 24 hours).",
    administration: "Take orally with a glass of water, preferably after light meals.",
    uses: "Fast relief from high fever, viral body ache, migraine, and post-vaccination fever.",
    sideEffects: "Rare nausea, gastric discomfort, or allergic skin reaction.",
    precautions: "Do not double-dose with other paracetamol/acetaminophen products; consult doctor if fever lasts > 3 days."
  },
  "ibuprofen-400": {
    activeIngredient: "Ibuprofen 400mg (NSAID)",
    dosage: "1 tablet every 8 hours as needed (max 1,200mg/day without medical supervision).",
    administration: "Always take immediately after food or milk to protect the stomach lining.",
    uses: "Relieves inflammatory pain, joint/muscle aches, dental pain, headache, and menstrual cramps.",
    sideEffects: "Heartburn, nausea, stomach irritation, or mild dizziness.",
    precautions: "Avoid in stomach ulcers, kidney disease, aspirin-sensitive asthma, or third trimester pregnancy."
  },
  "diclofenac-50": {
    activeIngredient: "Diclofenac Sodium 50mg (NSAID)",
    dosage: "1 tablet twice or three times daily after meals as directed.",
    administration: "Swallow whole with water right after food; do not crush or chew.",
    uses: "Treats acute joint pain, arthritis inflammation, sprains, and post-operative pain.",
    sideEffects: "Acidity, epigastric pain, nausea, or fluid retention.",
    precautions: "Avoid if you have gastric ulcers, severe cardiac/renal disease, or NSAID allergies."
  },
  "aspirin-500": {
    activeIngredient: "Acetylsalicylic Acid (Aspirin) 500mg",
    dosage: "1 tablet every 6 hours after food for pain/fever (follow doctor dose for cardiac use).",
    administration: "Take after food with plenty of water; avoid on an empty stomach.",
    uses: "Relieves headache, fever, and inflammation; antiplatelet support under medical guidance.",
    sideEffects: "Gastric irritation, heartburn, or increased bleeding tendency.",
    precautions: "Do not give to children/teens with viral fever; avoid with blood thinners (warfarin), dengue suspicion, or ulcers."
  },
  "cetirizine-10": {
    activeIngredient: "Cetirizine Hydrochloride 10mg",
    dosage: "1 tablet once daily (10mg/day).",
    administration: "Take with water in the evening or at bedtime, with or without food.",
    uses: "Relieves sneezing, runny nose, watery eyes, hives, and allergic skin itching.",
    sideEffects: "Mild drowsiness, dry mouth, or slight fatigue.",
    precautions: "Avoid driving or alcohol if it causes drowsiness; adjust dose in severe kidney impairment."
  },
  "levocetirizine-5": {
    activeIngredient: "Levocetirizine Dihydrochloride 5mg",
    dosage: "1 tablet once daily in the evening.",
    administration: "Swallow whole with water, with or without meals.",
    uses: "2nd-generation non-sedating relief for seasonal allergic rhinitis, dust allergy, and urticaria.",
    sideEffects: "Minimal drowsiness, dry mouth, or mild headache.",
    precautions: "Avoid alcohol; consult a doctor in severe renal impairment or pregnancy."
  },
  "montelukast-10": {
    activeIngredient: "Montelukast Sodium 10mg",
    dosage: "1 tablet once daily in the evening.",
    administration: "Take at the same time each evening, with or without food.",
    uses: "Prevents asthma wheezing, exercise-induced bronchospasm, and persistent allergic rhinitis.",
    sideEffects: "Mild headache, abdominal discomfort, or vivid dreams.",
    precautions: "Not for acute asthma attacks (keep rescue inhaler handy); report mood/sleep changes to a doctor."
  },
  "fexofenadine-120": {
    activeIngredient: "Fexofenadine Hydrochloride 120mg",
    dosage: "1 tablet once daily.",
    administration: "Take with plain water before a meal; avoid fruit juices (orange/apple/grapefruit) as they lower absorption.",
    uses: "Non-drowsy daytime relief for sneezing, nasal congestion, itchy eyes, and skin allergies.",
    sideEffects: "Occasional mild headache or dry throat.",
    precautions: "Leave a 2-hour gap from aluminum/magnesium antacids."
  },
  "amoxicillin-500": {
    activeIngredient: "Amoxicillin Trihydrate 500mg (Penicillin Antibiotic)",
    dosage: "1 capsule every 8 hours for 5–7 days, or as prescribed (Rx).",
    administration: "Swallow whole with water at evenly spaced intervals; may be taken with food.",
    uses: "Treats bacterial throat, ear, sinus, chest, dental, and urinary infections.",
    sideEffects: "Nausea, loose stools, or mild abdominal discomfort.",
    precautions: "Prescription required. Strictly avoid if allergic to penicillin/beta-lactams; complete the full prescribed course."
  },
  "azithromycin-500": {
    activeIngredient: "Azithromycin Dihydrate 500mg (Macrolide Antibiotic)",
    dosage: "1 tablet once daily for 3–5 days, strictly as prescribed (Rx).",
    administration: "Take at the same time each day with water, with or without food.",
    uses: "Treats bacterial pharyngitis, tonsillitis, bronchitis, sinusitis, and typhoid fever.",
    sideEffects: "Stomach cramps, nausea, or diarrhea.",
    precautions: "Prescription required. Inform your doctor of heart rhythm history (QT prolongation) or liver disease."
  },
  "cefixime-200": {
    activeIngredient: "Cefixime 200mg (3rd-Gen Cephalosporin)",
    dosage: "1 tablet every 12 hours for 5–7 days as prescribed (Rx).",
    administration: "Take with or right after meals to reduce gastric upset.",
    uses: "Treats respiratory tract infections, ear infections, UTIs, and typhoid fever.",
    sideEffects: "Mild diarrhea, gas, or indigestion.",
    precautions: "Prescription required. Use caution if allergic to cephalosporins or penicillins; finish the full course."
  },
  "ciprofloxacin-500": {
    activeIngredient: "Ciprofloxacin 500mg (Fluoroquinolone)",
    dosage: "1 tablet every 12 hours as prescribed (Rx).",
    administration: "Take with plenty of water; avoid dairy, calcium, iron, or antacids within 2 hours of dosing.",
    uses: "Treats urinary tract infections, bacterial gastroenteritis, and typhoid.",
    sideEffects: "Nausea, dizziness, mild sun sensitivity.",
    precautions: "Prescription required. Stop and consult a doctor if tendon pain occurs; avoid during pregnancy unless directed."
  },
  "pantoprazole-40": {
    activeIngredient: "Pantoprazole Sodium 40mg (Proton Pump Inhibitor)",
    dosage: "1 tablet once daily (or twice daily if advised for severe GERD).",
    administration: "Swallow whole 30–45 minutes before breakfast on an empty stomach; do not crush.",
    uses: "Reduces stomach acid for GERD, heartburn, acid reflux, and gastric/peptic ulcers.",
    sideEffects: "Mild headache, bloating, or loose stools.",
    precautions: "Long-term use (> 3 months) may lower magnesium or Vitamin B12 levels; monitor with your physician."
  },
  "omeprazole-20": {
    activeIngredient: "Omeprazole 20mg (Proton Pump Inhibitor)",
    dosage: "1 capsule once daily for 7–14 days or as directed.",
    administration: "Take 30 minutes before the first meal of the day with water.",
    uses: "Relieves frequent heartburn, acidity, acid regurgitation, and gastritis.",
    sideEffects: "Mild headache, flatulence, or mild nausea.",
    precautions: "Avoid taking together with clopidogrel without doctor approval; seek care for unexplained weight loss or trouble swallowing."
  },
  "ondansetron-4": {
    activeIngredient: "Ondansetron 4mg (5-HT3 Antagonist)",
    dosage: "1 tablet every 8 hours as needed for nausea/vomiting.",
    administration: "Take 30 minutes before meals or at onset of nausea with water.",
    uses: "Stops acute nausea and vomiting from gastroenteritis, food poisoning, or medication side effects.",
    sideEffects: "Constipation, mild headache, or flushing.",
    precautions: "Use caution in severe liver impairment or congenital QT prolongation."
  },
  "domperidone-10": {
    activeIngredient: "Domperidone 10mg (Prokinetic)",
    dosage: "1 tablet up to 3 times daily before meals (max 30mg/day).",
    administration: "Take 15–30 minutes before meals for best absorption.",
    uses: "Relieves nausea, bloating, upper abdominal fullness, and sluggish gastric emptying.",
    sideEffects: "Dry mouth or mild abdominal cramps.",
    precautions: "Use shortest effective duration; avoid in cardiac arrhythmia or severe liver disease."
  },
  "loperamide-2": {
    activeIngredient: "Loperamide Hydrochloride 2mg",
    dosage: "2 capsules initially, then 1 capsule after each loose stool (max 8 capsules / 16mg in 24 hours).",
    administration: "Swallow with water and pair with ORS hydration.",
    uses: "Slows hyperactive bowel movement to control acute non-infectious diarrhea.",
    sideEffects: "Constipation, mild dizziness, or abdominal bloating.",
    precautions: "Do NOT use if diarrhea is accompanied by high fever or blood in stool; seek medical care if lasting > 48 hours."
  },
  "metformin-500": {
    activeIngredient: "Metformin Hydrochloride 500mg",
    dosage: "1 tablet once or twice daily as prescribed by your physician.",
    administration: "Take with or immediately after meals to minimize stomach upset.",
    uses: "First-line oral medication to lower blood glucose in Type 2 Diabetes.",
    sideEffects: "Mild metallic taste, nausea, or loose stools when starting therapy.",
    precautions: "Monitor kidney function and Vitamin B12 periodically; avoid excessive alcohol; hold temporarily before contrast scans if advised."
  },
  "glimepiride-2": {
    activeIngredient: "Glimepiride 2mg (Sulfonylurea)",
    dosage: "1 tablet once daily as prescribed.",
    administration: "Take immediately before or with breakfast (the first main meal of the day).",
    uses: "Stimulates insulin release to control blood sugar in Type 2 Diabetes.",
    sideEffects: "Low blood sugar (hypoglycemia) if meals are skipped, mild dizziness, or weight gain.",
    precautions: "Do not skip meals after taking; recognize hypoglycemia signs (sweating, shakiness) and carry fast-acting sugar."
  },
  "amlodipine-5": {
    activeIngredient: "Amlodipine Besylate 5mg (Calcium Channel Blocker)",
    dosage: "1 tablet once daily (5mg; max 10mg/day per doctor).",
    administration: "Take at the same time every day, with or without food.",
    uses: "Lowers high blood pressure (hypertension) and prevents chest angina.",
    sideEffects: "Mild ankle swelling, flushing, or slight tiredness.",
    precautions: "Do not stop abruptly without medical advice; rise slowly from sitting to avoid dizziness."
  },
  "telmisartan-40": {
    activeIngredient: "Telmisartan 40mg (ARB)",
    dosage: "1 tablet once daily at the same time.",
    administration: "Swallow with water, with or without meals.",
    uses: "24-hour blood pressure control and cardiovascular risk reduction.",
    sideEffects: "Mild dizziness or back pain.",
    precautions: "Contraindicated in pregnancy; monitor serum potassium and kidney function periodically."
  },
  "losartan-50": {
    activeIngredient: "Losartan Potassium 50mg (ARB)",
    dosage: "1 tablet once daily (or divided twice daily as directed).",
    administration: "Take daily with water, with or without food.",
    uses: "Treats hypertension and protects diabetic kidneys.",
    sideEffects: "Occasional dizziness, fatigue, or nasal congestion.",
    precautions: "Avoid during pregnancy; avoid potassium supplements or salt substitutes unless approved by your doctor."
  },
  "atorvastatin-10": {
    activeIngredient: "Atorvastatin 10mg (Statin)",
    dosage: "1 tablet once daily.",
    administration: "Take at any consistent time of day (commonly evening), with or without food.",
    uses: "Lowers LDL ('bad') cholesterol and triglycerides to protect heart and arteries.",
    sideEffects: "Mild muscle ache, joint discomfort, or mild indigestion.",
    precautions: "Avoid grapefruit juice in large amounts; report unexplained muscle pain or dark urine; avoid in pregnancy."
  },
  "rosuvastatin-10": {
    activeIngredient: "Rosuvastatin Calcium 10mg (Statin)",
    dosage: "1 tablet once daily.",
    administration: "Take with water at the same time every day, with or without food.",
    uses: "High-potency lipid lowering for elevated cholesterol and cardiovascular prevention.",
    sideEffects: "Mild headache, muscle soreness, or nausea.",
    precautions: "Avoid aluminum/magnesium antacids within 2 hours; monitor liver enzymes if advised; avoid in pregnancy."
  },
  "levothyroxine-50": {
    activeIngredient: "Levothyroxine Sodium 50mcg",
    dosage: "1 tablet once daily as prescribed based on TSH levels.",
    administration: "Take strictly on an empty stomach with plain water 30–60 minutes before breakfast.",
    uses: "Replaces deficient thyroid hormone in hypothyroidism to restore energy and metabolism.",
    sideEffects: "Palpitations, restlessness, or heat intolerance only if dose is too high.",
    precautions: "Keep a 4-hour gap from calcium, iron supplements, or antacids for full absorption."
  },
  "vitamin-c-1000": {
    activeIngredient: "Ascorbic Acid 1000mg + Zinc",
    dosage: "1 tablet once daily.",
    administration: "Dissolve effervescent tablet in a glass of water (or swallow with water after a meal).",
    uses: "Supports immune defense, antioxidant protection, tissue healing, and iron absorption.",
    sideEffects: "Mild stomach acidity or loose stools at very high doses.",
    precautions: "Do not exceed recommended daily dose if prone to oxalate kidney stones."
  },
  "vitamin-d3-60k": {
    activeIngredient: "Cholecalciferol (Vitamin D3) 60,000 IU",
    dosage: "1 softgel capsule ONCE WEEKLY for 6–8 weeks, then monthly maintenance as advised.",
    administration: "Take immediately after your largest meal containing healthy fats for best absorption.",
    uses: "Corrects Vitamin D deficiency, strengthens bones/teeth, and supports muscle & immune health.",
    sideEffects: "Rare constipation or nausea if over-supplemented.",
    precautions: "Do not take daily—this is a high-dose weekly capsule; avoid in hypercalcemia."
  },
  "zinc-bcomplex": {
    activeIngredient: "Vitamin B-Complex + Vitamin C + Zinc Sulphate",
    dosage: "1 capsule once daily.",
    administration: "Take after breakfast or lunch with water.",
    uses: "Boosts energy metabolism, relieves fatigue, and accelerates mouth ulcer & tissue healing.",
    sideEffects: "Harmless bright yellow urine (from Vitamin B2/riboflavin); mild nausea if taken on an empty stomach.",
    precautions: "Avoid taking simultaneously with high-dose antibiotics (separate by 2 hours)."
  },
  "calcium-d3": {
    activeIngredient: "Elemental Calcium 500mg + Vitamin D3 250 IU",
    dosage: "1 tablet once or twice daily.",
    administration: "Take immediately after meals with water for optimal absorption.",
    uses: "Supports bone mineral density, osteoporosis prevention, and pregnancy/senior bone health.",
    sideEffects: "Mild constipation or bloating.",
    precautions: "Separate by at least 2–4 hours from thyroid medication (levothyroxine) or iron tablets."
  },
  "ferrous-folic": {
    activeIngredient: "Ferrous Fumarate (Iron) + Folic Acid + Vitamin B12",
    dosage: "1 capsule once daily (or twice daily in moderate anemia per doctor).",
    administration: "Best absorbed on an empty stomach or with Vitamin C/citrus; take after food if stomach upset occurs.",
    uses: "Treats iron-deficiency anemia, fatigue, and low hemoglobin.",
    sideEffects: "Harmless dark/black stools, mild constipation, or metallic taste.",
    precautions: "Avoid tea, coffee, milk, or calcium within 2 hours of dosing; keep out of reach of children."
  }
};

export function getMedicineClinicalDetails(medicine: {
  id: string;
  name: string;
  category: string;
  tag: string;
  description: string;
}): MedicineClinicalDetails {
  const exact = CLINICAL_DETAILS_BY_ID[medicine.id];
  if (exact) {
    return exact;
  }

  switch (medicine.category) {
    case "injections":
      return {
        activeIngredient: `${medicine.name} (Parenteral Formulation)`,
        dosage: "Dose and route (IV/IM/SC) determined strictly by a licensed physician.",
        administration: "To be administered only by a trained nurse or medical practitioner under sterile conditions.",
        uses: medicine.description,
        sideEffects: "Mild injection-site tenderness, redness, or transient dizziness.",
        precautions: "Check expiration and vial clarity prior to administration; disclose drug allergies before injection."
      };
    case "devices":
      return {
        activeIngredient: `Medical Device — ${medicine.name}`,
        dosage: "Use per clinical measurement schedule or symptomatic need.",
        administration: "Follow manufacturer calibration and surface cleaning instructions before each reading.",
        uses: medicine.description,
        sideEffects: "Non-invasive medical device; no systemic side effects.",
        precautions: "Do not immerse electronic parts in water; verify abnormal readings with a clinician."
      };
    case "ayurveda":
      return {
        activeIngredient: `Standardized Herbal Extract — ${medicine.name}`,
        dosage: "Follow label serving size (typically 1–2 doses daily).",
        administration: "Take with lukewarm water or as directed on the product label.",
        uses: medicine.description,
        sideEffects: "Generally gentle; discontinue if any gastrointestinal sensitivity occurs.",
        precautions: "Consult your doctor before combining herbal supplements with diabetes, BP, or thyroid prescriptions."
      };
    case "baby":
      return {
        activeIngredient: `Pediatric Care — ${medicine.name}`,
        dosage: "Use age- and weight-appropriate pediatric dosing or label directions.",
        administration: "Measure liquid doses carefully with the supplied calibrated dropper/syringe.",
        uses: medicine.description,
        sideEffects: "Gentle pediatric formulation; monitor for any skin sensitivity or loose stools.",
        precautions: "Consult a pediatrician before use in infants under 3 months or if fever persists > 24 hours."
      };
    case "first-aid":
      return {
        activeIngredient: `Topical / First-Aid Care — ${medicine.name}`,
        dosage: "Apply to affected clean area 1–3 times daily as needed.",
        administration: "Clean the wound or skin area gently before application; for external use only.",
        uses: medicine.description,
        sideEffects: "Temporary mild stinging or local skin redness.",
        precautions: "Avoid contact with eyes, mouth, and deep puncture wounds; seek medical care for severe injuries."
      };
    default:
      return {
        activeIngredient: medicine.name,
        dosage: "1 tablet/capsule as directed on the pack or by a physician.",
        administration: "Swallow whole with water; follow food timing guidance on label.",
        uses: medicine.description,
        sideEffects: "Mild gastrointestinal upset or drowsiness in sensitive individuals.",
        precautions: "Check known allergies and consult a pharmacist before combining with existing medicines."
      };
  }
}

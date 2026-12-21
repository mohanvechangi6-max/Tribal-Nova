// Offline Knowledge Library content pack.
// Schemes, education and government-service articles are generated from the same data the
// rest of the app shows, so the offline copy stays in step with those pages. The other
// categories are written here. Bump KNOWLEDGE_VERSION (in knowledgeVersion.js) whenever the content changes so
// devices replace their saved copy.

import {
  CAREER_STAGES,
  EXAMS,
  HIGHER_COURSES,
  LEARNING_PLATFORMS,
  SCHOLARSHIPS,
  SCHOOL_CLASSES,
  SKILL_TRACKS,
  TRIBAL_ITEMS,
} from "./educationHub";
import { GOVERNMENT_SCHEMES } from "./governmentSchemes";
import {
  CERTIFICATES,
  GRIEVANCE_CATEGORIES,
  IDENTITY_SERVICES,
  LAND_NOTE,
  LAND_SERVICES,
  OFFICIAL_PORTALS,
  PORTALS,
  RATION_DOCUMENTS,
  RATION_PROCESS,
  RATION_SERVICES,
} from "./governmentServices";

// The version lives in its own small file so other pages can check it without loading the library.
export { KNOWLEDGE_VERSION } from "./knowledgeVersion";

// The six shelves of the library. Each topic is a "smart category": articles list the
// topic keys they belong to (see ARTICLE_TOPICS below).
export const LIBRARY_CATEGORIES = [
  {
    key: "agriculture", title: "Agriculture Knowledge", telugu: "వ్యవసాయ జ్ఞానం",
    summary: "సాగు పద్ధతులు, విత్తనాలు, ఎరువులు, తెగుళ్ల నివారణ, ప్రకృతి వ్యవసాయం.",
    photo: "/images/services/agriculture.webp",
    topics: [
      { key: "cultivation", title: "Crop cultivation methods", telugu: "పంటల సాగు పద్ధతులు" },
      { key: "seeds", title: "Seed information", telugu: "విత్తనాల సమాచారం" },
      { key: "fertilizer", title: "Fertilizer use", telugu: "ఎరువుల వినియోగం" },
      { key: "pests", title: "Pest & disease control", telugu: "తెగుళ్లు నివారణ" },
      { key: "natural", title: "Natural farming", telugu: "ప్రకృతి వ్యవసాయం" },
    ],
  },
  {
    key: "education", title: "Education Library", telugu: "విద్యా గ్రంథాలయం",
    summary: "పాఠశాల పాఠాలు, పోటీ పరీక్షలు, డిజిటల్ అభ్యాసం, తెలుగు వనరులు, కెరీర్ మార్గదర్శనం.",
    photo: "/images/services/education.webp",
    topics: [
      { key: "school", title: "School study materials", telugu: "పాఠశాల అధ్యయన సామగ్రి" },
      { key: "exams", title: "Competitive exam preparation", telugu: "పోటీ పరీక్షల సన్నద్ధత" },
      { key: "digitalLearning", title: "Digital learning", telugu: "డిజిటల్ అభ్యాసం" },
      { key: "telugu", title: "Telugu learning resources", telugu: "తెలుగు అభ్యాస వనరులు" },
      { key: "career", title: "Career guidance", telugu: "కెరీర్ మార్గదర్శనం" },
    ],
  },
  {
    key: "health", title: "Health Knowledge", telugu: "ఆరోగ్య జ్ఞానం",
    summary: "ఆరోగ్య అవగాహన, పోషణ, తల్లీ బిడ్డ సంరక్షణ, ప్రథమ చికిత్స, ప్రభుత్వ ఆసుపత్రులు.",
    photo: "/images/services/health.webp",
    topics: [
      { key: "awareness", title: "Basic health awareness", telugu: "ప్రాథమిక ఆరోగ్య అవగాహన" },
      { key: "nutrition", title: "Nutrition information", telugu: "పోషకాహార సమాచారం" },
      { key: "maternal", title: "Maternal and child care", telugu: "తల్లీ బిడ్డ సంరక్షణ" },
      { key: "firstAid", title: "First aid guidance", telugu: "ప్రథమ చికిత్స" },
      { key: "hospital", title: "Government hospital information", telugu: "ప్రభుత్వ ఆసుపత్రుల సమాచారం" },
    ],
  },
  {
    key: "government", title: "Government Knowledge", telugu: "ప్రభుత్వ సమాచారం",
    summary: "ప్రభుత్వ పథకాలు, అవసరమైన పత్రాలు, దరఖాస్తు విధానం, ధృవీకరణ పత్రాలు, సంక్షేమ సేవలు.",
    photo: "/images/services/schemes.webp",
    topics: [
      { key: "schemes", title: "Government schemes", telugu: "ప్రభుత్వ పథకాలు" },
      { key: "documents", title: "Required documents", telugu: "అవసరమైన పత్రాలు" },
      { key: "procedures", title: "Application procedures", telugu: "దరఖాస్తు విధానాలు" },
      { key: "certificates", title: "Certificates information", telugu: "ధృవీకరణ పత్రాల సమాచారం" },
      { key: "welfare", title: "Public welfare services", telugu: "ప్రజా సంక్షేమ సేవలు" },
    ],
  },
  {
    key: "culture", title: "Tribal Culture & Heritage", telugu: "గిరిజన సంస్కృతి & వారసత్వం",
    summary: "గిరిజన సంప్రదాయాలు, స్థానిక చరిత్ర, గిరిజన భాషలు, సంప్రదాయ కళలు, అటవీ జ్ఞానం.",
    photo: "/images/araku-valley-hills.jpg",
    topics: [
      { key: "traditions", title: "Tribal traditions", telugu: "గిరిజన సంప్రదాయాలు" },
      { key: "history", title: "Local history", telugu: "స్థానిక చరిత్ర" },
      { key: "languages", title: "Tribal languages", telugu: "గిరిజన భాషలు" },
      { key: "arts", title: "Traditional arts", telugu: "సంప్రదాయ కళలు" },
      { key: "forest", title: "Forest knowledge", telugu: "అటవీ జ్ఞానం" },
    ],
  },
  {
    key: "digital", title: "Digital Knowledge", telugu: "డిజిటల్ జ్ఞానం",
    summary: "స్మార్ట్‌ఫోన్ వాడకం, ఇంటర్నెట్ బేసిక్స్, ఆన్‌లైన్ భద్రత, డిజిటల్ చెల్లింపులు, సైబర్ నేరాలు.",
    photo: "/images/gov-services/portals.webp",
    topics: [
      { key: "smartphone", title: "Smartphone usage", telugu: "స్మార్ట్‌ఫోన్ వాడకం" },
      { key: "internet", title: "Internet basics", telugu: "ఇంటర్నెట్ బేసిక్స్" },
      { key: "safety", title: "Online safety", telugu: "ఆన్‌లైన్ భద్రత" },
      { key: "payments", title: "Digital payments", telugu: "డిజిటల్ చెల్లింపులు" },
      { key: "cyber", title: "Cybercrime awareness", telugu: "సైబర్ నేరాల అవగాహన" },
    ],
  },
];

// Words that mean the same thing in Telugu / English / common spellings, used by search.
export const SYNONYMS = [
  ["pension", "పెన్షన్", "పింఛన్", "పింఛను", "bharosa", "భరోసా"],
  ["farmer", "farmers", "రైతు", "రైతులు", "kisan", "కిసాన్"],
  ["crop", "crops", "పంట", "పంటలు", "సాగు"],
  ["house", "housing", "ఇల్లు", "ఇళ్లు", "గృహ", "awas", "awaas", "ఆవాస్"],
  ["scholarship", "scholarships", "స్కాలర్‌షిప్", "స్కాలర్‌షిప్స్", "ఉపకార"],
  ["aadhaar", "aadhar", "ఆధార్"],
  ["ration", "రేషన్", "rice", "రైస్"],
  ["health", "ఆరోగ్యం", "ఆరోగ్య"],
  ["hospital", "ఆసుపత్రి", "phc", "దవాఖాన"],
  ["caste", "కుల", "కులం"],
  ["income", "ఆదాయ", "ఆదాయం"],
  ["certificate", "సర్టిఫికెట్", "ధృవీకరణ", "పత్రం"],
  ["land", "భూమి", "భూ", "adangal", "అడంగల్", "pahani", "పహాణీ"],
  ["job", "jobs", "ఉద్యోగం", "ఉద్యోగాలు", "ఉద్యోగ", "employment", "ఉపాధి"],
  ["pregnant", "pregnancy", "గర్భిణీ", "గర్భిణి", "గర్భం"],
  ["child", "children", "baby", "బిడ్డ", "పిల్లలు", "శిశు"],
  ["fever", "జ్వరం"],
  ["snake", "పాము"],
  ["seed", "seeds", "విత్తనాలు", "విత్తనం"],
  ["fertilizer", "fertilizers", "ఎరువులు", "ఎరువు"],
  ["pest", "pests", "పురుగు", "పురుగులు", "తెగులు", "తెగుళ్లు"],
  ["soil", "నేల", "మట్టి"],
  ["water", "నీరు", "నీటి", "సాగునీరు"],
  ["resume", "cv", "రెజ్యూమ్"],
  ["computer", "కంప్యూటర్"],
  ["women", "woman", "మహిళ", "మహిళలు", "మహిళా"],
  ["student", "students", "విద్యార్థి", "విద్యార్థులు"],
  ["exam", "exams", "పరీక్ష", "పరీక్షలు"],
  ["tribal", "గిరిజన", "గిరిజనులు", "adivasi", "ఆదివాసీ"],
  ["coffee", "కాఫీ"],
  ["tourist", "tourism", "పర్యాటక", "పర్యాటకం"],
  ["mandal", "mandals", "మండలం", "మండలాలు"],
  ["vaccine", "vaccination", "టీకా", "టీకాలు"],
  ["nutrition", "పోషణ", "పోషకాహారం"],
  ["first aid", "ప్రథమ చికిత్స"],
  ["insurance", "బీమా"],
  ["loan", "రుణం", "అప్పు"],
  ["natural farming", "ప్రకృతి వ్యవసాయం", "apcnf", "zero budget", "jeevamrutham", "జీవామృతం", "organic", "సేంద్రియ"],
  ["phone", "smartphone", "mobile", "ఫోన్", "మొబైల్", "స్మార్ట్‌ఫోన్"],
  ["internet", "ఇంటర్నెట్", "online", "ఆన్‌లైన్", "data", "wifi", "wi-fi"],
  ["upi", "phonepe", "gpay", "google pay", "paytm", "bhim", "digital payment", "డిజిటల్ చెల్లింపు", "payment", "చెల్లింపు"],
  ["fraud", "scam", "మోసం", "మోసాలు", "cyber", "సైబర్", "cybercrime", "1930"],
  ["password", "పాస్‌వర్డ్", "otp", "pin", "పిన్"],
  ["forest", "అడవి", "అటవీ", "fra", "patta", "పట్టా"],
  ["language", "languages", "భాష", "భాషలు"],
  ["art", "arts", "craft", "కళ", "కళలు", "హస్తకళలు"],
  ["telugu", "తెలుగు"],
  ["career", "కెరీర్", "job guidance", "ఉద్యోగ మార్గదర్శనం"],
  ["documents", "document", "పత్రాలు", "డాక్యుమెంట్స్"],
  ["tb", "tuberculosis", "క్షయ", "టీబీ"],
  ["sickle cell", "సికిల్ సెల్"],
];

const article = (fields) => ({ sections: [], keywords: [], ...fields });
const sec = (heading, points) => ({ heading, points: points.filter(Boolean) });

/* ---------------- Generated: schemes ---------------- */

const schemeArticles = GOVERNMENT_SCHEMES.map((scheme) => article({
  id: `scheme-${scheme.id}`,
  category: "government",
  title: scheme.name,
  summary: scheme.description,
  sections: [
    sec("ముఖ్య ప్రయోజనాలు", [...scheme.benefits, ...(scheme.pensionTable || []).map((row) => `${row.category}: ${row.amount}`)]),
    sec("అర్హతలు", scheme.eligibility),
    sec("అవసరమైన పత్రాలు", scheme.documents),
    sec("దరఖాస్తు విధానం", scheme.howToApply),
    sec("ప్రస్తుత స్థితి", [scheme.status, scheme.note]),
  ],
  keywords: [...scheme.tags, scheme.scope === "central" ? "కేంద్ర" : "రాష్ట్ర", scheme.id.replace(/-/g, " ")],
  link: scheme.website,
  to: `/schemes#scheme-${scheme.id}`,
}));

/* ---------------- Generated: education ---------------- */

const educationArticles = [
  article({
    id: "edu-school", category: "education", title: "School Education (1st – 10th)",
    summary: "1వ తరగతి నుంచి 10వ తరగతి వరకు తరగతుల వారీ పాఠ్యాంశాలు, ఉచిత అభ్యాస వనరులు.",
    sections: [
      sec("తరగతుల వారీగా", SCHOOL_CLASSES.map((row) => `${row.classes} తరగతులు: ${row.content}`)),
      sec("ఉచిత వనరులు", ["DIKSHA – AP పాఠ్యపుస్తకాల ఆధారంగా పాఠాలు, వీడియోలు", "ePathshala – NCERT e-Books", "BSE AP – SSC మోడల్ పేపర్లు, ఫలితాలు"]),
      sec("ఇంటర్నెట్ లేనప్పుడు", ["పాఠాలు, నోట్స్ PDF లను ముందే డౌన్‌లోడ్ చేసి ఈ గ్రంథాలయంలోని 'నా ఫైళ్లు' లో సేవ్ చేసుకోండి.", "రోజూ ఒక అధ్యాయం చదివి, ప్రశ్నలు నోట్‌బుక్‌లో రాసుకోండి."]),
    ],
    keywords: ["school", "పాఠశాల", "class", "తరగతి", "ssc", "10th", "notes", "నోట్స్"],
    to: "/education?tab=school",
  }),
  ...HIGHER_COURSES.map((course) => article({
    id: `edu-course-${course.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    category: "education",
    title: course.name,
    summary: [course.streams, course.duration].filter(Boolean).join(" · "),
    sections: [
      sec("అర్హత", [course.eligibility]),
      sec("ఫీజులు", [course.fees]),
      sec("ప్రవేశ విధానం", [course.admission]),
      sec("కెరీర్ అవకాశాలు", [course.careers]),
    ],
    keywords: ["higher education", "ఉన్నత విద్య", "course", "కోర్సు", "admission", "ప్రవేశం"],
    to: "/education?tab=higher",
  })),
  article({
    id: "edu-scholarships", category: "education", title: "Scholarships for students",
    summary: "SC, ST, BC, Minority, EWS విద్యార్థులకు ముఖ్యమైన స్కాలర్‌షిప్స్.",
    sections: [sec("స్కాలర్‌షిప్స్", SCHOLARSHIPS.map((item) => `${item.name} – ${item.use} (${item.groups.join(", ")})`))],
    keywords: ["scholarship", "fee", "ఫీజు", "sc", "st", "bc", "minority", "ews"],
    to: "/education?tab=scholarships",
  }),
  article({
    id: "edu-exams", category: "education", title: "Competitive Exams",
    summary: "APPSC, UPSC, SSC, Banking, Railway, Police, DSC వంటి పోటీ పరీక్షలు.",
    sections: [
      sec("పరీక్షలు", EXAMS.map((exam) => `${exam.name}: ${exam.content}`)),
      sec("సన్నద్ధత చిట్కాలు", ["అధికారిక నోటిఫికేషన్‌లో సిలబస్, అర్హత జాగ్రత్తగా చదవండి.", "గత సంవత్సరాల ప్రశ్నాపత్రాలు సాధన చేయండి.", "రోజూ కరెంట్ అఫైర్స్ చదవండి, వారానికి ఒక మాక్ టెస్ట్ రాయండి."]),
    ],
    keywords: ["competitive", "పోటీ", "appsc", "upsc", "ssc", "bank", "railway", "police", "dsc", "group"],
    to: "/education?tab=exams",
  }),
  article({
    id: "edu-tribal", category: "education", title: "Tribal Education",
    summary: "గిరిజన విద్యార్థులకు గురుకులాలు, EMRS, హాస్టళ్లు, స్కాలర్‌షిప్స్, ఉచిత కోచింగ్.",
    sections: [sec("అవకాశాలు", TRIBAL_ITEMS.map((item) => `${item.title}: ${item.body}`))],
    keywords: ["tribal", "emrs", "gurukul", "గురుకుల", "hostel", "హాస్టల్", "itda"],
    to: "/education?tab=tribal",
  }),
  article({
    id: "edu-career", category: "education", title: "Career options after 10th, Inter and Degree",
    summary: "ప్రతి దశ తర్వాత ఎంచుకోగల ముఖ్యమైన కోర్సులు, ఉద్యోగ మార్గాలు.",
    sections: CAREER_STAGES.map((stage) => sec(stage.title, stage.options)),
    keywords: ["career", "after 10th", "after inter", "after degree", "కెరీర్", "ఏమి చదవాలి"],
    to: "/education?tab=career",
  }),
  article({
    id: "edu-platforms", category: "education", title: "Free learning platforms",
    summary: "ఉచితంగా చదువుకోవడానికి ప్రభుత్వ ఆన్‌లైన్ వేదికలు.",
    sections: [sec("వేదికలు", LEARNING_PLATFORMS.map((item) => `${item.name}: ${item.body}`))],
    keywords: ["online", "free course", "ఉచిత", "swayam", "diksha", "nptel"],
  }),
];

/* ---------------- Generated: government services ---------------- */

const serviceArticles = [
  ...CERTIFICATES.map((certificate) => article({
    id: `service-${certificate.key}`,
    category: "government",
    title: `${certificate.name} – ${certificate.telugu}`,
    summary: certificate.description,
    sections: [
      sec("అర్హత", certificate.eligibility),
      sec("అవసరమైన పత్రాలు", certificate.documents),
      sec("దరఖాస్తు విధానం", certificate.process),
      sec("దరఖాస్తు స్థితి", [certificate.tracking]),
    ],
    keywords: ["certificate", "meeseva", "మీసేవ", "sachivalayam", "సచివాలయం", certificate.key],
    link: certificate.website,
    to: "/services?tab=certificates",
  })),
  article({
    id: "service-identity", category: "government", title: "Aadhaar, PAN, Voter ID, Driving Licence",
    summary: "గుర్తింపు పత్రాల నమోదు, సవరణ, డౌన్‌లోడ్ సేవలు.",
    sections: [sec("సేవలు", IDENTITY_SERVICES.map((item) => `${item.name}: ${item.detail}`))],
    keywords: ["aadhaar", "pan", "voter", "ఓటరు", "ఓటర్", "licence", "లైసెన్స్", "mobile update"],
    link: PORTALS.uidai, to: "/services?tab=identity",
  }),
  article({
    id: "service-ration", category: "government", title: "Ration Card Services",
    summary: RATION_PROCESS,
    sections: [sec("సేవలు", RATION_SERVICES), sec("అవసరమైన పత్రాలు", RATION_DOCUMENTS)],
    keywords: ["ration", "rice card", "member", "సభ్యుడు", "fair price shop", "చౌక ధరల"],
    link: PORTALS.epds, to: "/services?tab=ration",
  }),
  article({
    id: "service-land", category: "government", title: "Land records – Adangal, 1-B, FMB, EC",
    summary: "భూమి రికార్డులు చూడటం, మ్యుటేషన్, పాస్‌బుక్, EC, రిజిస్ట్రేషన్.",
    sections: [sec("సేవలు", LAND_SERVICES.map((item) => `${item.name}: ${item.use}`)), sec("గమనిక", [LAND_NOTE])],
    keywords: ["land", "1b", "1-b", "ror", "fmb", "mutation", "మ్యుటేషన్", "passbook", "పాస్‌బుక్", "ec", "meebhoomi"],
    link: PORTALS.meebhoomi, to: "/services?tab=land",
  }),
  article({
    id: "service-meeseva", category: "government", title: "MeeSeva, AP Seva and official portals",
    summary: "పౌర సేవల కోసం ముఖ్యమైన అధికారిక వెబ్‌సైట్లు.",
    sections: [sec("పోర్టల్స్", OFFICIAL_PORTALS.map(({ portal, use }) => `${portal.label}: ${use}`))],
    keywords: ["meeseva", "మీసేవ", "ap seva", "gsws", "digilocker", "portal", "website"],
    link: PORTALS.meeseva, to: "/services?tab=portals",
  }),
  article({
    id: "service-grievance", category: "government", title: "How to file a grievance / complaint",
    summary: "గ్రామ సమస్యలను యాప్‌లోని ఫిర్యాదు ఫారంలో ఫోటోతో నమోదు చేసి, Ticket ID తో స్థితి తెలుసుకోండి.",
    sections: [
      sec("ఫిర్యాదు విభాగాలు", GRIEVANCE_CATEGORIES.map((item) => `${item.name} – ${item.telugu}`)),
      sec("విధానం", ["ఫిర్యాదులు పేజీ తెరవండి, మీ గ్రామం ఎంచుకోండి.", "సమస్య విభాగం, వివరణ, స్థలం రాసి ఫోటో జత చేయండి.", "నమోదు తర్వాత వచ్చే Ticket ID తో స్థితి చూడండి.", "ఇంటర్నెట్ వచ్చాక మాత్రమే ఫిర్యాదు పంపబడుతుంది."]),
      sec("ఇతర పోర్టల్స్", ["AP PGRS (Meekosam) – రాష్ట్ర ఫిర్యాదులు", "CPGRAMS – కేంద్ర శాఖలపై ఫిర్యాదులు", "అల్లూరి జిల్లా వెబ్‌సైట్ – Grievance Redressal"]),
    ],
    keywords: ["grievance", "complaint", "ఫిర్యాదు", "సమస్య", "pgrs", "spandana", "meekosam"],
    to: "/complaints",
  }),
];

/* ---------------- Written: agriculture ---------------- */

const agricultureArticles = [
  article({
    id: "agri-paddy", category: "agriculture", title: "వరి సాగు – ముఖ్యమైన దశలు",
    summary: "నారుమడి నుంచి కోత వరకు వరి సాగులో పాటించాల్సిన ముఖ్య పద్ధతులు.",
    sections: [
      sec("నారుమడి & నాట్లు", ["ధృవీకరించిన (certified) విత్తనాలు వాడండి; విత్తన శుద్ధి చేసి విత్తండి.", "25–30 రోజుల నారును వరుసలలో, తగిన దూరంతో నాటండి.", "SRI పద్ధతిలో తక్కువ విత్తనం, తక్కువ నీటితో ఎక్కువ దిగుబడి సాధ్యం."]),
      sec("నీరు & ఎరువులు", ["పొలంలో ఎప్పుడూ ఎక్కువ నీరు నిలపకండి; మధ్య మధ్య ఆరబెట్టడం వేరు బలానికి మంచిది.", "నేల పరీక్ష (Soil Health Card) సిఫారసు ప్రకారమే ఎరువులు వేయండి.", "యూరియాను ఒకేసారి కాకుండా 2–3 దఫాలుగా వేయండి."]),
      sec("కోత", ["90% గింజలు బంగారు రంగుకు మారినప్పుడు కోయండి.", "గింజలను బాగా ఆరబెట్టి, తేమ లేని చోట నిల్వ చేయండి."]),
    ],
    keywords: ["paddy", "rice", "వరి", "sri", "నాట్లు", "నారు"],
    to: "/agriculture",
  }),
  article({
    id: "agri-millets-coffee", category: "agriculture", title: "ఏజెన్సీ పంటలు – చిరుధాన్యాలు, కాఫీ, మిరియాలు",
    summary: "అల్లూరి ఏజెన్సీ కొండ ప్రాంతాలకు అనువైన పంటలు, సాగు చిట్కాలు.",
    sections: [
      sec("చిరుధాన్యాలు (Millets)", ["రాగి, సామలు, కొర్రలు, జొన్నలు తక్కువ నీటితో పండుతాయి, పోషకాలు ఎక్కువ.", "వర్షాధార కొండ వాలుల్లో వరుస సాగు, అంతర పంటలు వేయండి."]),
      sec("కాఫీ & మిరియాలు", ["అరకు కాఫీని నీడ చెట్ల కింద సాగు చేస్తారు; నీడ చెట్లపై మిరియాల తీగలు అదనపు ఆదాయం.", "పండిన ఎర్రని కాఫీ పండ్లను మాత్రమే కోయండి; శుభ్రంగా ఆరబెట్టండి.", "కాఫీ బోర్డు, ITDA, రైతు సేవా కేంద్రాల ద్వారా మొక్కలు, శిక్షణ పొందవచ్చు."]),
      sec("నేల కోత నివారణ", ["వాలుకు అడ్డంగా కాంటూర్ కట్టలు, గట్లు వేయండి.", "పోడు భూముల్లో పచ్చిరొట్ట, మల్చింగ్‌తో నేల తేమ కాపాడండి."]),
    ],
    keywords: ["millets", "చిరుధాన్యాలు", "రాగి", "ragi", "coffee", "కాఫీ", "pepper", "మిరియాలు", "agency", "ఏజెన్సీ", "podu", "పోడు"],
    to: "/agriculture",
  }),
  article({
    id: "agri-seeds-fertilizer", category: "agriculture", title: "విత్తనాలు & ఎరువులు – సరైన ఎంపిక",
    summary: "నాణ్యమైన విత్తనాలు, సమతుల్య ఎరువుల వాడకం ఎలా?",
    sections: [
      sec("విత్తనాలు", ["రైతు సేవా కేంద్రం (RSK) / అధీకృత డీలర్ నుంచే కొనండి; రసీదు, ప్యాకెట్ ట్యాగ్ దాచుకోండి.", "ప్యాకెట్‌పై లాట్ నంబర్, గడువు తేదీ, మొలక శాతం చూడండి.", "విత్తే ముందు కొన్ని గింజలతో మొలక పరీక్ష చేయండి."]),
      sec("ఎరువులు", ["Soil Health Card సిఫారసు ప్రకారం N, P, K సమతుల్యంగా వాడండి.", "పశువుల ఎరువు, వర్మీ కంపోస్ట్, పచ్చిరొట్ట ఎరువులతో నేల సారం పెరుగుతుంది.", "ఎక్కువ యూరియా వాడితే పురుగులు, తెగుళ్లు పెరుగుతాయి."]),
      sec("జాగ్రత్తలు", ["నకిలీ విత్తనాలు / ఎరువులు అనుమానం ఉంటే వ్యవసాయ అధికారికి ఫిర్యాదు చేయండి."]),
    ],
    keywords: ["seed", "fertilizer", "urea", "యూరియా", "dap", "rsk", "రైతు సేవా కేంద్రం", "compost", "కంపోస్ట్", "soil health card"],
    to: "/agriculture",
  }),
  article({
    id: "agri-pests", category: "agriculture", title: "పురుగులు & తెగుళ్ల నివారణ",
    summary: "సమగ్ర సస్యరక్షణ (IPM) పద్ధతులు, పురుగుమందుల సురక్షిత వాడకం.",
    sections: [
      sec("సమగ్ర సస్యరక్షణ (IPM)", ["పొలాన్ని వారానికి రెండుసార్లు పరిశీలించండి.", "లింగాకర్షక బుట్టలు, పసుపు జిగురు అట్టలు, వేప కషాయం ముందుగా వాడండి.", "మిత్ర పురుగులు (సాలీళ్లు, లేడీబర్డ్) ను చంపే మందులు అనవసరంగా వాడకండి."]),
      sec("పురుగుమందులు వాడితే", ["వ్యవసాయ అధికారి సిఫారసు చేసిన మందు, మోతాదు మాత్రమే.", "మాస్క్, చేతి తొడుగులు ధరించండి; గాలి వీచే దిశకు వ్యతిరేకంగా పిచికారీ చేయకండి.", "ఖాళీ డబ్బాలను నీటి కోసం వాడకండి; పిల్లలకు అందకుండా ఉంచండి."]),
      sec("సహాయం", ["తెగులు ఫోటో తీసి రైతు సేవా కేంద్రం / వ్యవసాయ పేజీలో సలహా అడగండి.", "కిసాన్ కాల్ సెంటర్: 1800-180-1551 (ఉచితం)."]),
    ],
    keywords: ["pest", "disease", "రోగం", "ipm", "pesticide", "పురుగుమందు", "spray", "పిచికారీ", "వేప", "neem"],
    to: "/agriculture",
  }),
  article({
    id: "agri-soil-water", category: "agriculture", title: "నేల & నీటి నిర్వహణ",
    summary: "నేల పరీక్ష, నీటి పొదుపు, వర్షపు నీటి సంరక్షణ.",
    sections: [
      sec("నేల పరీక్ష", ["ప్రతి 2–3 సంవత్సరాలకు ఒకసారి నేల పరీక్ష చేయించండి (రైతు సేవా కేంద్రం).", "Soil Health Card లోని సిఫారసులు పాటిస్తే ఎరువుల ఖర్చు తగ్గుతుంది."]),
      sec("నీటి పొదుపు", ["డ్రిప్, స్ప్రింక్లర్ పద్ధతులతో 30–50% నీరు ఆదా; PMKSY ద్వారా సబ్సిడీ.", "పంట వేర్ల దగ్గర మల్చింగ్‌తో తేమ ఎక్కువ రోజులు ఉంటుంది."]),
      sec("వర్షపు నీరు", ["పొలం కుంటలు (farm ponds), చెక్ డ్యామ్‌లతో వర్షపు నీరు నిల్వ చేయండి.", "కొండ వాలుల్లో కందకాలు, రాతి కట్టలతో నీరు భూమిలో ఇంకేలా చేయండి."]),
    ],
    keywords: ["soil", "water", "drip", "డ్రిప్", "sprinkler", "farm pond", "కుంట", "pmksy", "mulching"],
    to: "/agriculture",
  }),
  article({
    id: "agri-schemes", category: "agriculture", title: "రైతుల కోసం ప్రభుత్వ పథకాలు",
    summary: "PM-KISAN, పంట బీమా, కిసాన్ క్రెడిట్ కార్డు, సాగునీటి సబ్సిడీలు.",
    sections: [sec("ముఖ్య పథకాలు", GOVERNMENT_SCHEMES.filter((scheme) => scheme.category === "agriculture").map((scheme) => `${scheme.name}: ${scheme.description}`))],
    keywords: ["farmer scheme", "pm kisan", "pmfby", "kcc", "pmksy", "రైతు పథకాలు", "బీమా"],
    to: "/schemes",
  }),
];

/* ---------------- Written: health ---------------- */

const healthArticles = [
  article({
    id: "health-emergency", category: "health", title: "అత్యవసర నంబర్లు & ఎప్పుడు ఆసుపత్రికి వెళ్లాలి",
    summary: "అత్యవసర పరిస్థితుల్లో వెంటనే 108 కు కాల్ చేయండి.",
    sections: [
      sec("నంబర్లు", ["108 – అంబులెన్స్ (ఉచితం)", "112 – అత్యవసర సహాయం / పోలీస్", "1098 – చైల్డ్ హెల్ప్‌లైన్"]),
      sec("వెంటనే ఆసుపత్రికి", ["శ్వాస తీసుకోవడం కష్టం, ఛాతి నొప్పి", "స్పృహ కోల్పోవడం, ఫిట్స్", "పాము / తేలు కాటు", "గర్భిణీకి రక్తస్రావం, తీవ్రమైన నొప్పి, ఫిట్స్", "పిల్లల్లో ఎక్కువ జ్వరం, తాగలేకపోవడం, నిద్రమత్తు"]),
    ],
    keywords: ["emergency", "అత్యవసరం", "ambulance", "అంబులెన్స్", "108", "112"],
    to: "/emergency",
  }),
  article({
    id: "health-first-aid", category: "health", title: "ప్రథమ చికిత్స – ముఖ్యమైన జాగ్రత్తలు",
    summary: "ఆసుపత్రికి చేరే లోపు చేయాల్సినవి, చేయకూడనివి.",
    sections: [
      sec("పాము కాటు", ["వ్యక్తిని ప్రశాంతంగా, కదలకుండా ఉంచండి; కాటు భాగాన్ని గుండె కంటే కిందగా ఉంచండి.", "గాయాన్ని కోయవద్దు, నోటితో పీల్చవద్దు, గట్టిగా కట్టవద్దు, నాటు మందులు వాడవద్దు.", "వెంటనే 108 కు కాల్ చేసి, యాంటీ-వీనమ్ ఉన్న ఆసుపత్రికి తీసుకెళ్లండి."]),
      sec("కాలిన గాయాలు", ["కాలిన భాగాన్ని 10–20 నిమిషాలు చల్లని (మంచు కాని) నీటిలో ఉంచండి.", "నూనె, పసుపు, టూత్‌పేస్ట్ రాయవద్దు; శుభ్రమైన గుడ్డతో కప్పండి."]),
      sec("రక్తస్రావం / దెబ్బలు", ["శుభ్రమైన గుడ్డతో గాయంపై గట్టిగా నొక్కి పట్టండి.", "ఎముక విరిగినట్లు అనుమానం ఉంటే ఆ భాగాన్ని కదలకుండా కట్టి ఆసుపత్రికి తీసుకెళ్లండి."]),
      sec("వడదెబ్బ / డయేరియా", ["నీడలోకి తీసుకెళ్లి, తడి గుడ్డతో తుడవండి; ORS తాగించండి.", "విరేచనాలకు ORS + జింక్ (పిల్లలకు); తాగలేకపోతే వెంటనే ఆసుపత్రికి."]),
    ],
    keywords: ["first aid", "snake", "burn", "కాలిన", "bleeding", "రక్తస్రావం", "ors", "diarrhea", "విరేచనాలు", "వడదెబ్బ", "heat stroke"],
  }),
  article({
    id: "health-maternal-child", category: "health", title: "తల్లీ బిడ్డ ఆరోగ్యం",
    summary: "గర్భిణీ పరీక్షలు, ప్రసవం, శిశు టీకాలు, తల్లిపాలు.",
    sections: [
      sec("గర్భిణీ సమయంలో", ["గర్భం తెలిసిన వెంటనే ANM / ఆశా కార్యకర్త దగ్గర నమోదు చేసుకోండి.", "కనీసం 4 సార్లు గర్భిణీ పరీక్షలు (ANC) చేయించుకోండి; ఐరన్, ఫోలిక్ యాసిడ్ మాత్రలు వాడండి.", "ప్రసవం ఆసుపత్రిలోనే జరిగేలా ముందే ప్లాన్ చేయండి; 108 నంబర్ గుర్తుంచుకోండి."]),
      sec("శిశు సంరక్షణ", ["పుట్టిన గంటలోపు తల్లిపాలు ప్రారంభించండి; 6 నెలల వరకు తల్లిపాలు మాత్రమే.", "టీకాల కార్డు ప్రకారం అన్ని టీకాలు సమయానికి వేయించండి (BCG, పోలియో, పెంటావాలెంట్, మీజిల్స్ మొదలైనవి).", "6 నెలల తర్వాత తల్లిపాలతో పాటు ఇంట్లో చేసిన మెత్తని ఆహారం ఇవ్వండి."]),
      sec("పథకాలు", ["PMMVY – మొదటి బిడ్డకు ఆర్థిక సహాయం", "అంగన్‌వాడీ ద్వారా పోషకాహారం, ఆరోగ్య పరీక్షలు"]),
    ],
    keywords: ["pregnant", "maternal", "delivery", "ప్రసవం", "anc", "vaccine", "breastfeeding", "తల్లిపాలు", "anganwadi", "అంగన్‌వాడీ", "asha", "ఆశా", "anm"],
    to: "/health",
  }),
  article({
    id: "health-nutrition-hygiene", category: "health", title: "పోషణ & పరిశుభ్రత",
    summary: "రోజువారీ ఆహారం, తాగునీరు, చేతుల శుభ్రతతో చాలా వ్యాధులు నివారించవచ్చు.",
    sections: [
      sec("పోషకాహారం", ["భోజనంలో ధాన్యాలు, పప్పులు, ఆకుకూరలు, కూరగాయలు, పండ్లు ఉండేలా చూడండి.", "చిరుధాన్యాలు (రాగి, కొర్రలు) రక్తహీనత, మధుమేహ నియంత్రణకు మంచివి.", "పిల్లలు, గర్భిణీలు, బాలికలకు ఐరన్ ఎక్కువ ఉన్న ఆహారం అవసరం."]),
      sec("పరిశుభ్రత", ["భోజనానికి ముందు, మరుగుదొడ్డి తర్వాత సబ్బుతో చేతులు కడగండి.", "తాగునీటిని కాచి చల్లార్చి తాగండి; నీటి పాత్రలను మూసి ఉంచండి.", "ఇంటి చుట్టూ నీరు నిలవకుండా చూడండి – దోమలు, మలేరియా, డెంగ్యూ నివారణ."]),
      sec("మలేరియా జాగ్రత్తలు (ఏజెన్సీ)", ["దోమతెరలు వాడండి; సాయంత్రం పూర్తి చేతుల దుస్తులు ధరించండి.", "జ్వరం వస్తే వెంటనే రక్త పరీక్ష (malaria test) చేయించుకోండి; స్వయంగా మందులు వాడకండి."]),
    ],
    keywords: ["nutrition", "hygiene", "పరిశుభ్రత", "food", "ఆహారం", "malaria", "మలేరియా", "dengue", "డెంగ్యూ", "mosquito", "దోమ", "fever", "drinking water", "తాగునీరు", "anaemia", "రక్తహీనత"],
  }),
  article({
    id: "health-phc", category: "health", title: "PHC, ఆసుపత్రులు & ఆరోగ్య పథకాలు",
    summary: "దగ్గరి PHC, ఆరోగ్య కేంద్రాలు, ఉచిత వైద్య పథకాలు.",
    sections: [
      sec("ఎక్కడ చికిత్స", ["గ్రామ ఆరోగ్య కేంద్రం / సబ్ సెంటర్ – ANM, ఆశా కార్యకర్త", "PHC – సాధారణ చికిత్స, ప్రసవాలు, టీకాలు", "ఏరియా / జిల్లా ఆసుపత్రి – తీవ్రమైన చికిత్సలు"]),
      sec("సంప్రదింపు వివరాలు", ["మీ గ్రామానికి దగ్గరి PHC, ఆసుపత్రుల ఫోన్ నంబర్లు యాప్‌లోని 'ఆరోగ్యం' పేజీలో ఉన్నాయి (ఇంటర్నెట్ ఉన్నప్పుడు నవీకరించబడతాయి).", "అత్యవసరం అయితే నేరుగా 108 కు కాల్ చేయండి."]),
      sec("ఉచిత వైద్య పథకాలు", ["Dr. NTR Vaidya Seva – నెట్‌వర్క్ ఆసుపత్రుల్లో నగదు రహిత చికిత్స", "Ayushman Bharat PM-JAY – ఆరోగ్య బీమా"]),
    ],
    keywords: ["phc", "hospital", "doctor", "డాక్టర్", "vaidya seva", "వైద్య సేవ", "pm jay", "ayushman", "treatment", "చికిత్స"],
    to: "/health",
  }),
];

/* ---------------- Written: local Alluri knowledge ---------------- */

const localArticles = [
  article({
    id: "local-district", category: "culture", title: "అల్లూరి సీతారామరాజు జిల్లా – ముఖ్య సమాచారం",
    summary: "4 ఏప్రిల్ 2022న ఏర్పడిన గిరిజన ప్రాబల్య జిల్లా. ప్రధాన కేంద్రం: పాడేరు.",
    sections: [
      sec("గణాంకాలు (అధికారిక జిల్లా వెబ్‌సైట్, 27.05.2026)", ["మండలాలు: 11", "గ్రామ సచివాలయాలు: 212", "గ్రామ పంచాయతీలు: 430", "సచివాలయ సిబ్బంది: 1,763", "కుటుంబాలు: 1,96,197"]),
      sec("జిల్లా పేరు", ["స్వాతంత్ర్య సమరయోధుడు అల్లూరి సీతారామరాజు పేరు మీద జిల్లాకు పేరు పెట్టారు."]),
      sec("అధికారిక వెబ్‌సైట్", ["allurisitharamaraju.ap.gov.in – జిల్లా ప్రకటనలు, అధికారులు, పౌర సేవలు"]),
    ],
    keywords: ["alluri", "అల్లూరి", "district", "జిల్లా", "paderu", "పాడేరు", "headquarters"],
    link: PORTALS.district,
  }),
  article({
    id: "local-mandals", category: "culture", title: "మండలాలు",
    summary: "అధికారిక జిల్లా వెబ్‌సైట్ ప్రకారం జిల్లాలో 11 మండలాలు ఉన్నాయి (పాడేరు రెవెన్యూ డివిజన్).",
    sections: [
      sec("మండలాలు", ["అనంతగిరి (Ananthagiri)", "అరకు వ్యాలీ (Araku Valley)", "చింతపల్లి (Chintapalle)", "డుంబ్రిగుడ (Dumbriguda)", "జి. మాడుగుల (G. Madugula)", "గూడెం కొత్తవీధి (G.K. Veedhi)", "హుకుంపేట (Hukumpeta)", "కొయ్యూరు (Koyyuru)", "ముంచింగిపుట్టు (Munchingiputtu)", "పాడేరు (Paderu)", "పెదబయలు (Pedabayalu)"]),
      sec("గమనిక", ["మండలాల జాబితా మారవచ్చు. తాజా జాబితా కోసం జిల్లా వెబ్‌సైట్ చూడండి."]),
    ],
    keywords: ["mandal", "araku", "అరకు", "chintapalli", "చింతపల్లి", "paderu", "dumbriguda", "ananthagiri", "అనంతగిరి", "hukumpeta", "koyyuru", "munchingiputtu", "pedabayalu", "madugula", "gk veedhi"],
    link: { label: "Alluri District – Mandals", url: "https://allurisitharamaraju.ap.gov.in/mandals/" },
  }),
  article({
    id: "local-offices", category: "government", title: "స్థానిక ప్రభుత్వ కార్యాలయాలు – ఏ పనికి ఎక్కడ",
    summary: "గ్రామ సచివాలయం నుంచి జిల్లా కలెక్టరేట్ వరకు ముఖ్య కార్యాలయాలు.",
    sections: [
      sec("కార్యాలయాలు", ["గ్రామ / వార్డు సచివాలయం – చాలా పౌర సేవలు, పథకాల దరఖాస్తులు", "తహసీల్దార్ (MRO) కార్యాలయం – కుల, ఆదాయ, నివాస పత్రాలు, భూ రికార్డులు", "MPDO కార్యాలయం – మండల అభివృద్ధి, పంచాయతీ పనులు", "ITDA, పాడేరు – గిరిజన సంక్షేమ పథకాలు, విద్య, ఉపాధి", "రైతు సేవా కేంద్రం (RSK) – విత్తనాలు, ఎరువులు, పంట సలహా", "PHC – వైద్య సేవలు", "జిల్లా కలెక్టరేట్, పాడేరు – జిల్లా స్థాయి ఫిర్యాదులు"]),
      sec("అధికారుల ఫోన్ నంబర్లు", ["జిల్లా వెబ్‌సైట్‌లోని 'Who's Who' పేజీలో శాఖల అధికారుల వివరాలు ఉన్నాయి."]),
    ],
    keywords: ["office", "కార్యాలయం", "mro", "tahsildar", "తహసీల్దార్", "mpdo", "itda", "collector", "కలెక్టర్", "rsk"],
    link: PORTALS.districtOfficers,
  }),
  article({
    id: "local-culture", category: "culture", title: "గిరిజన సంస్కృతి & సంప్రదాయాలు",
    summary: "అల్లూరి ఏజెన్సీలో అనేక గిరిజన తెగలు తమ భాష, నృత్యం, పండుగలతో జీవిస్తున్నారు.",
    sections: [
      sec("తెగలు", ["బగత, కొండదొర, వాల్మీకి, గదబ, కోందు, పోర్జా, కోయ వంటి గిరిజన తెగలు ఈ ప్రాంతంలో ఉన్నారు."]),
      sec("నృత్యం & కళలు", ["థింసా నృత్యం – మహిళలు చేతులు పట్టుకుని వలయాకారంలో చేసే ప్రసిద్ధ గిరిజన నృత్యం.", "వెదురు, మట్టి వస్తువులు, గిరిజన చిత్రకళ."]),
      sec("జీవనం", ["పోడు సాగు, కాఫీ, మిరియాలు, చిరుధాన్యాలు, అటవీ ఉత్పత్తులు (చింతపండు, తేనె, అడ్డాకులు) ప్రధాన జీవనాధారం.", "వారపు సంతలు (shandies) గ్రామాల ఆర్థిక, సామాజిక కేంద్రాలు."]),
    ],
    keywords: ["tribal", "culture", "సంస్కృతి", "dhimsa", "థింసా", "dance", "నృత్యం", "festival", "పండుగ", "tribe", "తెగ", "santha", "సంత"],
  }),
  article({
    id: "local-tourism", category: "culture", title: "పర్యాటక ప్రదేశాలు",
    summary: "కొండలు, లోయలు, జలపాతాలు, గుహలతో అల్లూరి జిల్లా ప్రకృతి అందాలకు ప్రసిద్ధి.",
    sections: [
      sec("ప్రదేశాలు", ["అరకు లోయ – కాఫీ తోటలు, గిరిజన మ్యూజియం, పద్మాపురం గార్డెన్స్", "బొర్రా గుహలు (అనంతగిరి) – సహజ సున్నపురాయి గుహలు", "లంబసింగి (చింతపల్లి) – చలికాలంలో మంచు కురిసే ప్రాంతం", "వంజంగి కొండలు (పాడేరు) – మేఘాల మీదుగా సూర్యోదయం", "కటికి, చాపరాయి జలపాతాలు"]),
      sec("జాగ్రత్తలు", ["వర్షాకాలంలో జలపాతాల దగ్గర జాగ్రత్తగా ఉండండి.", "ప్లాస్టిక్ వ్యర్థాలు వదలకండి; గిరిజన ప్రజల సంప్రదాయాలను గౌరవించండి."]),
    ],
    keywords: ["tourist", "araku", "borra", "బొర్రా", "caves", "గుహలు", "lambasingi", "లంబసింగి", "vanjangi", "వంజంగి", "waterfall", "జలపాతం", "katiki", "chaparai"],
  }),
  article({
    id: "local-history", category: "culture", title: "చరిత్ర – అల్లూరి సీతారామరాజు & రంప తిరుగుబాటు",
    summary: "1922–24 మధ్య బ్రిటిష్ పాలనపై అల్లూరి సీతారామరాజు నాయకత్వంలో గిరిజనులు చేసిన పోరాటం.",
    sections: [
      sec("రంప తిరుగుబాటు", ["అటవీ చట్టాలు, వెట్టి చాకిరీకి వ్యతిరేకంగా గిరిజనులను సంఘటితం చేశారు.", "తూర్పు కనుమల అడవుల్లో గెరిల్లా పోరాటంతో బ్రిటిష్ పాలనను ఎదిరించారు.", "1924లో అల్లూరి సీతారామరాజు అమరులయ్యారు; 'మన్యం వీరుడు' గా ప్రజలు గుర్తుంచుకుంటారు."]),
      sec("నేటి గుర్తింపు", ["ఆయన గౌరవార్థం 2022లో ఈ జిల్లాకు ఆయన పేరు పెట్టారు."]),
    ],
    keywords: ["history", "చరిత్ర", "alluri sitarama raju", "rampa", "రంప", "rebellion", "తిరుగుబాటు", "freedom", "స్వాతంత్ర్య", "manyam", "మన్యం"],
  }),
  article({
    id: "local-araku-coffee", category: "culture", title: "అరకు కాఫీ",
    summary: "అరకు లోయ గిరిజన రైతులు సేంద్రియ పద్ధతుల్లో పండించే ప్రసిద్ధ కాఫీ; 2019లో GI గుర్తింపు పొందింది.",
    sections: [sec("విశేషాలు", ["నీడ చెట్ల కింద, సముద్ర మట్టానికి ఎత్తైన కొండల్లో సాగు.", "గిరిజన రైతు సహకార సంఘాల ద్వారా మార్కెటింగ్.", "కాఫీతో పాటు మిరియాలు అంతర పంటగా అదనపు ఆదాయం."])],
    keywords: ["coffee", "araku coffee", "అరకు కాఫీ", "gi tag"],
  }),
];

/* ---------------- Written: employment & skills ---------------- */

const employmentArticles = [
  article({
    id: "job-resume", category: "education", title: "Resume ఎలా రాయాలి",
    summary: "ఒక పేజీలో స్పష్టమైన, నిజాయితీ గల Resume తయారు చేసే విధానం.",
    sections: [
      sec("Resume లో ఉండాల్సినవి", ["పేరు, ఫోన్, ఇమెయిల్, ఊరు", "Career Objective – 2 లైన్లలో మీ లక్ష్యం", "విద్య – కోర్సు, కళాశాల, సంవత్సరం, మార్కులు", "నైపుణ్యాలు – కంప్యూటర్, భాషలు, సాంకేతిక నైపుణ్యాలు", "ప్రాజెక్టులు / ఇంటర్న్‌షిప్ / అనుభవం", "సర్టిఫికెట్లు, అవార్డులు"]),
      sec("చిట్కాలు", ["ఒక పేజీ చాలు; సులభమైన ఫాంట్, ఒకే ఫార్మాట్.", "నిజమైన వివరాలే రాయండి; స్పెల్లింగ్ తప్పులు చూసుకోండి.", "ప్రతి ఉద్యోగానికి సంబంధిత నైపుణ్యాలను ముందుగా చూపండి.", "PDF గా సేవ్ చేసి 'మీ పేరు_Resume.pdf' అని పేరు పెట్టండి."]),
    ],
    keywords: ["resume", "cv", "bio data", "బయోడేటా", "job application"],
  }),
  article({
    id: "job-interview", category: "education", title: "ఉద్యోగ సన్నద్ధత & ఇంటర్వ్యూ చిట్కాలు",
    summary: "రాత పరీక్ష, ఇంటర్వ్యూకు ఎలా సిద్ధం కావాలి.",
    sections: [
      sec("సన్నద్ధత", ["ఉద్యోగ ప్రకటనలో అర్హత, చివరి తేదీ, పరీక్ష విధానం చదవండి.", "Aptitude, Reasoning, English, General Knowledge రోజూ సాధన చేయండి.", "సర్టిఫికెట్ల ఒరిజినల్స్, జిరాక్స్ కాపీలు, ఫోటోలు ముందే సిద్ధం చేయండి."]),
      sec("ఇంటర్వ్యూలో", ["సమయానికి ముందే చేరండి; శుభ్రమైన దుస్తులు ధరించండి.", "'మీ గురించి చెప్పండి' కి 1 నిమిషం సమాధానం సిద్ధం చేసుకోండి.", "తెలియని ప్రశ్నకు నిజాయితీగా 'తెలియదు, నేర్చుకుంటాను' అని చెప్పండి."]),
      sec("మోసాల జాగ్రత్త", ["ఉద్యోగం ఇప్పిస్తామని డబ్బు అడిగితే మోసం కావచ్చు; అధికారిక వెబ్‌సైట్‌లోనే దరఖాస్తు చేయండి."]),
    ],
    keywords: ["interview", "ఇంటర్వ్యూ", "job preparation", "aptitude", "reasoning", "fraud", "మోసం"],
  }),
  article({
    id: "job-computer-basics", category: "digital", title: "కంప్యూటర్ బేసిక్స్",
    summary: "ఉద్యోగాలకు అవసరమైన ప్రాథమిక కంప్యూటర్ నైపుణ్యాలు.",
    sections: [
      sec("నేర్చుకోవాల్సినవి", ["కీబోర్డ్, మౌస్, ఫైళ్లు & ఫోల్డర్లు", "MS Word / Google Docs – లేఖలు, Resume", "MS Excel / Sheets – పట్టికలు, సరళ సూత్రాలు (SUM, AVERAGE)", "PowerPoint – ప్రెజెంటేషన్లు", "ఇంటర్నెట్, ఇమెయిల్, ఆన్‌లైన్ దరఖాస్తులు", "తెలుగు టైపింగ్ (Google Input Tools / ఫోన్ కీబోర్డ్)"]),
      sec("సురక్షితంగా", ["OTP, పాస్‌వర్డ్ ఎవరికీ చెప్పకండి.", "తెలియని లింకులపై క్లిక్ చేయకండి; సైబర్ మోసానికి 1930 కు కాల్ చేయండి."]),
    ],
    keywords: ["computer", "basics", "ms office", "word", "excel", "typing", "టైపింగ్", "email", "ఇమెయిల్", "internet"],
  }),
  article({
    id: "job-programming", category: "digital", title: "ప్రోగ్రామింగ్ నేర్చుకోవడం ఎలా మొదలుపెట్టాలి",
    summary: "Python, Web Development తో ప్రోగ్రామింగ్ ప్రారంభించే దశల వారీ మార్గం.",
    sections: [
      sec("దశలు", ["1. Python – variables, if/else, loops, functions నేర్చుకోండి.", "2. రోజూ చిన్న ప్రోగ్రాములు రాయండి (కాలిక్యులేటర్, మార్కుల లెక్క).", "3. HTML, CSS, JavaScript తో ఒక సింపుల్ వెబ్‌సైట్ చేయండి.", "4. Git / GitHub లో మీ ప్రాజెక్టులు పెట్టండి.", "5. ఒక చిన్న నిజ జీవిత ప్రాజెక్ట్ (ఉదా: గ్రామ సమాచార పేజీ) పూర్తి చేయండి."]),
      sec("ఉచిత వనరులు", ["SWAYAM / NPTEL ఉచిత కోర్సులు", "APSSDC నైపుణ్య శిక్షణ కార్యక్రమాలు"]),
    ],
    keywords: ["programming", "coding", "కోడింగ్", "python", "java", "javascript", "web development", "html", "software"],
  }),
  article({
    id: "job-skill-courses", category: "education", title: "నైపుణ్య శిక్షణ కోర్సులు & ఉపాధి నమోదు",
    summary: "ఉచిత నైపుణ్య శిక్షణ, అప్రెంటిస్‌షిప్, ఉద్యోగ నమోదు వేదికలు.",
    sections: [
      sec("కోర్సుల రకాలు", SKILL_TRACKS.map((track) => `${track.category}: ${track.courses}`)),
      sec("ఎక్కడ నమోదు", ["APSSDC – రాష్ట్ర నైపుణ్యాభివృద్ధి సంస్థ శిక్షణ, ప్లేస్‌మెంట్లు", "National Career Service – ఉద్యోగ నమోదు, ఉద్యోగ మేళాలు", "Apprenticeship India – స్టైపెండ్‌తో అప్రెంటిస్‌షిప్", "e-Shram – అసంఘటిత కార్మికుల కార్డు", "ITDA, పాడేరు – గిరిజన యువతకు శిక్షణ కార్యక్రమాలు"]),
    ],
    keywords: ["skill", "నైపుణ్యం", "training", "శిక్షణ", "apssdc", "ncs", "apprenticeship", "eshram", "labour card", "course"],
    link: PORTALS.apssdc, to: "/services?tab=employment",
  }),
];

/* ---------------- Written: topics added for the six-shelf library ---------------- */

const addedArticles = [
  article({
    id: "agri-natural-farming", category: "agriculture", title: "ప్రకృతి వ్యవసాయం (APCNF)",
    summary: "రసాయనాలు లేకుండా, ఇంట్లో దొరికే వస్తువులతో నేల సారం పెంచే సాగు విధానం. AP లో రైతు సాధికార సంస్థ (RySS) దీన్ని ప్రోత్సహిస్తోంది.",
    sections: [
      sec("ముఖ్య సూత్రాలు", ["నేలను ఏడాది పొడవునా పంటలతో లేదా ఆచ్ఛాదన (mulching) తో కప్పి ఉంచండి.", "ఒకే పంట కాకుండా అనేక పంటలు, అంతర పంటలు వేయండి.", "నాటు ఆవు పేడ, మూత్రంతో చేసిన జీవ ఉత్ప్రేరకాలు వాడండి.", "రసాయన ఎరువులు, పురుగుమందులు క్రమంగా మానేయండి."]),
      sec("జీవామృతం (1 ఎకరానికి)", ["200 లీటర్ల నీరు, 10 కిలోల నాటు ఆవు పేడ, 5–10 లీటర్ల ఆవు మూత్రం, 2 కిలోల బెల్లం, 2 కిలోల పప్పు పిండి, గుప్పెడు పొలం మట్టి కలపండి.", "నీడలో 2 రోజులు పులియనివ్వండి; రోజుకు రెండుసార్లు కర్రతో తిప్పండి.", "నీటితో పాటు పొలానికి పారించండి లేదా పలుచన చేసి పిచికారీ చేయండి; 7 రోజుల్లోపు వాడండి."]),
      sec("ఇతర తయారీలు", ["బీజామృతం – విత్తన శుద్ధికి.", "ఘనజీవామృతం – పొడి రూపంలో నేలకు వేసే ఎరువు.", "నీమాస్త్రం / అగ్ని అస్త్రం – వేప, మిరప, వెల్లుల్లితో పురుగుల నివారణ కషాయాలు."]),
      sec("సహాయం", ["మీ రైతు సేవా కేంద్రం (RSK) లోని ప్రకృతి వ్యవసాయ సిబ్బంది / Community Resource Person ను సంప్రదించండి; మోతాదులు పంటను బట్టి మారతాయి."]),
    ],
    keywords: ["natural farming", "zero budget", "zbnf", "apcnf", "ryss", "jeevamrutham", "జీవామృతం", "beejamrutham", "బీజామృతం", "mulching", "ఆచ్ఛాదన", "organic", "సేంద్రియ", "రసాయనాలు లేని"],
    to: "/agriculture",
  }),
  article({
    id: "edu-telugu", category: "education", title: "తెలుగు అభ్యాస వనరులు",
    summary: "తెలుగు చదవడం, రాయడం, టైప్ చేయడం మెరుగుపరచుకోవడానికి సులభమైన మార్గాలు.",
    sections: [
      sec("చదవడం & రాయడం", ["అక్షరమాల – అచ్చులు, హల్లులు, గుణింతాలు రోజూ 10 నిమిషాలు బిగ్గరగా చదివి రాయండి.", "పిల్లల కథల పుస్తకాలు, దిన పత్రికలు, గ్రామ గ్రంథాలయ పుస్తకాలు రోజూ చదవండి.", "తెలియని పదాలను నోట్‌బుక్‌లో రాసి అర్థం తెలుసుకోండి."]),
      sec("ఉచిత డిజిటల్ వనరులు", ["DIKSHA – AP తెలుగు మీడియం పాఠాలు, వీడియోలు", "తెలుగు వికీపీడియా, వికీసోర్స్ – ఉచిత వ్యాసాలు, పాత పుస్తకాలు", "ఈ గ్రంథాలయంలో 'చదివి వినిపించు' బటన్‌తో ప్రతి వ్యాసాన్ని తెలుగులో వినవచ్చు."]),
      sec("తెలుగు టైపింగ్", ["ఫోన్‌లో Gboard / Indic కీబోర్డ్‌లో తెలుగు భాష జోడించండి.", "మైక్ బటన్ నొక్కి తెలుగులో మాట్లాడితే అక్షరాలుగా మారుతుంది (ఇంటర్నెట్ అవసరం కావచ్చు)."]),
    ],
    keywords: ["telugu", "తెలుగు", "అక్షరమాల", "alphabet", "reading", "చదవడం", "writing", "రాయడం", "typing", "టైపింగ్", "wikipedia"],
  }),
  article({
    id: "health-awareness", category: "health", title: "ప్రాథమిక ఆరోగ్య అవగాహన – ఏజెన్సీలో సాధారణ వ్యాధులు",
    summary: "మలేరియా, డెంగ్యూ, క్షయ (TB), రక్తహీనత, సికిల్ సెల్ వ్యాధి – లక్షణాలు గుర్తించి త్వరగా పరీక్ష చేయించుకోండి.",
    sections: [
      sec("జ్వరం", ["చలి జ్వరం, తలనొప్పి, ఒళ్లు నొప్పులు ఉంటే మలేరియా / డెంగ్యూ కావచ్చు – వెంటనే రక్త పరీక్ష చేయించుకోండి.", "ఆశా కార్యకర్త / ANM దగ్గర మలేరియా రాపిడ్ టెస్ట్ ఉచితంగా చేస్తారు.", "డాక్టర్ సలహా లేకుండా మందులు, ఇంజెక్షన్లు వాడకండి."]),
      sec("క్షయ (TB)", ["2 వారాలకు మించి దగ్గు, సాయంత్రం జ్వరం, బరువు తగ్గడం ఉంటే TB పరీక్ష చేయించుకోండి.", "ప్రభుత్వ ఆసుపత్రుల్లో TB పరీక్ష, చికిత్స ఉచితం; చికిత్స మధ్యలో ఆపకండి."]),
      sec("రక్తహీనత & సికిల్ సెల్", ["అలసట, పాలిపోవడం, ఆయాసం రక్తహీనత లక్షణాలు కావచ్చు – హిమోగ్లోబిన్ పరీక్ష చేయించుకోండి.", "సికిల్ సెల్ వ్యాధి వంశపారంపర్యం; జాతీయ సికిల్ సెల్ మిషన్ కింద గిరిజన ప్రాంతాల్లో ఉచిత స్క్రీనింగ్ జరుగుతోంది.", "ఐరన్ మాత్రలు, ఆకుకూరలు, బెల్లం, రాగి వంటి ఆహారం తీసుకోండి."]),
      sec("రోజువారీ అలవాట్లు", ["కాచి చల్లార్చిన నీరు, సబ్బుతో చేతులు కడగడం, దోమతెరలు.", "పొగాకు, మద్యం మానండి; ఏడాదికి ఒకసారి BP, షుగర్ పరీక్ష చేయించుకోండి."]),
    ],
    keywords: ["awareness", "అవగాహన", "fever", "జ్వరం", "malaria", "మలేరియా", "dengue", "tb", "క్షయ", "cough", "దగ్గు", "anaemia", "రక్తహీనత", "sickle cell", "సికిల్ సెల్", "bp", "sugar", "షుగర్"],
    to: "/health",
  }),
  article({
    id: "gov-documents", category: "government", title: "పథకాలు, సేవలకు సాధారణంగా కావలసిన పత్రాలు",
    summary: "దాదాపు అన్ని దరఖాస్తులకు అడిగే పత్రాల జాబితా, వాటిని సిద్ధంగా ఉంచుకునే విధానం.",
    sections: [
      sec("సాధారణ పత్రాలు", ["ఆధార్ కార్డు (మొబైల్ నంబర్ లింక్ అయి ఉండాలి)", "రేషన్ / రైస్ కార్డు", "కుల ధృవీకరణ పత్రం (SC / ST / BC)", "ఆదాయ ధృవీకరణ పత్రం", "ఆధార్ లింక్ అయిన బ్యాంకు ఖాతా పాస్‌బుక్", "పాస్‌పోర్ట్ సైజ్ ఫోటోలు", "రైతులకు: భూమి పట్టాదారు పాస్‌బుక్ / అటవీ హక్కుల పట్టా", "విద్యార్థులకు: స్టడీ సర్టిఫికెట్, మార్కుల జాబితా"]),
      sec("చిట్కాలు", ["ప్రతి పత్రానికి 2–3 జిరాక్స్ కాపీలు ఉంచుకోండి; ఒరిజినల్స్ ఎవరికీ ఇవ్వకండి.", "DigiLocker లో పత్రాల డిజిటల్ కాపీలు సురక్షితంగా ఉంచుకోవచ్చు.", "పత్రాల్లో పేరు స్పెల్లింగ్, పుట్టిన తేదీ ఒకేలా ఉండేలా చూసుకోండి – తేడా ఉంటే దరఖాస్తు ఆగిపోవచ్చు.", "ప్రతి పథకానికి కావలసిన ఖచ్చితమైన పత్రాలు ఆ పథకం వ్యాసంలో ఉన్నాయి."]),
    ],
    keywords: ["documents", "పత్రాలు", "aadhaar", "ఆధార్", "ration", "caste", "income", "passbook", "పాస్‌బుక్", "photo", "xerox", "జిరాక్స్", "digilocker"],
    link: PORTALS.digilocker,
  }),
  article({
    id: "culture-languages", category: "culture", title: "గిరిజన భాషలు",
    summary: "అల్లూరి ఏజెన్సీలో తెలుగుతో పాటు అనేక గిరిజన భాషలు మాట్లాడతారు; చాలా వాటికి ప్రత్యేక లిపి లేదు.",
    sections: [
      sec("ఈ ప్రాంత భాషలు", ["కొండ (కొండదొరలు), కువి (కోందులు), కోయ, గదబ, పోర్జా, సవర, దేశియా (ఆదివాసీ ఒడియా) వంటి భాషలు వినిపిస్తాయి.", "ఈ భాషలను సాధారణంగా తెలుగు లేదా ఒడియా లిపిలో రాస్తారు."]),
      sec("మాతృభాషలో విద్య", ["చిన్న పిల్లలు మొదట మాతృభాషలో నేర్చుకుంటే తెలుగు, ఇంగ్లీష్ సులభంగా నేర్చుకుంటారు.", "గిరిజన సంక్షేమ శాఖ కొన్ని గిరిజన భాషల్లో ప్రాథమిక పాఠ్య పుస్తకాలు తయారు చేసింది – మీ పాఠశాల ఉపాధ్యాయుడిని అడగండి."]),
      sec("భాషను కాపాడుకుందాం", ["పెద్దల పాటలు, కథలు, సామెతలను ఫోన్‌లో రికార్డ్ చేసి దాచుకోండి.", "ఇంట్లో పిల్లలతో మాతృభాషలో మాట్లాడండి.", "రికార్డింగ్‌లను ఈ గ్రంథాలయంలోని 'వీడియో పాఠాలు' లో సేవ్ చేసుకోవచ్చు."]),
    ],
    keywords: ["language", "భాష", "kuvi", "కువి", "konda", "కొండ", "koya", "కోయ", "gadaba", "గదబ", "porja", "పోర్జా", "savara", "సవర", "desiya", "దేశియా", "mother tongue", "మాతృభాష"],
  }),
  article({
    id: "culture-arts", category: "culture", title: "సంప్రదాయ కళలు & హస్తకళలు",
    summary: "నృత్యం, సంగీతం, వెదురు, మట్టి, చెక్క పనులు – గిరిజన కళలు జీవనోపాధికి కూడా మార్గం.",
    sections: [
      sec("కళలు", ["థింసా నృత్యం – పండుగలు, పెళ్లిళ్లలో డప్పు, సన్నాయి వాయిద్యాలతో చేసే సామూహిక నృత్యం.", "వెదురు బుట్టలు, చాపలు, మట్టి పాత్రలు, చెక్క వస్తువులు, పూసల ఆభరణాలు.", "ఇంటి గోడలపై సంప్రదాయ చిత్రాలు, ఉత్సవ అలంకరణలు."]),
      sec("ఎక్కడ చూడవచ్చు", ["అరకు గిరిజన మ్యూజియం – గిరిజన జీవన విధానం, కళల ప్రదర్శన.", "వారపు సంతలు, ప్రభుత్వ మేళాలు, పర్యాటక ఉత్సవాలు."]),
      sec("ఆదాయ మార్గం", ["గిరిజన సహకార సంస్థ (GCC), స్వయం సహాయక సంఘాల ద్వారా హస్తకళల అమ్మకం.", "ITDA, పాడేరు ద్వారా నైపుణ్య శిక్షణ, మార్కెటింగ్ సహాయం గురించి అడగండి."]),
    ],
    keywords: ["art", "కళ", "craft", "హస్తకళ", "dhimsa", "థింసా", "dance", "నృత్యం", "bamboo", "వెదురు", "pottery", "మట్టి", "museum", "మ్యూజియం", "gcc", "music", "డప్పు"],
  }),
  article({
    id: "culture-forest", category: "culture", title: "అటవీ జ్ఞానం & అటవీ హక్కులు",
    summary: "అడవి గిరిజన జీవనానికి ఆధారం. అటవీ ఉత్పత్తులు, అటవీ హక్కుల చట్టం, అడవిని కాపాడే పద్ధతులు.",
    sections: [
      sec("చిన్న అటవీ ఉత్పత్తులు", ["చింతపండు, తేనె, అడ్డాకులు, కొండ చీపుర్లు, కుంకుడు కాయలు, కరక్కాయలు వంటివి.", "GCC, వన్ ధన్ వికాస్ కేంద్రాలు (PM Van Dhan Yojana) ద్వారా మద్దతు ధరకు అమ్మవచ్చు; విలువ జోడింపు (శుభ్రం, ప్యాకింగ్) తో ఎక్కువ ధర వస్తుంది."]),
      sec("అటవీ హక్కుల చట్టం, 2006", ["అడవిలో తరతరాలుగా సాగు చేస్తున్న భూమిపై వ్యక్తిగత హక్కు పట్టా పొందవచ్చు.", "గ్రామ సభకు అటవీ ఉత్పత్తులు, మేత, నీటి వనరులపై సామూహిక హక్కులు ఉంటాయి.", "గ్రామ సభ అటవీ హక్కుల కమిటీ (FRC) ద్వారా దరఖాస్తు చేయాలి; ITDA / తహసీల్దార్ కార్యాలయంలో వివరాలు అడగండి."]),
      sec("అడవిని కాపాడుకుందాం", ["తేనె తీసేటప్పుడు తేనెపట్టు మొత్తం కాల్చకండి; చెట్లు నరకకండి.", "వేసవిలో అడవిలో నిప్పు పెట్టకండి – కార్చిచ్చు చూస్తే వెంటనే అటవీ సిబ్బందికి / 112 కు తెలియజేయండి.", "ఔషధ మొక్కల జ్ఞానాన్ని పెద్దల నుంచి నేర్చుకుని రాసి పెట్టుకోండి; తీవ్రమైన అనారోగ్యానికి ఆసుపత్రికే వెళ్లండి."]),
    ],
    keywords: ["forest", "అడవి", "అటవీ", "fra", "forest rights", "అటవీ హక్కులు", "patta", "పట్టా", "mfp", "ntfp", "tamarind", "చింతపండు", "honey", "తేనె", "van dhan", "వన్ ధన్", "gcc", "fire", "కార్చిచ్చు"],
  }),
  article({
    id: "digital-smartphone", category: "digital", title: "స్మార్ట్‌ఫోన్ వాడకం – మొదటి అడుగులు",
    summary: "కాల్స్, మెసేజ్‌లు, కెమెరా, యాప్‌లు, భాష మార్పు – స్మార్ట్‌ఫోన్‌ను సులభంగా వాడటం.",
    sections: [
      sec("ప్రాథమికాలు", ["Settings → Language లో తెలుగు ఎంచుకుంటే ఫోన్ మెనూ తెలుగులో వస్తుంది.", "కాంటాక్ట్స్‌లో కుటుంబ సభ్యులు, ఆశా, సచివాలయం, 108 నంబర్లు సేవ్ చేసుకోండి.", "కెమెరాతో పత్రాల ఫోటో తీసి దాచుకోవచ్చు; ఫోటోలు స్పష్టంగా, వెలుతురులో తీయండి."]),
      sec("యాప్‌లు", ["యాప్‌లను Play Store నుంచి మాత్రమే ఇన్‌స్టాల్ చేయండి; లింక్ ద్వారా వచ్చిన APK ఫైళ్లు ఇన్‌స్టాల్ చేయకండి.", "యాప్ అడిగే అనుమతులు (కాంటాక్ట్స్, SMS, లొకేషన్) అవసరమైతేనే ఇవ్వండి."]),
      sec("ఫోన్ సంరక్షణ", ["స్క్రీన్ లాక్ (PIN / వేలిముద్ర) పెట్టుకోండి.", "Software update వచ్చినప్పుడు Wi-Fi లో అప్‌డేట్ చేయండి.", "బ్యాటరీ ఆదా కోసం బ్రైట్‌నెస్ తగ్గించండి, వాడని యాప్‌లు మూసేయండి."]),
    ],
    keywords: ["smartphone", "స్మార్ట్‌ఫోన్", "phone", "ఫోన్", "mobile", "app", "యాప్", "play store", "camera", "కెమెరా", "settings", "screen lock", "battery"],
  }),
  article({
    id: "digital-internet", category: "digital", title: "ఇంటర్నెట్ బేసిక్స్",
    summary: "మొబైల్ డేటా, Wi-Fi, బ్రౌజర్, సమాచారం వెతకడం, ఇమెయిల్ – ఇంటర్నెట్‌ను ఉపయోగకరంగా వాడటం.",
    sections: [
      sec("కనెక్ట్ అవ్వడం", ["మొబైల్ డేటా ఆన్ చేయండి లేదా నమ్మకమైన Wi-Fi కి కనెక్ట్ అవ్వండి.", "సిగ్నల్ తక్కువ ఉన్న కొండ ప్రాంతాల్లో – అవసరమైన సమాచారం సిగ్నల్ ఉన్నప్పుడే ఈ గ్రంథాలయంలో డౌన్‌లోడ్ చేసుకోండి."]),
      sec("సమాచారం వెతకడం", ["బ్రౌజర్‌లో (Chrome) స్పష్టమైన పదాలతో వెతకండి, ఉదా: 'PM KISAN status'.", "ప్రభుత్వ సమాచారం కోసం .gov.in లేదా .nic.in తో ముగిసే వెబ్‌సైట్లనే నమ్మండి.", "WhatsApp లో వచ్చే వార్తలను నమ్మే ముందు అధికారిక మూలంలో సరిచూసుకోండి."]),
      sec("ఇమెయిల్ & ఆన్‌లైన్ సేవలు", ["Gmail ఖాతా తెరిచి, పాస్‌వర్డ్‌ను రహస్యంగా ఉంచండి.", "సచివాలయ సేవలు, ఫలితాలు, దరఖాస్తుల స్థితి ఆన్‌లైన్‌లో చూడవచ్చు."]),
    ],
    keywords: ["internet", "ఇంటర్నెట్", "data", "డేటా", "wifi", "browser", "బ్రౌజర్", "google", "search", "వెతకడం", "email", "ఇమెయిల్", "gmail", "fake news", "whatsapp"],
  }),
  article({
    id: "digital-safety", category: "digital", title: "ఆన్‌లైన్ భద్రత",
    summary: "పాస్‌వర్డ్, OTP, వ్యక్తిగత సమాచారం, సోషల్ మీడియాలో జాగ్రత్తలు.",
    sections: [
      sec("రహస్యంగా ఉంచాల్సినవి", ["OTP, UPI PIN, ATM PIN, పాస్‌వర్డ్ – బ్యాంకు అధికారులు కూడా ఎప్పుడూ అడగరు.", "ఆధార్, బ్యాంక్ వివరాల ఫోటోలను తెలియని వారికి పంపకండి."]),
      sec("బలమైన పాస్‌వర్డ్", ["పేరు, పుట్టిన తేదీ కాకుండా అక్షరాలు, అంకెలు, గుర్తులు కలిపి పెట్టండి.", "ప్రతి ఖాతాకు వేరే పాస్‌వర్డ్; వీలైతే Two-step verification ఆన్ చేయండి."]),
      sec("సోషల్ మీడియా", ["ఇంటి చిరునామా, ప్రయాణ వివరాలు బహిరంగంగా పెట్టకండి.", "తెలియని వారి స్నేహ అభ్యర్థనలు, వీడియో కాల్స్ అంగీకరించకండి.", "పిల్లలు ఫోన్ వాడేటప్పుడు పెద్దలు గమనిస్తూ ఉండాలి."]),
    ],
    keywords: ["online safety", "ఆన్‌లైన్ భద్రత", "safety", "భద్రత", "password", "పాస్‌వర్డ్", "otp", "privacy", "social media", "facebook", "instagram", "whatsapp", "children"],
  }),
  article({
    id: "digital-payments", category: "digital", title: "డిజిటల్ చెల్లింపులు – UPI సురక్షితంగా",
    summary: "PhonePe, Google Pay, BHIM, Paytm వంటి UPI యాప్‌లతో డబ్బు పంపడం, తీసుకోవడం.",
    sections: [
      sec("మొదలుపెట్టడం", ["మీ బ్యాంకు ఖాతాకు లింక్ అయిన మొబైల్ నంబర్‌తోనే UPI యాప్ నమోదు చేయండి.", "UPI PIN (4 లేదా 6 అంకెలు) మీరే సెట్ చేసుకోండి; ఎవరికీ చెప్పకండి."]),
      sec("డబ్బు పంపేటప్పుడు", ["QR కోడ్ స్కాన్ చేసాక, స్క్రీన్‌పై వచ్చిన పేరు సరైనదేనా అని చూసి మాత్రమే PIN వేయండి.", "ముందు చిన్న మొత్తం పంపి సరిచూసుకోవడం మంచిది.", "లావాదేవీ SMS / స్క్రీన్‌షాట్ దాచుకోండి."]),
      sec("ముఖ్యమైన నియమం", ["డబ్బు తీసుకోవడానికి (receive) PIN అవసరం లేదు. 'డబ్బు పొందడానికి PIN వేయండి' అంటే అది మోసం.", "తప్పుగా డబ్బు పోతే వెంటనే యాప్‌లో Help / Report లో ఫిర్యాదు చేయండి, బ్యాంకుకు తెలియజేయండి, 1930 కు కాల్ చేయండి."]),
    ],
    keywords: ["upi", "digital payment", "డిజిటల్ చెల్లింపు", "phonepe", "gpay", "google pay", "paytm", "bhim", "qr", "pin", "money transfer", "డబ్బు పంపడం", "bank", "బ్యాంకు"],
  }),
  article({
    id: "digital-cyber", category: "digital", title: "సైబర్ నేరాల అవగాహన – మోసం జరిగితే ఏం చేయాలి",
    summary: "సాధారణ ఆన్‌లైన్ మోసాలను గుర్తించండి. మోసం జరిగితే వెంటనే 1930 కు కాల్ చేయండి.",
    sections: [
      sec("సాధారణ మోసాలు", ["'మీ KYC / ఖాతా బ్లాక్ అవుతుంది' అని వచ్చే కాల్స్, SMS లింకులు.", "లాటరీ, బహుమతి గెలిచారు – ముందుగా ఫీజు కట్టండి అనే మెసేజ్‌లు.", "డబ్బు తీసుకుని ఉద్యోగం ఇప్పిస్తామనే ప్రకటనలు, తక్షణ రుణ యాప్‌లు.", "పోలీసులు / CBI అని వీడియో కాల్‌లో 'డిజిటల్ అరెస్ట్' బెదిరింపు – ఏ ప్రభుత్వ సంస్థా వీడియో కాల్‌లో అరెస్ట్ చేయదు."]),
      sec("మోసం జరిగితే వెంటనే", ["1930 (సైబర్ క్రైమ్ హెల్ప్‌లైన్) కు కాల్ చేయండి – ఎంత త్వరగా చేస్తే డబ్బు ఆపే అవకాశం అంత ఎక్కువ.", "cybercrime.gov.in లో ఫిర్యాదు నమోదు చేయండి.", "బ్యాంకుకు కాల్ చేసి కార్డు / UPI ని బ్లాక్ చేయించండి.", "మెసేజ్‌లు, నంబర్లు, లావాదేవీల స్క్రీన్‌షాట్లు సాక్ష్యంగా దాచుకోండి."]),
      sec("అనుమానాస్పద కాల్స్", ["మోసపూరిత కాల్స్, మెసేజ్‌లను Sanchar Saathi పోర్టల్‌లోని Chakshu లో రిపోర్ట్ చేయవచ్చు.", "మీ పేరు మీద ఎన్ని SIM లు ఉన్నాయో కూడా Sanchar Saathi లో చూడవచ్చు."]),
    ],
    keywords: ["cyber", "సైబర్", "cybercrime", "fraud", "మోసం", "scam", "1930", "kyc", "lottery", "లాటరీ", "digital arrest", "డిజిటల్ అరెస్ట్", "loan app", "sanchar saathi", "chakshu", "complaint"],
    link: { label: "National Cyber Crime Reporting Portal", url: "https://cybercrime.gov.in/" },
  }),
];

// Smart categories: which topics of its shelf each article belongs to. Generated scheme and
// certificate articles are matched by their id prefix.
const ARTICLE_TOPICS = {
  "agri-paddy": ["cultivation"],
  "agri-millets-coffee": ["cultivation"],
  "agri-seeds-fertilizer": ["seeds", "fertilizer"],
  "agri-pests": ["pests"],
  "agri-soil-water": ["cultivation", "fertilizer"],
  "agri-schemes": ["cultivation"],
  "agri-natural-farming": ["natural", "fertilizer", "pests"],
  "edu-school": ["school"],
  "edu-scholarships": ["school", "career"],
  "edu-exams": ["exams"],
  "edu-tribal": ["school"],
  "edu-career": ["career"],
  "edu-platforms": ["digitalLearning"],
  "edu-telugu": ["telugu", "digitalLearning"],
  "job-resume": ["career"],
  "job-interview": ["career", "exams"],
  "job-skill-courses": ["career", "digitalLearning"],
  "health-awareness": ["awareness"],
  "health-emergency": ["firstAid", "hospital"],
  "health-first-aid": ["firstAid"],
  "health-maternal-child": ["maternal"],
  "health-nutrition-hygiene": ["nutrition", "awareness"],
  "health-phc": ["hospital"],
  "gov-documents": ["documents"],
  "service-identity": ["documents", "procedures"],
  "service-ration": ["welfare", "documents"],
  "service-land": ["documents", "procedures"],
  "service-meeseva": ["procedures"],
  "service-grievance": ["procedures", "welfare"],
  "local-district": ["history"],
  "local-mandals": ["history"],
  "local-offices": ["procedures", "welfare"],
  "local-culture": ["traditions", "arts"],
  "local-tourism": ["traditions"],
  "local-history": ["history"],
  "local-araku-coffee": ["forest"],
  "culture-languages": ["languages"],
  "culture-arts": ["arts"],
  "culture-forest": ["forest"],
  "job-computer-basics": ["internet", "smartphone"],
  "job-programming": ["internet"],
  "digital-smartphone": ["smartphone"],
  "digital-internet": ["internet"],
  "digital-safety": ["safety"],
  "digital-payments": ["payments"],
  "digital-cyber": ["cyber", "safety"],
};

function topicsFor(item) {
  if (ARTICLE_TOPICS[item.id]) return ARTICLE_TOPICS[item.id];
  if (item.id.startsWith("scheme-")) return ["schemes", "welfare"];
  if (item.id.startsWith("service-")) return ["certificates", "procedures"];
  if (item.id.startsWith("edu-course-")) return ["career"];
  return [];
}

export const KNOWLEDGE_ARTICLES = [
  ...agricultureArticles,
  ...educationArticles,
  ...healthArticles,
  ...schemeArticles,
  ...serviceArticles,
  ...localArticles,
  ...employmentArticles,
  ...addedArticles,
].map((item) => ({ ...item, topics: topicsFor(item) }));

// Images the library shows, cached for offline use when the library is downloaded.
export const LIBRARY_IMAGES = LIBRARY_CATEGORIES.map((category) => category.photo);

// Example questions shown under the search box.
export const SAMPLE_QUESTIONS = [
  "PM-KISAN పథకం గురించి చెప్పు",
  "పాము కాటుకు ప్రథమ చికిత్స ఏమిటి?",
  "కుల ధృవీకరణ పత్రానికి ఏ పత్రాలు కావాలి?",
  "వరి సాగులో ఎరువులు ఎలా వేయాలి?",
  "అల్లూరి జిల్లాలో పర్యాటక ప్రదేశాలు",
  "Resume ఎలా రాయాలి?",
  "జీవామృతం ఎలా తయారు చేయాలి?",
  "UPI తో డబ్బు సురక్షితంగా ఎలా పంపాలి?",
  "సైబర్ మోసం జరిగితే ఏం చేయాలి?",
];

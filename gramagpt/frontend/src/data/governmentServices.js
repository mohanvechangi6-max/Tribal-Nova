// Government Services hub content for Alluri Sitharama Raju district.
// Fees, timelines and rules change: every section points to the official portal, and the
// page reminds people to confirm at the Grama Sachivalayam / MeeSeva before applying.

const ask = (question) => `/assistant?q=${encodeURIComponent(question)}`;

export const PORTALS = {
  apGov: { label: "AP Government", url: "https://www.ap.gov.in/" },
  meeseva: { label: "AP MeeSeva", url: "https://ap.meeseva.gov.in/" },
  apSeva: { label: "AP Seva (GSWS)", url: "https://vswsonline.ap.gov.in/" },
  gsws: { label: "Grama / Ward Sachivalayam", url: "https://gramawardsachivalayam.ap.gov.in/" },
  district: { label: "Alluri District", url: "https://allurisitharamaraju.ap.gov.in/" },
  digilocker: { label: "DigiLocker", url: "https://www.digilocker.gov.in/" },
  cpgrams: { label: "CPGRAMS", url: "https://pgportal.gov.in/" },
  pgrs: { label: "AP PGRS (Meekosam)", url: "https://pgrs.ap.gov.in/" },
  uidai: { label: "UIDAI", url: "https://uidai.gov.in/" },
  myAadhaar: { label: "myAadhaar", url: "https://myaadhaar.uidai.gov.in/" },
  pan: { label: "Income Tax – Instant e-PAN", url: "https://www.incometax.gov.in/iec/foportal/" },
  voters: { label: "Voter Services (ECI)", url: "https://voters.eci.gov.in/" },
  voterSearch: { label: "Electoral Search", url: "https://electoralsearch.eci.gov.in/" },
  sarathi: { label: "Parivahan Sarathi", url: "https://sarathi.parivahan.gov.in/" },
  epds: { label: "AP Public Distribution System", url: "https://epdsap.ap.gov.in/" },
  crs: { label: "Civil Registration System", url: "https://crsorgi.gov.in/" },
  meebhoomi: { label: "AP MeeBhoomi", url: "https://meebhoomi.ap.gov.in/" },
  registration: { label: "AP Registration Department", url: "https://registration.ap.gov.in/" },
  apepdcl: { label: "APEPDCL", url: "https://www.apeasternpower.com/" },
  mylpg: { label: "My LPG", url: "https://www.mylpg.in/" },
  bbps: { label: "Bharat Connect (Bharat BillPay)", url: "https://www.bharat-connect.com/" },
  ncs: { label: "National Career Service", url: "https://www.ncs.gov.in/" },
  apssdc: { label: "APSSDC", url: "https://www.apssdc.in/" },
  apprenticeship: { label: "Apprenticeship India", url: "https://www.apprenticeshipindia.gov.in/" },
  eshram: { label: "e-Shram", url: "https://eshram.gov.in/" },
  apPolice: { label: "AP Police Citizen Services", url: "https://citizen.appolice.gov.in/" },
  cybercrime: { label: "National Cyber Crime Portal", url: "https://cybercrime.gov.in/" },
  echallan: { label: "e-Challan", url: "https://echallan.parivahan.gov.in/" },
  districtGrievance: { label: "Alluri District – Grievance Redressal", url: "https://allurisitharamaraju.ap.gov.in/grievance-redressal/" },
  districtOfficers: { label: "Alluri District – Who's Who", url: "https://allurisitharamaraju.ap.gov.in/about-district/whos-who" },
  districtServices: { label: "Alluri District – Citizen Services", url: "https://allurisitharamaraju.ap.gov.in/citizen-services/" },
};

export const SERVICES_INTRO =
  "అల్లూరి సీతారామరాజు జిల్లాలోని గ్రామీణ, గిరిజన ప్రజలు ప్రతి చిన్న పని కోసం ప్రభుత్వ కార్యాలయాలకు తిరగకుండా, తమ గ్రామం నుంచే అవసరమైన ప్రభుత్వ సేవల వివరాలు తెలుసుకుని దరఖాస్తు చేసుకునేందుకు ఈ విభాగం సహాయపడుతుంది.";

export const SERVICE_SECTIONS = [
  { key: "certificates", title: "Certificate Services", telugu: "ధృవీకరణ పత్రాలు", summary: "కుల, ఆదాయ, నివాస, జనన, మరణ, కుటుంబ ధృవీకరణ పత్రాల సేవలు.", photo: { src: "/images/schemes/pension.webp", alt: "ధృవీకరణ పత్రాల దరఖాస్తులు స్వీకరించే గ్రామ సచివాలయం", credit: {"author": "Hp0627", "license": "CC0", "source": "https://commons.wikimedia.org/wiki/File:Grama_Sachivalayam1.jpg"} } },
  { key: "identity", title: "Aadhaar & Identity", telugu: "గుర్తింపు సేవలు", summary: "Aadhaar నమోదు, అప్డేట్, PAN, ఓటర్ ID, డ్రైవింగ్ లైసెన్స్ సమాచారం.", photo: { src: "/images/gov-services/identity.webp", alt: "ఆధార్ సేవా కేంద్రం ముందు వరుసలో ప్రజలు", credit: {"author": "Suyash.dwivedi", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:AADHAAR_SEVA_KENDRA.jpg"} } },
  { key: "ration", title: "Ration Card Services", telugu: "రేషన్ కార్డు సేవలు", summary: "కొత్త రేషన్ కార్డు, సభ్యుల చేర్పు, తొలగింపు, వివరాల సవరణ.", photo: { src: "/images/services/schemes.webp", alt: "ప్రభుత్వ చౌక ధరల దుకాణం (రేషన్ షాపు)", credit: {"author": "Bhargav Vajinepali", "license": "CC0", "source": "https://commons.wikimedia.org/wiki/File:GOVERNMENT_RATION_SHOP_WYRA.jpg"} } },
  { key: "panchayat", title: "Village & Panchayat", telugu: "గ్రామ పంచాయతీ సేవలు", summary: "పన్నులు, అనుమతులు, పారిశుధ్యం, వీధి దీపాలు, నీటి సరఫరా, స్థానిక ఫిర్యాదులు.", photo: { src: "/images/gov-services/panchayat.webp", alt: "గిరిజన గ్రామంలో గ్రామసభ సమావేశం", credit: {"author": "Mendhalekha", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Gram_sabha_meeting_at_Mendha_Lekha.jpg"} } },
  { key: "land", title: "Land & Revenue", telugu: "భూమి & రెవెన్యూ", summary: "అడంగల్, 1-B, FMB, మ్యుటేషన్, పాస్‌బుక్, భూ సంబంధిత సేవలు.", photo: { src: "/images/services/agriculture.webp", alt: "ఎద్దులతో దున్నుతున్న వరి పొలం", credit: {"author": "Yann", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Ploughing_paddy_field_with_oxen,_Umaria_district,_MP,_India.jpg"} } },
  { key: "utility", title: "Utility Services", telugu: "బిల్లులు & కనెక్షన్లు", summary: "విద్యుత్, నీటి బిల్లులు, LPG, ఆస్తి పన్ను, ఇతర ప్రభుత్వ చెల్లింపులు.", photo: { src: "/images/schemes/pmuy.webp", alt: "LPG గ్యాస్ సిలిండర్ల పంపిణీ", credit: {"author": "Biswarup Ganguly", "license": "CC BY 3.0", "source": "https://commons.wikimedia.org/wiki/File:LPG_Distribution_-_Kalyani_Expressway_-_Kolkata_2017-03-31_1139.JPG"} } },
  { key: "employment", title: "Employment & Labour", telugu: "ఉపాధి సేవలు", summary: "ఉద్యోగ నమోదు, నైపుణ్య శిక్షణ, అప్రెంటిస్‌షిప్, కార్మిక సంక్షేమం.", photo: { src: "/images/services/jobs.webp", alt: "స్వయం ఉపాధి – ఉత్పత్తులు అమ్ముతున్న మహిళా సంఘం", credit: {"author": "Gavaskar.tk", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Self_help_group_selling_goods.JPG"} } },
  { key: "police", title: "Police & Safety", telugu: "పోలీస్ సేవలు", summary: "ఆన్‌లైన్ ఫిర్యాదు, FIR స్థితి, సైబర్ క్రైమ్, e-Challan, అత్యవసర నంబర్లు.", photo: { src: "/images/gov-services/police.webp", alt: "అడ్డతీగల పోలీస్ స్టేషన్", credit: {"author": "Saiphani02", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Addateegala_new_police_station.jpg"} } },
  { key: "grievance", title: "Grievance Redressal", telugu: "ప్రజా ఫిర్యాదులు", summary: "నీరు, విద్యుత్, రోడ్లు, పెన్షన్, రేషన్ సమస్యలను ఫోటోతో నమోదు చేసి స్థితి తెలుసుకోండి.", photo: { src: "/images/gov-services/grievance.webp", alt: "గ్రామసభలో అధికారులకు సమస్యలు చెబుతున్న ప్రజలు", credit: {"author": "Shamlataland", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Gram_Sabha.jpg"} } },
  { key: "district", title: "Alluri District Services", telugu: "అల్లూరి జిల్లా ప్రత్యేకం", summary: "జిల్లా సచివాలయాలు, శాఖల వారీ సేవలు, అధికారుల సంప్రదింపు వివరాలు.", photo: { src: "/images/services/map.webp", alt: "గాలికొండ వ్యూ పాయింట్ నుంచి అరకు లోయ", credit: {"author": "Pratishkhedekar", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Araku_Valley_from_Galikonda_View_Point_01.jpg"} } },
  { key: "portals", title: "Official Portals", telugu: "అధికారిక పోర్టల్స్", summary: "MeeSeva, AP Seva, GSWS, DigiLocker, CPGRAMS — అన్నీ ఒకే చోట.", photo: { src: "/images/gov-services/portals.webp", alt: "గ్రామ పాఠశాలలోని కంప్యూటర్ ల్యాబ్", credit: {"author": "రవిచంద్ర", "license": "CC BY 3.0", "source": "https://commons.wikimedia.org/wiki/File:Muchivolu_lab2.jpg"} } },
];

/* ---------------- Certificates ---------------- */

export const CERTIFICATE_FIELD_NOTE =
  "ఫీజు, సమయం సేవను బట్టి మారతాయి. దరఖాస్తు సమయంలో గ్రామ సచివాలయం / మీసేవ కేంద్రంలో లేదా అధికారిక పోర్టల్‌లో ప్రకటించిన వివరాలనే నమ్మండి.";

const SACHIVALAYAM_PROCESS = [
  "గ్రామ / వార్డు సచివాలయం లేదా మీసేవ కేంద్రంలో దరఖాస్తు ఇవ్వండి (కొన్ని సేవలు AP Seva పోర్టల్‌లో ఆన్‌లైన్‌లో కూడా).",
  "అవసరమైన పత్రాల కాపీలు జత చేసి, రసీదు (Application / Transaction ID) తీసుకోండి.",
  "రెవెన్యూ సిబ్బంది (VRO / RI) విచారణ తర్వాత తహసీల్దార్ ఆమోదిస్తారు.",
  "ఆమోదం తర్వాత సచివాలయం / మీసేవలో లేదా ఆన్‌లైన్‌లో పత్రం పొందండి.",
];
const TRACK_ONLINE = "రసీదులోని Application / Transaction ID తో AP Seva లేదా MeeSeva పోర్టల్‌లో దరఖాస్తు స్థితి చూడవచ్చు.";

export const CERTIFICATES = [
  {
    key: "caste", name: "Caste Certificate", telugu: "కుల ధృవీకరణ పత్రం",
    description: "విద్య, ఉద్యోగాలు, రిజర్వేషన్లు, సంక్షేమ పథకాల కోసం వ్యక్తి కులాన్ని ధృవీకరించే పత్రం.",
    eligibility: ["ఆంధ్రప్రదేశ్ నివాసి", "SC / ST / BC వర్గాలకు చెందినవారు"],
    documents: ["Aadhaar కార్డు", "దరఖాస్తు ఫారం, ఫోటో", "తల్లిదండ్రుల / కుటుంబ కుల ఆధారం (పాత సర్టిఫికెట్, పాఠశాల రికార్డులు)", "నివాస ఆధారం"],
    process: SACHIVALAYAM_PROCESS, website: PORTALS.apSeva, tracking: TRACK_ONLINE,
  },
  {
    key: "income", name: "Income Certificate", telugu: "ఆదాయ ధృవీకరణ పత్రం",
    description: "కుటుంబ వార్షిక ఆదాయాన్ని ధృవీకరిస్తుంది. స్కాలర్‌షిప్స్, ఫీజు రీయింబర్స్‌మెంట్, సంక్షేమ పథకాలకు అవసరం.",
    eligibility: ["ఆంధ్రప్రదేశ్ నివాసి ఎవరైనా"],
    documents: ["Aadhaar కార్డు", "రేషన్ / రైస్ కార్డు", "ఆదాయ వివరాలు (జీతం సర్టిఫికెట్ / స్వీయ ప్రకటన)", "ఫోటో"],
    process: SACHIVALAYAM_PROCESS, website: PORTALS.apSeva, tracking: TRACK_ONLINE,
  },
  {
    key: "residence", name: "Residence Certificate", telugu: "నివాస ధృవీకరణ పత్రం",
    description: "వ్యక్తి ఒక ప్రాంతంలో నివసిస్తున్నారని ధృవీకరిస్తుంది. విద్యా ప్రవేశాలు, ఉద్యోగాలకు అవసరం.",
    eligibility: ["దరఖాస్తు చేసిన ప్రాంతంలో నివసిస్తున్నవారు"],
    documents: ["Aadhaar కార్డు", "చిరునామా ఆధారం (రేషన్ కార్డు, విద్యుత్ బిల్లు, ఇంటి పన్ను రసీదు)", "ఫోటో"],
    process: SACHIVALAYAM_PROCESS, website: PORTALS.apSeva, tracking: TRACK_ONLINE,
  },
  {
    key: "birth", name: "Birth Certificate", telugu: "జనన ధృవీకరణ పత్రం",
    description: "జననాన్ని నమోదు చేసిన తర్వాత పంచాయతీ / మున్సిపాలిటీ ఇచ్చే అధికారిక పత్రం. వయస్సు, గుర్తింపుకు ప్రాథమిక ఆధారం.",
    eligibility: ["బిడ్డ తల్లిదండ్రులు / సంరక్షకులు", "జననం జరిగిన 21 రోజుల్లో నమోదు చేయడం ఉత్తమం; ఆలస్యమైతే అదనపు ప్రక్రియ ఉంటుంది"],
    documents: ["ఆసుపత్రి జనన నివేదిక / డిశ్చార్జ్ సమ్మరీ", "తల్లిదండ్రుల Aadhaar", "చిరునామా ఆధారం"],
    process: ["జననం జరిగిన ప్రాంత గ్రామ పంచాయతీ / సచివాలయంలో నమోదు చేయండి (ఆసుపత్రి జననాలను ఆసుపత్రి కూడా నమోదు చేస్తుంది).", "నమోదు తర్వాత పంచాయతీ కార్యదర్శి / రిజిస్ట్రార్ నుంచి సర్టిఫికెట్ పొందండి.", "Civil Registration System (CRS) పోర్టల్‌లో కూడా వివరాలు చూడవచ్చు."],
    website: PORTALS.crs, tracking: "నమోదు సంఖ్యతో పంచాయతీ / CRS పోర్టల్‌లో చూడవచ్చు.",
  },
  {
    key: "death", name: "Death Certificate", telugu: "మరణ ధృవీకరణ పత్రం",
    description: "మరణాన్ని నమోదు చేసిన తర్వాత ఇచ్చే అధికారిక పత్రం. ఆస్తి బదిలీ, బీమా, పెన్షన్, కుటుంబ సర్టిఫికెట్‌కు అవసరం.",
    eligibility: ["మరణించిన వ్యక్తి కుటుంబ సభ్యులు", "మరణం జరిగిన 21 రోజుల్లో నమోదు చేయడం ఉత్తమం"],
    documents: ["ఆసుపత్రి / వైద్యుని మరణ నివేదిక (ఉంటే)", "మరణించిన వ్యక్తి Aadhaar", "దరఖాస్తుదారు గుర్తింపు కార్డు"],
    process: ["మరణం జరిగిన ప్రాంత గ్రామ పంచాయతీ / సచివాలయంలో నమోదు చేయండి.", "నమోదు తర్వాత రిజిస్ట్రార్ నుంచి సర్టిఫికెట్ పొందండి."],
    website: PORTALS.crs, tracking: "నమోదు సంఖ్యతో పంచాయతీ / CRS పోర్టల్‌లో చూడవచ్చు.",
  },
  {
    key: "family", name: "Family Member Certificate", telugu: "కుటుంబ సభ్యుల ధృవీకరణ పత్రం",
    description: "మరణించిన వ్యక్తి కుటుంబ సభ్యుల వివరాలను ధృవీకరిస్తుంది. బీమా, పెన్షన్, బ్యాంక్ ఖాతాల బదిలీకి అవసరం.",
    eligibility: ["మరణించిన వ్యక్తి కుటుంబ సభ్యులు"],
    documents: ["మరణ ధృవీకరణ పత్రం", "కుటుంబ సభ్యులందరి Aadhaar", "రేషన్ / రైస్ కార్డు", "దరఖాస్తు ఫారం"],
    process: SACHIVALAYAM_PROCESS, website: PORTALS.apSeva, tracking: TRACK_ONLINE,
  },
  {
    key: "ews", name: "EWS Certificate", telugu: "ఆర్థికంగా బలహీన వర్గాల పత్రం",
    description: "SC / ST / BC రిజర్వేషన్ లేని, ఆర్థికంగా బలహీనమైన కుటుంబాలకు 10% EWS రిజర్వేషన్ కోసం.",
    eligibility: ["SC / ST / BC రిజర్వేషన్ పరిధిలో లేనివారు", "కుటుంబ వార్షిక ఆదాయం, ఆస్తులు ప్రభుత్వం నిర్ణయించిన పరిమితుల్లో ఉండాలి (కేంద్ర ప్రమాణం: ₹8 లక్షల లోపు)"],
    documents: ["Aadhaar కార్డు", "ఆదాయ, ఆస్తుల స్వీయ ప్రకటన", "కుల / సామాజిక వర్గ ఆధారం", "ఫోటో"],
    process: SACHIVALAYAM_PROCESS, website: PORTALS.apSeva, tracking: TRACK_ONLINE,
  },
  {
    key: "ncl", name: "Non-Creamy Layer", telugu: "నాన్-క్రీమీ లేయర్ పత్రం",
    description: "BC / OBC వర్గాల వారు క్రీమీ లేయర్‌లో లేరని ధృవీకరిస్తుంది. కేంద్ర ప్రభుత్వ ఉద్యోగాలు, ప్రవేశాల్లో OBC రిజర్వేషన్‌కు అవసరం.",
    eligibility: ["వర్తించే BC / OBC వర్గాలవారు", "కుటుంబ ఆదాయం క్రీమీ లేయర్ పరిమితి కంటే తక్కువ (కేంద్ర ప్రమాణం: ₹8 లక్షలు / సంవత్సరం)"],
    documents: ["కుల ధృవీకరణ పత్రం", "ఆదాయ వివరాలు", "Aadhaar కార్డు"],
    process: SACHIVALAYAM_PROCESS, website: PORTALS.apSeva, tracking: TRACK_ONLINE,
  },
  {
    key: "integrated", name: "Integrated Certificate", telugu: "ఇంటిగ్రేటెడ్ సర్టిఫికెట్",
    description: "కులం, నివాసం, పుట్టిన తేదీ వంటి వివరాలు ఒకే పత్రంలో. విద్యార్థులకు తరచుగా అవసరం.",
    eligibility: ["ఆంధ్రప్రదేశ్ నివాసి"],
    documents: ["Aadhaar కార్డు", "పుట్టిన తేదీ ఆధారం (జనన పత్రం / పాఠశాల రికార్డు)", "కుల ఆధారం", "నివాస ఆధారం", "ఫోటో"],
    process: SACHIVALAYAM_PROCESS, website: PORTALS.apSeva, tracking: TRACK_ONLINE,
  },
  {
    key: "ror1b", name: "ROR-1B", telugu: "భూమి హక్కుల రికార్డు",
    description: "భూమి యజమాని పేరు, సర్వే నంబర్, విస్తీర్ణం వంటి హక్కుల రికార్డు (Record of Rights).",
    eligibility: ["భూ యజమానులు లేదా సమాచారం కావలసిన ఎవరైనా (చూడటానికి)"],
    documents: ["సర్వే నంబర్ / ఖాతా నంబర్", "ధృవీకరించిన కాపీ కోసం Aadhaar"],
    process: ["MeeBhoomi పోర్టల్‌లో జిల్లా, మండలం, గ్రామం, సర్వే నంబర్ ఎంచుకుని చూడండి.", "ధృవీకరించిన (certified) కాపీ కోసం మీసేవ / సచివాలయంలో దరఖాస్తు చేయండి."],
    website: PORTALS.meebhoomi, tracking: "ధృవీకరించిన కాపీ దరఖాస్తు స్థితి మీసేవ రసీదు నంబర్‌తో.",
  },
];

/* ---------------- Aadhaar & Identity ---------------- */

export const IDENTITY_SERVICES = [
  { name: "Aadhaar Enrolment", detail: "కొత్త ఆధార్ నమోదు — ఆధార్ సేవా కేంద్రం / నమోదు కేంద్రంలో. నమోదు ఉచితం.", link: PORTALS.uidai },
  { name: "Aadhaar Update", detail: "పేరు, చిరునామా, పుట్టిన తేదీ సవరణ. చిరునామా వంటి కొన్ని మార్పులు ఆన్‌లైన్‌లో, మిగతావి కేంద్రంలో.", link: PORTALS.myAadhaar },
  { name: "Mobile Number Update", detail: "ఆధార్‌కు మొబైల్ నంబర్ జోడింపు / మార్పు — వేలిముద్రతో ఆధార్ కేంద్రంలో మాత్రమే.", link: PORTALS.uidai },
  { name: "Aadhaar Download", detail: "రిజిస్టర్డ్ మొబైల్‌కు వచ్చే OTP తో e-Aadhaar డౌన్‌లోడ్.", link: PORTALS.myAadhaar },
  { name: "PVC Aadhaar", detail: "PVC ఆధార్ కార్డును ఆన్‌లైన్‌లో ఆర్డర్ చేస్తే పోస్ట్ ద్వారా వస్తుంది.", link: PORTALS.myAadhaar },
  { name: "PAN Card", detail: "ఆధార్‌తో Instant e-PAN, కొత్త PAN / సవరణ.", link: PORTALS.pan },
  { name: "Voter ID", detail: "కొత్త ఓటరు నమోదు (Form 6), వివరాల సవరణ (Form 8).", link: PORTALS.voters },
  { name: "Voter Search", detail: "ఓటరు జాబితాలో మీ పేరు, పోలింగ్ కేంద్రం వెతకండి.", link: PORTALS.voterSearch },
  { name: "Driving Licence", detail: "లెర్నర్ లైసెన్స్, డ్రైవింగ్ లైసెన్స్, రెన్యువల్ సేవల సమాచారం.", link: PORTALS.sarathi },
];

/* ---------------- Ration ---------------- */

export const RATION_SERVICES = [
  "New Ration Card Application – కొత్త రేషన్ / రైస్ కార్డు",
  "Member Addition – కుటుంబ సభ్యుల చేర్పు",
  "Member Deletion – సభ్యుల తొలగింపు",
  "Address Change – చిరునామా మార్పు",
  "Family Details Correction – కుటుంబ వివరాల సవరణ",
  "Aadhaar Seeding Status – ఆధార్ అనుసంధానం స్థితి",
  "Ration Distribution Information – నెలవారీ పంపిణీ వివరాలు",
  "Fair Price Shop Details – చౌక ధరల దుకాణం వివరాలు",
  "Ration Card Status – కార్డు దరఖాస్తు స్థితి",
];
export const RATION_DOCUMENTS = ["కుటుంబ సభ్యులందరి Aadhaar", "కుటుంబ వివరాలు", "చిరునామా ఆధారం", "అవసరాన్ని బట్టి ఇతర పత్రాలు (వివాహ / జనన / మరణ పత్రం)"];
export const RATION_PROCESS = "దరఖాస్తులు గ్రామ / వార్డు సచివాలయంలో ఇవ్వండి. కార్డు స్థితి, పంపిణీ వివరాలు AP PDS పోర్టల్‌లో చూడవచ్చు.";

/* ---------------- Village & Panchayat ---------------- */

// complaint: opens the app's complaint form with this category / title prefilled.
export const PANCHAYAT_SERVICES = [
  { name: "House Tax", telugu: "ఇంటి పన్ను చెల్లింపు", where: "గ్రామ పంచాయతీ / సచివాలయం" },
  { name: "Water Tax", telugu: "నీటి పన్ను", where: "గ్రామ పంచాయతీ" },
  { name: "Trade Licence", telugu: "వ్యాపార అనుమతి", where: "గ్రామ పంచాయతీ కార్యదర్శి" },
  { name: "Building Permission", telugu: "భవన నిర్మాణ అనుమతి", where: "గ్రామ పంచాయతీ / సచివాలయం" },
  { name: "Birth Registration", telugu: "జనన నమోదు", where: "గ్రామ పంచాయతీ", link: PORTALS.crs },
  { name: "Death Registration", telugu: "మరణ నమోదు", where: "గ్రామ పంచాయతీ", link: PORTALS.crs },
  { name: "Sanitation Complaints", telugu: "పారిశుధ్య ఫిర్యాదులు", complaint: { category: "sanitation", title: "పారిశుధ్య సమస్య" } },
  { name: "Drinking Water Complaints", telugu: "తాగునీటి సమస్యలు", complaint: { category: "water", title: "తాగునీటి సమస్య" } },
  { name: "Street Light Complaints", telugu: "వీధి దీపాల సమస్యలు", complaint: { category: "electricity", title: "వీధి దీపం పనిచేయడం లేదు" } },
  { name: "Drainage Complaints", telugu: "డ్రైనేజీ సమస్యలు", complaint: { category: "sanitation", title: "డ్రైనేజీ సమస్య" } },
  { name: "Village Development", telugu: "గ్రామ అభివృద్ధి సమాచారం", to: "/projects" },
];

/* ---------------- Land & Revenue ---------------- */

export const LAND_SERVICES = [
  { name: "Adangal", use: "సాగు మరియు భూమి వివరాలు (పహాణీ)", link: PORTALS.meebhoomi },
  { name: "ROR 1-B", use: "భూమి హక్కుల రికార్డు", link: PORTALS.meebhoomi },
  { name: "FMB", use: "Field Measurement Book – సర్వే నంబర్ పటం", link: PORTALS.meebhoomi },
  { name: "Mutation", use: "భూమి యాజమాన్య మార్పు (కొనుగోలు, వారసత్వం)", link: PORTALS.meeseva },
  { name: "Pattadar Passbook", use: "పట్టాదారు పాస్‌బుక్", link: PORTALS.meeseva },
  { name: "Land Survey", use: "భూమి సర్వే / హద్దుల కొలత దరఖాస్తు", link: PORTALS.meeseva },
  { name: "Land Disputes", use: "భూ వివాదాల ఫిర్యాదులు — తహసీల్దార్ కార్యాలయం / PGRS", link: PORTALS.pgrs },
  { name: "Encumbrance Certificate", use: "ఆస్తిపై జరిగిన రిజిస్ట్రేషన్ లావాదేవీల వివరాలు (EC)", link: PORTALS.registration },
  { name: "Registration", use: "ఆస్తి రిజిస్ట్రేషన్ సేవలు, స్లాట్ బుకింగ్", link: PORTALS.registration },
  { name: "Land Map", use: "గ్రామ భూముల పటం", link: PORTALS.meebhoomi },
];
export const LAND_NOTE =
  "భూమి రికార్డులు చూసేటప్పుడు అధికారిక పోర్టల్స్ / కార్యాలయాల రికార్డులనే ఉపయోగించండి. వెబ్‌సైట్‌లో కనిపించే సమాచారం ఒక్కటే యాజమాన్యానికి తుది చట్టపరమైన రుజువు కాదు.";

/* ---------------- Utility ---------------- */

export const UTILITY_SERVICES = [
  { name: "Electricity Bill Payment", detail: "APEPDCL వెబ్‌సైట్ / యాప్, UPI, Bharat BillPay ద్వారా.", link: PORTALS.apepdcl },
  { name: "New Electricity Connection", detail: "కొత్త సర్వీస్ కనెక్షన్ దరఖాస్తు — APEPDCL / సచివాలయం.", link: PORTALS.apepdcl },
  { name: "Electricity Complaint", detail: "విద్యుత్ అంతరాయం, ప్రమాదకర తీగలు — APEPDCL టోల్ ఫ్రీ 1912.", link: PORTALS.apepdcl },
  { name: "Meter Reading Complaint", detail: "తప్పు మీటర్ రీడింగ్ / బిల్లు — సెక్షన్ కార్యాలయం లేదా 1912.", link: PORTALS.apepdcl },
  { name: "Water Bill Payment", detail: "గ్రామ పంచాయతీ / సచివాలయంలో నీటి పన్ను చెల్లింపు." },
  { name: "Water Connection Application", detail: "కొత్త నల్లా కనెక్షన్ — గ్రామ పంచాయతీకి దరఖాస్తు." },
  { name: "LPG Connection Information", detail: "కొత్త LPG కనెక్షన్ — మీ ప్రాంత గ్యాస్ డిస్ట్రిబ్యూటర్.", link: PORTALS.mylpg },
  { name: "LPG Booking Information", detail: "IVRS, SMS, WhatsApp, యాప్ ద్వారా సిలిండర్ బుకింగ్.", link: PORTALS.mylpg },
  { name: "Gas Subsidy Status", detail: "బ్యాంక్ ఖాతాకు జమ అయిన LPG సబ్సిడీ స్థితి.", link: PORTALS.mylpg },
  { name: "Property Tax Payment", detail: "గ్రామాల్లో ఇంటి పన్ను గ్రామ పంచాయతీలో చెల్లించాలి." },
  { name: "Municipal Service Payments", detail: "పట్టణ ప్రాంతాల్లో మున్సిపాలిటీ సేవల చెల్లింపులు — Bharat BillPay ద్వారా కూడా.", link: PORTALS.bbps },
];

/* ---------------- Employment & Labour ---------------- */

export const EMPLOYMENT_SERVICES = [
  { name: "Employment Registration", detail: "ఉద్యోగార్థిగా నమోదు, ఉద్యోగ మేళాల సమాచారం.", link: PORTALS.ncs },
  { name: "Job Notifications", detail: "ప్రభుత్వ, ప్రైవేట్ ఉద్యోగ ప్రకటనలు.", link: PORTALS.ncs },
  { name: "Skill Development Training", detail: "ఉచిత నైపుణ్య శిక్షణ, ప్లేస్‌మెంట్ డ్రైవ్‌లు.", link: PORTALS.apssdc },
  { name: "Apprenticeship Registration", detail: "ITI, డిప్లొమా, డిగ్రీ విద్యార్థులకు స్టైపెండ్‌తో అప్రెంటిస్‌షిప్.", link: PORTALS.apprenticeship },
  { name: "Labour Card (e-Shram)", detail: "అసంఘటిత కార్మికులకు e-Shram కార్డు నమోదు.", link: PORTALS.eshram },
  { name: "Building Workers Welfare", detail: "భవన నిర్మాణ కార్మికుల సంక్షేమ బోర్డు సేవలు — మండల కార్మిక శాఖ కార్యాలయం / సచివాలయం." },
  { name: "Unemployment Support Information", detail: "ప్రస్తుతం అమలులో ఉన్న నిరుద్యోగ సహాయ పథకాల వివరాలకు సచివాలయం / అధికారిక ప్రకటనలను చూడండి." },
  { name: "Job Application Guidance", detail: "Resume, దరఖాస్తు ఫారం, ఇంటర్వ్యూ సన్నద్ధతకు AI సహాయకుడిని అడగండి.", ask: ask("ప్రభుత్వ ఉద్యోగ దరఖాస్తు ఫారం ఎలా నింపాలి? ఏ పత్రాలు సిద్ధంగా ఉంచుకోవాలి? తెలుగులో వివరించండి.") },
  { name: "Self Employment Registration", detail: "Udyam నమోదు, స్వయం ఉపాధి రుణాలు — సచివాలయం / బ్యాంక్ ద్వారా సమాచారం.", to: "/schemes" },
];

/* ---------------- Police & Safety ---------------- */

export const POLICE_SERVICES = [
  { name: "Online Complaint", detail: "పోలీస్ స్టేషన్‌కు వెళ్లకుండా ఆన్‌లైన్‌లో ఫిర్యాదు.", link: PORTALS.apPolice },
  { name: "FIR Status / FIR Copy", detail: "FIR స్థితి, కాపీ డౌన్‌లోడ్.", link: PORTALS.apPolice },
  { name: "Lost Document Report", detail: "పోయిన పత్రాలు / వస్తువుల నివేదిక.", link: PORTALS.apPolice },
  { name: "Missing Person Information", detail: "తప్పిపోయిన వ్యక్తుల సమాచారం.", link: PORTALS.apPolice },
  { name: "Police Verification", detail: "ఉద్యోగం, అద్దె, పాస్‌పోర్ట్ కోసం పోలీస్ వెరిఫికేషన్ సమాచారం.", link: PORTALS.apPolice },
  { name: "Traffic e-Challan", detail: "వాహన చలాన్ల వివరాలు, ఆన్‌లైన్ చెల్లింపు.", link: PORTALS.echallan },
  { name: "Women Safety Complaints", detail: "మహిళల భద్రత సమస్యలు — 112 / 1091 కు కాల్ చేయండి లేదా సమీప పోలీస్ స్టేషన్.", link: PORTALS.apPolice },
  { name: "Cyber Crime Complaints", detail: "ఆన్‌లైన్ మోసం, సోషల్ మీడియా వేధింపులు — వెంటనే 1930 కు కాల్ చేయండి.", link: PORTALS.cybercrime },
];
export const EMERGENCY_NUMBERS = [
  { number: "112", label: "Emergency / Police", telugu: "అత్యవసరం / పోలీస్" },
  { number: "1091", label: "Women Helpline", telugu: "మహిళా హెల్ప్‌లైన్" },
  { number: "1098", label: "Child Helpline", telugu: "చైల్డ్ హెల్ప్‌లైన్" },
  { number: "1930", label: "Cyber Financial Fraud", telugu: "సైబర్ ఆర్థిక మోసం" },
];

/* ---------------- Grievance ---------------- */

// category: the app's complaint category the grievance is filed under.
export const GRIEVANCE_CATEGORIES = [
  { key: "water", name: "Drinking Water Problems", telugu: "తాగునీటి సమస్యలు", category: "water" },
  { key: "electricity", name: "Electricity Problems", telugu: "విద్యుత్ సమస్యలు", category: "electricity" },
  { key: "roads", name: "Road Problems", telugu: "రోడ్ల సమస్యలు", category: "roads" },
  { key: "drainage", name: "Drainage Problems", telugu: "డ్రైనేజీ సమస్యలు", category: "sanitation" },
  { key: "pension", name: "Pension Not Received", telugu: "పెన్షన్ అందలేదు", category: "other" },
  { key: "ration", name: "Ration Not Received", telugu: "రేషన్ అందలేదు", category: "other" },
  { key: "land", name: "Land Disputes", telugu: "భూ వివాదాలు", category: "other" },
  { key: "school", name: "School Problems", telugu: "పాఠశాల సమస్యలు", category: "education" },
  { key: "hospital", name: "Hospital Problems", telugu: "ఆసుపత్రి సమస్యలు", category: "health" },
  { key: "staff", name: "Government Staff Complaints", telugu: "ప్రభుత్వ సిబ్బందిపై ఫిర్యాదులు", category: "other" },
];
export const GRIEVANCE_FORM_FIELDS = [
  "పౌరుని పేరు, మొబైల్ నంబర్ (మీ ఖాతా నుంచి)",
  "జిల్లా, మండలం, గ్రామం (గ్రామం ఎంపిక)",
  "ఫిర్యాదు విభాగం",
  "ఫిర్యాదు వివరణ",
  "ఫోటో అప్‌లోడ్",
  "స్థలం వివరాలు (Location)",
];
export const GRIEVANCE_AFTER = [
  "ఫిర్యాదు సంఖ్య (Ticket ID)",
  "నమోదు తేదీ",
  "ప్రస్తుత స్థితి (Submitted → Under review → In progress → Resolved)",
  "సిబ్బంది ఇచ్చిన పరిష్కార వివరాలు / గమనికలు",
];

/* ---------------- Alluri district ---------------- */

export const DISTRICT_STATS = {
  source: { label: "Alluri District – SGSW Department", url: "https://allurisitharamaraju.ap.gov.in/sgsw-department/" },
  asOf: "27.05.2026",
  items: [
    { value: "11", label: "మండలాలు" },
    { value: "212", label: "గ్రామ సచివాలయాలు" },
    { value: "430", label: "గ్రామ పంచాయతీలు" },
    { value: "1,763", label: "సచివాలయ సిబ్బంది" },
    { value: "1,96,197", label: "కుటుంబాలు" },
  ],
};
export const DISTRICT_DEPARTMENTS = [
  { department: "Revenue", services: "ఆదాయ, కుల, నివాస ధృవీకరణ పత్రాలు" },
  { department: "Agriculture", services: "విత్తనాలు, రైతు సేవలు", to: "/agriculture" },
  { department: "Tribal Welfare (ITDA)", services: "గిరిజన ధృవీకరణ, సంక్షేమ సేవలు" },
  { department: "Health", services: "ఆరోగ్య సేవలు, వైద్య సహాయం", to: "/health" },
  { department: "Education", services: "పాఠశాల, విద్యార్థి సేవలు", to: "/education" },
  { department: "Panchayat Raj", services: "గ్రామ అభివృద్ధి" },
  { department: "Civil Supplies", services: "రేషన్ సేవలు" },
  { department: "Housing", services: "గృహ దరఖాస్తులు", to: "/schemes" },
  { department: "Electricity (APEPDCL)", services: "విద్యుత్ ఫిర్యాదులు" },
  { department: "Women & Child Welfare", services: "మహిళా, శిశు సేవలు" },
];

/* ---------------- Official portals ---------------- */

export const OFFICIAL_PORTALS = [
  { portal: PORTALS.apGov, use: "రాష్ట్ర ప్రభుత్వ సమాచారం" },
  { portal: PORTALS.meeseva, use: "రెవెన్యూ, పోలీస్, ఆరోగ్యం, విద్యుత్, రిజిస్ట్రేషన్ వంటి శాఖల పౌర సేవలు" },
  { portal: PORTALS.apSeva, use: "గ్రామ / వార్డు సచివాలయ సేవల దరఖాస్తు, స్థితి" },
  { portal: PORTALS.gsws, use: "గ్రామ సచివాలయ శాఖ సమాచారం" },
  { portal: PORTALS.district, use: "అల్లూరి జిల్లా సమాచారం, అధికారులు, ప్రకటనలు" },
  { portal: PORTALS.digilocker, use: "Aadhaar, సర్టిఫికెట్లు, మార్క్స్ మెమోల డిజిటల్ కాపీలు" },
  { portal: PORTALS.pgrs, use: "రాష్ట్ర ప్రజా ఫిర్యాదుల పరిష్కార వ్యవస్థ" },
  { portal: PORTALS.cpgrams, use: "కేంద్ర ప్రభుత్వ శాఖలపై ఫిర్యాదులు" },
];

/* ---------------- AI questions ---------------- */

export const SECTION_QUESTIONS = {
  certificates: ask("కుల ధృవీకరణ పత్రానికి ఏ పత్రాలు కావాలి? సచివాలయంలో ఎలా దరఖాస్తు చేయాలి? తెలుగులో చెప్పండి."),
  identity: ask("ఆధార్‌లో చిరునామా ఆన్‌లైన్‌లో ఎలా మార్చాలి? దశల వారీగా తెలుగులో చెప్పండి."),
  ration: ask("రేషన్ కార్డులో కొత్త సభ్యుడిని (పుట్టిన బిడ్డను) ఎలా చేర్చాలి? ఏ పత్రాలు కావాలి?"),
  panchayat: ask("గ్రామంలో ఇల్లు కట్టడానికి పంచాయతీ అనుమతి ఎలా తీసుకోవాలి?"),
  land: ask("MeeBhoomi లో అడంగల్, 1-B ఎలా చూడాలి? తెలుగులో వివరించండి."),
  utility: ask("కొత్త విద్యుత్ కనెక్షన్ కోసం ఎలా దరఖాస్తు చేయాలి? ఏ పత్రాలు కావాలి?"),
  employment: ask("ITI పూర్తి చేశాను. అప్రెంటిస్‌షిప్‌కు ఎలా నమోదు చేసుకోవాలి?"),
  police: ask("ఆన్‌లైన్‌లో డబ్బు మోసపోతే వెంటనే ఏమి చేయాలి? తెలుగులో చెప్పండి."),
};

// Header photo for the hub (null = no photo).
export const HEADER_PHOTO = {
  src: "/images/gov-services/header.webp",
  alt: "తుళ్లూరు గ్రామ సచివాలయం",
  credit: { author: "Kvr.lohith", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Village_secretariat,_Thullur.jpg" },
};

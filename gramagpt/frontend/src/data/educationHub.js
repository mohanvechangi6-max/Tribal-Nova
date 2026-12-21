// Content for the Education Hub page (Telugu with English course and exam names).
// Links point only to official or government portals. Dates, fees, eligibility and
// syllabi change every year: students must confirm on the official website.

export const HUB_INTRO =
  "అల్లూరి సీతారామరాజు జిల్లాలోని గిరిజన గ్రామాల విద్యార్థులు, పాఠశాల పిల్లలు, కాలేజీ విద్యార్థులు, నిరుద్యోగ యువత కోసం Digital Education Center. ప్రతి గ్రామ విద్యార్థికి నాణ్యమైన విద్య, ఉచిత అభ్యాస వనరులు, స్కాలర్‌షిప్స్, ఉద్యోగ మార్గదర్శకం అందించడం దీని ముఖ్య ఉద్దేశ్యం.";

// Section cards on the overview, in the order given in the brief.
export const HUB_SECTIONS = [
  { key: "school", title: "School Education", telugu: "పాఠశాల విద్య", summary: "1వ తరగతి నుంచి 10వ తరగతి వరకు పాఠాలు, నోట్స్, వీడియోలు, మోడల్ ప్రశ్నాపత్రాలు.", photo: { src: "/images/education/school.webp", alt: "ప్రభుత్వ ప్రాథమిక పాఠశాల విద్యార్థులు, ఉపాధ్యాయులు (పొనుగుపాడు, ఆంధ్రప్రదేశ్)", credit: { author: "యర్రా రామారావు", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:MPP_Ele.School-_Ponugupadu._(HE).jpg" } } },
  { key: "higher", title: "Higher Education", telugu: "ఉన్నత విద్య", summary: "Intermediate, Degree, PG, Polytechnic, ITI, Engineering, Medical విద్యా సమాచారం.", photo: { src: "/images/schemes/ap-post-matric.webp", alt: "ఆంధ్రప్రదేశ్‌లోని ఒక ఇంజనీరింగ్ కళాశాల ప్రాంగణం", credit: { author: "Gudlavalleruwiki", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:AMENITIES_BLOCK.jpg" } } },
  { key: "scholarships", title: "Scholarships", telugu: "స్కాలర్‌షిప్స్", summary: "SC, ST, BC, Minority, EWS విద్యార్థులకు స్కాలర్‌షిప్ సమాచారం.", photo: { src: "/images/education/scholarships.webp", alt: "స్కూల్ బ్యాగులతో పాఠశాలకు వెళ్తున్న బాలికలు", credit: { author: "Sandra Cohen-Rose and Colin Rose", license: "CC BY-SA 2.0", source: "https://commons.wikimedia.org/wiki/File:School_Girls_in_India.jpg" } } },
  { key: "exams", title: "Competitive Exams", telugu: "పోటీ పరీక్షలు", summary: "APPSC, UPSC, SSC, Banking, Railway, Police, DSC పరీక్షల ప్రిపరేషన్.", photo: { src: "/images/education/exams.webp", alt: "కోచింగ్ తరగతిలో కలిసి చదువుకుంటున్న గ్రామీణ విద్యార్థినులు", credit: { author: "Shreeja India", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Girls_from_backward_population_attending_out-of-school_coaching.jpg" } } },
  { key: "skills", title: "Digital Skills", telugu: "డిజిటల్ నైపుణ్యాలు", summary: "Computer Basics, Python, Java, JavaScript, Web Development, AI, English.", photo: { src: "/images/schemes/nsp.webp", alt: "కళాశాల కంప్యూటర్ ల్యాబ్‌లో విద్యార్థులు", credit: { author: "Arjuna Rao Chavala", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:VignanDegreeCollegeComputerLab.jpg" } } },
  { key: "tribal", title: "Tribal Education", telugu: "గిరిజన విద్య", summary: "EMRS, గిరిజన సంక్షేమ గురుకులాలు, హాస్టళ్లు, ST స్కాలర్‌షిప్స్, ఉచిత కోచింగ్.", photo: { src: "/images/schemes/st-post-matric.webp", alt: "గిరిజన మాధ్యమిక పాఠశాల భవనం", credit: { author: "JADAV BHARGAV RATILAL", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:Girijan_Secondary_School.jpg" } } },
  { key: "career", title: "Career Guidance", telugu: "ఉద్యోగ మార్గదర్శకం", summary: "Resume Building, Interview Preparation, Job Notifications, Career Paths.", photo: { src: "/images/schemes/nmms.webp", alt: "తమ ప్రాజెక్ట్‌ను ప్రదర్శిస్తున్న విద్యార్థులు", credit: { author: "Biswarup Ganguly", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Participants_Present_Their_Project_-_Workshop_On_Design_And_Development_Of_Digital_Experiencing_Exhibits_-_NCSM_-_Kolkata_2018-07-27_2812.JPG" } } },
];

// "status" is "ready" when the feature works today, "soon" when it is planned.
export const SMART_FEATURES = [
  { key: "aiStudy", title: "AI Study Assistant", body: "తెలుగులో ప్రశ్నలు అడిగి పాఠాలు అర్థం చేసుకోవచ్చు.", status: "ready", to: "/assistant" },
  { key: "voice", title: "Voice Learning", body: "మాట్లాడి ప్రశ్నలు అడగడం, సమాధానాలు వినడం.", status: "ready", to: "/voice-assistant" },
  { key: "exam", title: "Online Examination", body: "విద్యార్థులకు Online Tests, Quiz, Mock Exams.", status: "soon" },
  { key: "progress", title: "Student Progress", body: "Marks, Completed Lessons, Test Scores, Learning Progress.", status: "soon" },
  { key: "multilingual", title: "Multilingual Learning", body: "Telugu, English, Hindi భాషల్లో పాఠాలు. పై భాగంలోని భాష బటన్‌తో మార్చుకోండి.", status: "ready" },
  { key: "offline", title: "Offline Learning", body: "ఇంటర్నెట్ లేని గ్రామాల్లో కూడా డౌన్‌లోడ్ చేసిన నోట్స్, పాఠాలు చదువుకోవచ్చు.", status: "ready", to: "/offline-library" },
];

const ask = (question) => `/assistant?q=${encodeURIComponent(question)}`;

/* ---------------- School ---------------- */

export const SCHOOL_CLASSES = [
  { classes: "1–5", content: "తెలుగు, ఇంగ్లీష్, గణితం, పరిసరాల విజ్ఞానం" },
  { classes: "6–8", content: "Science, Maths, Social Studies" },
  { classes: "9–10", content: "SSC Syllabus, Important Questions, Model Papers" },
];

export const SCHOOL_RESOURCES = [
  { title: "Chapter-wise Notes & Video Lessons", body: "AP పాఠ్యపుస్తకాల ఆధారంగా అధ్యాయాల వారీ పాఠాలు, వీడియోలు (తెలుగు, ఇంగ్లీష్ మీడియం).", link: { label: "DIKSHA", url: "https://diksha.gov.in/" } },
  { title: "Textbooks (e-Books)", body: "NCERT పాఠ్యపుస్తకాలు, ఆడియో, వీడియో వనరులు ఉచితంగా.", link: { label: "ePathshala", url: "https://epathshala.nic.in/" } },
  { title: "SSC Model Papers & Previous Question Papers", body: "10వ తరగతి పరీక్షల నోటిఫికేషన్లు, మోడల్ పేపర్లు, ఫలితాలు.", link: { label: "BSE Andhra Pradesh", url: "https://www.bse.ap.gov.in/" } },
  { title: "Telugu Explanation", body: "అర్థం కాని పాఠాన్ని తెలుగులో వివరించమని AI సహాయకుడిని అడగండి.", ask: ask("8వ తరగతి సైన్స్‌లో కిరణజన్య సంయోగక్రియ (photosynthesis) ను సులభమైన తెలుగులో వివరించండి.") },
  { title: "Daily Practice Questions", body: "మీ తరగతి, సబ్జెక్టుకు రోజూ ప్రాక్టీస్ ప్రశ్నలు అడగండి.", ask: ask("10వ తరగతి గణితం నుంచి ఈరోజు ప్రాక్టీస్ కోసం 5 ప్రశ్నలు, సమాధానాలతో తెలుగులో ఇవ్వండి.") },
  { title: "Online Tests & Progress Tracking", body: "తరగతి వారీ ఆన్‌లైన్ పరీక్షలు, మార్కుల ట్రాకింగ్ త్వరలో అందుబాటులోకి వస్తాయి.", soon: true },
];

export const SCHOOL_FEATURES = [
  "Chapter-wise Notes",
  "Video Lessons",
  "Online Tests",
  "Previous Question Papers",
  "Telugu Explanation",
  "Daily Practice Questions",
  "Progress Tracking",
];

/* ---------------- Higher education ---------------- */

const FEES_NOTE = "ప్రభుత్వ కళాశాలల్లో ఫీజులు తక్కువ. అర్హులైన విద్యార్థులకు RTF ద్వారా ఫీజు రీయింబర్స్‌మెంట్ (JnanaBhumi). ప్రతి సంస్థ ప్రకటించిన ఫీజులు తనిఖీ చేయండి.";

export const HIGHER_COURSES = [
  {
    name: "Intermediate",
    streams: "MPC, BiPC, CEC, MEC, HEC",
    duration: "2 సంవత్సరాలు",
    eligibility: "10వ తరగతి (SSC) ఉత్తీర్ణత.",
    fees: "ప్రభుత్వ జూనియర్ కళాశాలల్లో ఉచితం / నామమాత్రపు ఫీజు; ప్రైవేట్ కళాశాలల్లో ఎక్కువ.",
    admission: "BIEAP షెడ్యూల్ ప్రకారం జూనియర్ కళాశాలలో నేరుగా ప్రవేశం.",
    careers: "MPC → Engineering; BiPC → Medical, Nursing, Agriculture; MEC/CEC → Commerce, CA; HEC → Arts, Civil Services.",
    link: { label: "BIEAP", url: "https://bie.ap.gov.in/" },
  },
  {
    name: "Degree",
    streams: "BA, B.Com, B.Sc, BBA, BCA",
    duration: "3 సంవత్సరాలు (Honours కోర్సులు 4 సంవత్సరాలు)",
    eligibility: "Intermediate ఉత్తీర్ణత.",
    fees: FEES_NOTE,
    admission: "APSCHE నిర్వహించే ఆన్‌లైన్ డిగ్రీ అడ్మిషన్ల (OAMDC) ద్వారా.",
    careers: "Government exams, Banking, Teaching (B.Ed), Private jobs, PG / MBA / MCA.",
    link: { label: "APSCHE", url: "https://apsche.ap.gov.in/" },
  },
  {
    name: "Polytechnic",
    streams: "Civil, Mechanical, EEE, ECE, Computer Engineering మొదలైనవి",
    duration: "3 సంవత్సరాల Diploma (కొన్ని కోర్సులు ఇండస్ట్రియల్ ట్రైనింగ్‌తో ఎక్కువ)",
    eligibility: "10వ తరగతి ఉత్తీర్ణత.",
    fees: FEES_NOTE,
    admission: "AP POLYCET ప్రవేశ పరీక్ష, కౌన్సెలింగ్ ద్వారా.",
    careers: "Junior Engineer / Technician ఉద్యోగాలు; ECET ద్వారా B.Tech రెండవ సంవత్సరంలో ప్రవేశం.",
  },
  {
    name: "ITI",
    streams: "Electrician, Fitter, Welder, COPA, Mechanic మొదలైన ట్రేడ్లు",
    duration: "ట్రేడ్‌ను బట్టి 1–2 సంవత్సరాలు",
    eligibility: "ట్రేడ్‌ను బట్టి 8వ లేదా 10వ తరగతి.",
    fees: "ప్రభుత్వ ITI లలో ఫీజులు చాలా తక్కువ.",
    admission: "రాష్ట్ర ఆన్‌లైన్ ITI అడ్మిషన్ల ద్వారా.",
    careers: "Technician ఉద్యోగాలు, Apprenticeship, స్వయం ఉపాధి.",
    link: { label: "Apprenticeship India", url: "https://www.apprenticeshipindia.gov.in/" },
  },
  {
    name: "Engineering (B.Tech)",
    streams: "CSE, ECE, EEE, Mechanical, Civil, AI & ML మొదలైనవి",
    duration: "4 సంవత్సరాలు",
    eligibility: "Intermediate MPC.",
    fees: FEES_NOTE,
    admission: "AP EAPCET ద్వారా రాష్ట్ర కళాశాలలు; JEE Main / Advanced ద్వారా NIT, IIT.",
    careers: "Software, Core Engineering, Government (AE / JE), M.Tech, MBA.",
    link: { label: "JEE Main (NTA)", url: "https://jeemain.nta.nic.in/" },
  },
  {
    name: "Medical and Nursing",
    streams: "MBBS, BDS, B.Sc Nursing, Paramedical, Pharmacy",
    duration: "MBBS సుమారు 5½ సంవత్సరాలు (ఇంటర్న్‌షిప్‌తో); B.Sc Nursing 4 సంవత్సరాలు",
    eligibility: "Intermediate BiPC.",
    fees: FEES_NOTE,
    admission: "MBBS / BDS కు NEET-UG తప్పనిసరి. Nursing, Paramedical కు Dr. NTR University of Health Sciences నిబంధనల ప్రకారం.",
    careers: "Doctor, Nurse, Lab Technician, Pharmacist, ప్రభుత్వ ఆరోగ్య సేవలు.",
    link: { label: "NEET-UG (NTA)", url: "https://neet.nta.nic.in/" },
  },
  {
    name: "B.Ed and D.Ed",
    streams: "B.Ed (డిగ్రీ తరువాత), D.El.Ed (ఇంటర్ తరువాత)",
    duration: "2 సంవత్సరాలు",
    eligibility: "B.Ed: Degree; D.El.Ed: Intermediate.",
    fees: FEES_NOTE,
    admission: "B.Ed: AP EdCET; D.El.Ed: AP DEECET.",
    careers: "ఉపాధ్యాయ ఉద్యోగాలు (TET, DSC ద్వారా).",
  },
  {
    name: "Post Graduation",
    streams: "MA, M.Com, M.Sc, MBA, MCA",
    duration: "2 సంవత్సరాలు",
    eligibility: "సంబంధిత Degree.",
    fees: FEES_NOTE,
    admission: "MA / M.Com / M.Sc: AP PGCET; MBA / MCA: AP ICET.",
    careers: "Lecturer, Research, Management, IT, Government jobs.",
  },
];

/* ---------------- Scholarships ---------------- */

// levels: school, college, abroad. groups: SC, ST, BC, Minority, EWS
export const SCHOLARSHIPS = [
  { name: "AP Pre-Matric Scholarship", use: "పాఠశాల విద్యార్థులకు సహాయం", levels: ["school"], groups: ["SC", "ST", "BC", "Minority"], link: { label: "AP JnanaBhumi", url: "https://jnanabhumi.ap.gov.in/" } },
  { name: "AP Post-Matric Scholarship", use: "ఇంటర్ నుంచి ఉన్నత విద్య వరకు", levels: ["college"], groups: ["SC", "ST", "BC", "Minority", "EWS"], link: { label: "AP JnanaBhumi", url: "https://jnanabhumi.ap.gov.in/" } },
  { name: "RTF – Fee Reimbursement (formerly Jagananna Vidya Deevena)", use: "అర్హులైన విద్యార్థులకు ఫీజు రీయింబర్స్‌మెంట్", levels: ["college"], groups: ["SC", "ST", "BC", "Minority", "EWS"], link: { label: "AP JnanaBhumi", url: "https://jnanabhumi.ap.gov.in/" } },
  { name: "MTF – Maintenance Fee (formerly Jagananna Vasathi Deevena)", use: "అర్హులైన విద్యార్థులకు నిర్వహణ ఖర్చుల సహాయం", levels: ["college"], groups: ["SC", "ST", "BC", "Minority", "EWS"], link: { label: "AP JnanaBhumi", url: "https://jnanabhumi.ap.gov.in/" } },
  { name: "National Scholarship Portal (NSP)", use: "కేంద్ర ప్రభుత్వ స్కాలర్‌షిప్స్ (Pre-Matric, Post-Matric, Merit, NMMS)", levels: ["school", "college"], groups: ["SC", "ST", "BC", "Minority", "EWS"], link: { label: "National Scholarship Portal", url: "https://scholarships.gov.in/" } },
  { name: "ST Scholarships", use: "గిరిజన విద్యార్థులకు Pre-Matric, Post-Matric స్కాలర్‌షిప్స్", levels: ["school", "college"], groups: ["ST"], link: { label: "Ministry of Tribal Affairs", url: "https://tribal.nic.in/" } },
  { name: "Ambedkar Overseas Vidya Nidhi", use: "అర్హులైన విద్యార్థులకు విదేశీ ఉన్నత విద్య సహాయం", levels: ["abroad"], groups: ["SC", "ST"], link: { label: "AP JnanaBhumi", url: "https://jnanabhumi.ap.gov.in/" } },
];

export const SCHOLARSHIP_NOTE =
  "JnanaBhumi పోర్టల్‌లో Post-Matric Scholarships కింద RTF (ఫీజు రీయింబర్స్‌మెంట్), MTF (నిర్వహణ ఖర్చుల సహాయం) వివరాలు ఉన్నాయి. పోర్టల్‌లో ప్రస్తుతం పేర్కొన్న అర్హతలు, ఆదాయ పరిమితులు, హాజరు నిబంధనలు తనిఖీ చేసి దరఖాస్తు చేయాలి.";

/* ---------------- Competitive exams ---------------- */

export const EXAMS = [
  { name: "UPSC", content: "Civil Services, Prelims, Mains", link: { label: "UPSC", url: "https://upsc.gov.in/" } },
  { name: "APPSC", content: "Group 1, Group 2, Group 3, Group 4", link: { label: "APPSC", url: "https://psc.ap.gov.in/" } },
  { name: "SSC", content: "CGL, CHSL, MTS", link: { label: "Staff Selection Commission", url: "https://ssc.gov.in/" } },
  { name: "Banking", content: "IBPS, SBI, RBI", link: { label: "IBPS", url: "https://www.ibps.in/" } },
  { name: "Railway", content: "RRB NTPC, Group D", note: "మీ ప్రాంతీయ RRB వెబ్‌సైట్‌లో నోటిఫికేషన్లు చూడండి." },
  { name: "Police", content: "SI, Constable", link: { label: "AP SLPRB", url: "https://slprb.ap.gov.in/" } },
  { name: "DSC", content: "Teacher Recruitment", link: { label: "School Education Dept, AP", url: "https://cse.ap.gov.in/" } },
  { name: "TET", content: "Teacher Eligibility Test", link: { label: "School Education Dept, AP", url: "https://cse.ap.gov.in/" } },
  { name: "Defence", content: "NDA, CDS, Agniveer", link: { label: "Join Indian Army", url: "https://joinindianarmy.nic.in/" } },
  { name: "NEET", content: "Medical Entrance", link: { label: "NEET-UG (NTA)", url: "https://neet.nta.nic.in/" } },
  { name: "JEE", content: "Engineering Entrance", link: { label: "JEE Main (NTA)", url: "https://jeemain.nta.nic.in/" } },
  { name: "CUET", content: "University Entrance", link: { label: "CUET (NTA)", url: "https://cuet.nta.nic.in/" } },
];

// Where each exam feature is available today.
export const EXAM_FEATURES = [
  { title: "Exam Syllabus", where: "official" },
  { title: "Exam Pattern", where: "official" },
  { title: "Previous Papers", where: "official" },
  { title: "Results and Notifications", where: "official" },
  { title: "Daily Current Affairs", where: "ai" },
  { title: "Practice Questions", where: "ai" },
  { title: "Telugu Explanations", where: "ai" },
  { title: "Preparation Timetable", where: "ai" },
  { title: "Mock Tests", where: "soon" },
];

export const examQuestion = (exam) =>
  ask(`${exam.name} (${exam.content}) పరీక్ష సిలబస్, పరీక్ష విధానం, ప్రిపరేషన్ టైమ్‌టేబుల్‌ను తెలుగులో వివరించండి.`);

/* ---------------- Digital skills ---------------- */

export const SKILL_TRACKS = [
  { category: "Computer Basics", courses: "MS Word, Excel, PowerPoint" },
  { category: "Programming", courses: "C, C++, Python, Java" },
  { category: "Web Development", courses: "HTML, CSS, JavaScript, React" },
  { category: "Backend", courses: "Node.js, Express, MongoDB" },
  { category: "Data Science", courses: "Python, Pandas, NumPy" },
  { category: "Artificial Intelligence", courses: "AI, ML, Generative AI" },
  { category: "Designing", courses: "Canva, UI/UX, Photoshop" },
  { category: "Communication", courses: "Spoken English, Interview Skills" },
  { category: "Cyber Security", courses: "Internet Safety, Cyber Awareness", note: "సైబర్ మోసం జరిగితే: Helpline 1930 / cybercrime.gov.in" },
];

export const skillQuestion = (track) =>
  ask(`${track.category} (${track.courses}) ను beginner నుంచి నేర్చుకోవడానికి తెలుగులో step-by-step ప్లాన్, మొదటి పాఠం ఇవ్వండి.`);

export const SKILL_COURSE_FEATURES = [
  "Beginner to Advanced Lessons",
  "Telugu Explanation",
  "Video Tutorials",
  "Downloadable Notes",
  "Coding Practice",
  "Mini Projects",
  "Quizzes",
  "Completion Progress",
];

export const LEARNING_PLATFORMS = [
  { name: "SWAYAM", body: "వివిధ విశ్వవిద్యాలయాల ఉచిత ఆన్‌లైన్ కోర్సులు. SWAYAM Plus లో ఉద్యోగ నైపుణ్య కోర్సులు. సర్టిఫికెట్ కోసం పరీక్ష / ఫీజు నిబంధనలు కోర్సును బట్టి ఉంటాయి.", url: "https://swayam.gov.in/" },
  { name: "NPTEL", body: "IIT లు, IISc అందించే ఇంజనీరింగ్, సైన్స్, ప్రోగ్రామింగ్ కోర్సులు.", url: "https://nptel.ac.in/" },
  { name: "Skill India Digital", body: "కేంద్ర ప్రభుత్వ నైపుణ్య శిక్షణ కోర్సులు, సర్టిఫికెట్లు.", url: "https://www.skillindiadigital.gov.in/" },
  { name: "APSSDC", body: "ఆంధ్రప్రదేశ్ రాష్ట్ర నైపుణ్యాభివృద్ధి సంస్థ శిక్షణ కార్యక్రమాలు, జాబ్ మేళాలు.", url: "https://www.apssdc.in/" },
  { name: "Cyber Crime Portal", body: "ఆన్‌లైన్ మోసాలపై ఫిర్యాదు, సైబర్ అవగాహన. Helpline: 1930.", url: "https://cybercrime.gov.in/" },
];

/* ---------------- Tribal education ---------------- */

export const TRIBAL_ITEMS = [
  { title: "Eklavya Model Residential Schools (EMRS)", body: "గిరిజన విద్యార్థులకు 6 నుంచి 12వ తరగతి వరకు నాణ్యమైన ఉచిత గురుకుల విద్య.", link: { label: "EMRS", url: "https://emrs.tribal.gov.in/" } },
  { title: "Tribal Welfare Residential Schools", body: "గిరిజన సంక్షేమ శాఖ గురుకుల పాఠశాలలు, కళాశాలలు – ఉచిత విద్య, వసతి, భోజనం." },
  { title: "Tribal Hostels", body: "పాఠశాల, కళాశాల విద్యార్థులకు ప్రభుత్వ గిరిజన సంక్షేమ వసతి గృహాలు." },
  { title: "ST Pre-Matric Scholarships", body: "9, 10 తరగతుల ST విద్యార్థులకు స్కాలర్‌షిప్.", link: { label: "National Scholarship Portal", url: "https://scholarships.gov.in/" } },
  { title: "ST Post-Matric Scholarships", body: "ఇంటర్ నుంచి ఉన్నత విద్య వరకు ఫీజులు, నిర్వహణ ఖర్చులు.", link: { label: "AP JnanaBhumi", url: "https://jnanabhumi.ap.gov.in/" } },
  { title: "Free Coaching Information", body: "పోటీ పరీక్షలకు ఉచిత కోచింగ్ – ITDA, గిరిజన సంక్షేమ శాఖ ప్రకటనలు చూడండి." },
  { title: "Tribal Student Career Guidance", body: "10వ తరగతి, ఇంటర్, డిగ్రీ తరువాత కెరీర్ మార్గాలు – 'Career Guidance' ట్యాబ్ చూడండి.", tab: "career" },
  { title: "School Admission Notifications", body: "గురుకుల, EMRS ప్రవేశ పరీక్షల నోటిఫికేషన్లు ఏటా విడుదలవుతాయి; తేదీల కోసం అధికారిక ప్రకటనలు తనిఖీ చేయండి." },
  { title: "Hostel Admission Information", body: "హాస్టల్ ప్రవేశాల కోసం సమీప హాస్టల్ వార్డెన్ లేదా మండల గిరిజన సంక్షేమ అధికారిని సంప్రదించండి." },
  { title: "Tribal Student Digital Learning", body: "DIKSHA, SWAYAM వంటి ఉచిత డిజిటల్ పాఠాలు, ఆఫ్‌లైన్ లైబ్రరీ.", to: "/offline-library" },
];

export const TRIBAL_SCHOOL_FIELDS = [
  "School Name",
  "Village / Mandal",
  "School Address",
  "Classes Available",
  "Admission Details",
  "Hostel Facilities",
  "Contact Information",
  "Official Website",
];

export const TRIBAL_HELP =
  "సహాయం కోసం: ITDA Paderu / ITDA Rampachodavaram కార్యాలయాలు, మండల గిరిజన సంక్షేమ అధికారి, సమీప గ్రామ / వార్డు సచివాలయం.";

/* ---------------- Career guidance ---------------- */

export const CAREER_STAGES = [
  {
    key: "after10",
    title: "Career Options After 10th",
    options: [
      "Intermediate (MPC, BiPC, CEC, MEC, HEC)",
      "Polytechnic Diploma (AP POLYCET)",
      "ITI ట్రేడ్లు",
      "EMRS / గురుకుల కళాశాలలు",
      "Agriculture / Veterinary Diploma",
      "Skill courses (APSSDC, Skill India)",
    ],
  },
  {
    key: "afterInter",
    title: "Career Options After Intermediate",
    options: [
      "Degree (BA, B.Com, B.Sc, BBA, BCA)",
      "Engineering (AP EAPCET / JEE)",
      "Medical, Nursing, Pharmacy (NEET-UG)",
      "D.El.Ed – ఉపాధ్యాయ శిక్షణ (AP DEECET)",
      "Defence (NDA, Agniveer)",
      "Police Constable, SSC CHSL, Railway Group D",
    ],
  },
  {
    key: "afterDegree",
    title: "Career Options After Degree",
    options: [
      "Government Exams (APPSC, UPSC, SSC, Banking, Railway)",
      "B.Ed → TET, DSC ఉపాధ్యాయ ఉద్యోగాలు",
      "PG (MA, M.Com, M.Sc, MBA, MCA)",
      "Private Jobs (IT, Banking, Accounts, Sales)",
      "Apprenticeships / Internships",
      "Entrepreneurship (PMEGP, MUDRA)",
    ],
  },
];

export const CAREER_RESOURCES = [
  { title: "Government Jobs", body: "APPSC, UPSC, SSC, Banking, Railway నోటిఫికేషన్లు – 'Competitive Exams' ట్యాబ్ చూడండి.", tab: "exams" },
  { title: "Private Jobs", body: "ప్రభుత్వ National Career Service పోర్టల్‌లో ఉద్యోగాలు, జాబ్ మేళాలు.", link: { label: "National Career Service", url: "https://www.ncs.gov.in/" } },
  { title: "Apprenticeships", body: "ITI, Diploma, Degree విద్యార్థులకు స్టైపెండ్‌తో అప్రెంటిస్‌షిప్.", link: { label: "Apprenticeship India", url: "https://www.apprenticeshipindia.gov.in/" } },
  { title: "Internships", body: "కళాశాల విద్యార్థులకు ఇంటర్న్‌షిప్ అవకాశాలు.", link: { label: "AICTE Internship", url: "https://internship.aicte-india.org/" } },
  { title: "Resume Builder", body: "మీ చదువు, నైపుణ్యాలు చెబితే AI సహాయకుడు రెజ్యూమే తయారు చేస్తుంది.", ask: ask("నేను B.Com పూర్తి చేశాను. నా కోసం ఒక సరళమైన resume format తయారు చేయండి; నేను ఏ వివరాలు ఇవ్వాలో అడగండి.") },
  { title: "Mock Interviews", body: "AI సహాయకుడితో ఇంటర్వ్యూ ప్రాక్టీస్ చేయండి.", ask: ask("Bank clerk ఉద్యోగ ఇంటర్వ్యూ కోసం నాతో mock interview చేయండి. ఒక్కో ప్రశ్న అడిగి నా సమాధానానికి సూచనలు ఇవ్వండి.") },
  { title: "Communication Skills", body: "Spoken English, ఇంటర్వ్యూ మాట్లాడే విధానం ప్రాక్టీస్.", ask: ask("రోజూ 15 నిమిషాల Spoken English ప్రాక్టీస్ ప్లాన్ తెలుగు వివరణతో ఇవ్వండి.") },
  { title: "Entrepreneurship Guidance", body: "స్వయం ఉపాధి, చిన్న వ్యాపారాలకు ప్రభుత్వ రుణ పథకాలు.", link: { label: "PMEGP", url: "https://www.kviconline.gov.in/pmegpeportal/" } },
];

export const CAREER_EXAMPLE = {
  question: "నేను Degree B.Com పూర్తి చేశాను. నాకు ఏ ఉద్యోగాలు వస్తాయి?",
  intro: "మీరు B.Com పూర్తి చేసిన తరువాత ఈ రంగాల్లో అవకాశాలు పరిశీలించవచ్చు:",
  points: ["Banking Jobs", "Accounting", "Finance", "Taxation", "Government Exams", "Data Entry / MIS", "MBA / M.Com Higher Education"],
  outro: "మీకు నచ్చిన రంగానికి అనుగుణంగా నేర్చుకోవాల్సిన Skills కూడా సూచించగలను.",
};

export const careerQuestion = (question) => ask(question);

// Mandal card photos, keyed by mandal key. Files are in public/images/mandals/<key>.webp
// (640×400 crops). All come from Wikimedia Commons and are credited on the page as their
// licenses require.
//
// representative: true marks a mandal with no freely licensed photo of its own on Commons;
// it shows a nearby place in the same hill region instead, and the card says so. To use a
// real photo for one of these, replace its .webp file and set representative to false.
const commons = (file) => `https://commons.wikimedia.org/wiki/File:${file.replace(/ /g, "_")}`;

export const mandalPhotos = {
  paderu: { en: "Vanjangi hills, Paderu", te: "వంజంగి కొండలు, పాడేరు", author: "Muralikrishna m", license: "CC BY-SA 4.0", source: commons("Vanjangi hills - paderu - andhrapradesh (6).jpg") },
  "araku-valley": { en: "Araku Valley from Galikonda viewpoint", te: "గాలికొండ వ్యూ పాయింట్ నుండి అరకు లోయ", author: "Pratishkhedekar", license: "CC BY-SA 4.0", source: commons("Araku Valley from Galikonda View Point 02.jpg") },
  ananthagiri: { en: "Inside the Borra Caves", te: "బొర్రా గుహల లోపల", author: "Pinakpani", license: "CC BY-SA 4.0", source: commons("Borra Caves in Andhra Pradesh 01.jpg") },
  dumbriguda: { en: "Coffee plantation shade trees, Araku hills", te: "అరకు కొండల్లో కాఫీ తోట", author: "Pinakpani", license: "CC BY 4.0", source: commons("Araku Valley coffee plantations in Ananthagiri hills in Andhra Pradesh 05.jpg"), representative: true },
  hukumpeta: { en: "Hill landscape near Paderu", te: "పాడేరు దగ్గర కొండ ప్రాంతం", author: "Adityamadhav83", license: "CC BY-SA 4.0", source: commons("Landscape view at Paderu.jpg"), representative: true },
  munchingiputtu: { en: "Duduma waterfalls on the Machkund river (AP–Odisha border)", te: "మాచ్‌ఖండ్ నదిపై డుడుమ జలపాతం (ఏపీ–ఒడిశా సరిహద్దు)", author: "Aashok Gupta", license: "CC BY-SA 4.0", source: commons("Duduma Waterfalls.jpg"), representative: true },
  pedabayalu: { en: "Trekkers on Arma Konda, Eastern Ghats", te: "తూర్పు కనుమల్లో ఆర్మ కొండ ట్రెక్", author: "Drashokk", license: "CC BY-SA 4.0", source: commons("Arma Konda trek 01.jpg"), representative: true },
  "g-madugula": { en: "Rural road near Madugula", te: "మాడుగుల దగ్గర గ్రామీణ రహదారి", author: "Adityamadhav83", license: "CC BY-SA 3.0", source: commons("A Rural road near Maadugula.jpg") },
  chintapalli: { en: "Misty morning in Lambasingi", te: "లంబసింగిలో పొగమంచు ఉదయం", author: "Bdmshiva", license: "CC BY-SA 4.0", source: commons("Morning in Lambasingi, Visakhapatnam, Andhra Pradesh.jpg") },
  "gk-veedhi": { en: "Foggy morning at Gudem colony", te: "గూడెం కాలనీలో పొగమంచు ఉదయం", author: "Royal0860", license: "CC BY-SA 4.0", source: commons("Foggy morning at Gudem colony, Chintapalli.jpg") },
  koyyuru: { en: "Forest near Lambasingi", te: "లంబసింగి దగ్గర అడవి", author: "IM3847", license: "CC BY-SA 4.0", source: commons("Lambasinghi Forest.jpg"), representative: true },
  rampachodavaram: { en: "Bhupatipalem reservoir at sunset", te: "సూర్యాస్తమయంలో భూపతిపాలెం జలాశయం", author: "Mahesh Pitani", license: "CC BY-SA 4.0", source: commons("Bhupatipalem reservoir, Rampachodavaram.jpg") },
  addateegala: { en: "Addateegala APSRTC bus station", te: "అడ్డతీగల ఆర్టీసీ బస్ స్టేషన్", author: "Saiphani02", license: "CC BY-SA 4.0", source: commons("Addateegala APSRTC Bus station.jpg") },
  devipatnam: { en: "Devipatnam on the Godavari", te: "గోదావరి ఒడ్డున దేవీపట్నం", author: "Pavan santhosh.s", license: "CC BY-SA 4.0", source: commons("Devipatnam, East Godavari District.jpg") },
  gangavaram: { en: "Gangavaram police station", te: "గంగవరం పోలీస్ స్టేషన్", author: "Saiphani02", license: "CC BY-SA 4.0", source: commons("Gangavaram police station.jpg") },
  maredumilli: { en: "Jalatarangini waterfalls, Maredumilli", te: "జలతరంగిణి జలపాతం, మారేడుమిల్లి", author: "Mahesh Pitani", license: "CC BY-SA 4.0", source: commons("Jala Tarangini water falls at Maredumilli.jpg") },
  rajavommangi: { en: "Old bridge ruins in Rajavommangi", te: "రాజవొమ్మంగిలో పాత వంతెన శిథిలాలు", author: "Saiphani02", license: "CC BY-SA 4.0", source: commons("Bridge Ruins in Rajavommangi.jpg") },
  "y-ramavaram": { en: "Forest trail in neighbouring Maredumilli", te: "పక్కనే ఉన్న మారేడుమిల్లి అటవీ దారి", author: "S. Sri Harsha", license: "CC BY-SA 4.0", source: commons("MAREDUMILLI - forest area.jpg"), representative: true },
  chintur: { en: "Settlement near the Chintur forest", te: "చింతూరు అడవి దగ్గర గ్రామం", author: "European Commission DG ECHO", license: "CC BY-SA 2.0", source: commons("Settlements near Chintoor Forest.jpg") },
  kunavaram: { en: "Sabari river joining the Godavari near Kunavaram", te: "కూనవరం దగ్గర గోదావరిలో కలిసే శబరి నది", author: "Adityamadhav83", license: "CC BY-SA 3.0", source: commons("Sabari river near Kunavaram 01.jpg") },
  "vr-puram": { en: "Papikondalu hills on the Godavari", te: "గోదావరిపై పాపికొండలు", author: "Pranayraj1985", license: "CC BY-SA 4.0", source: commons("Papikondalu view 16.jpg"), representative: true },
  yetapaka: { en: "Garuda replica at the Atiraatra yagam, Yetapaka", te: "ఎటపాక అతిరాత్ర యాగంలో గరుడ ప్రతిమ", author: "Adityamadhav83", license: "CC BY-SA 3.0", source: commons("Garuda replica at Atiraatra Maha Yaagam, Yetapaka.jpg") },
};

export function mandalPhotoCaption(photo, locale) {
  return locale === "te" ? photo.te : photo.en;
}

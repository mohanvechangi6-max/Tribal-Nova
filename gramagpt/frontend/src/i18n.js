import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import te from "./locales/te/common.json";
import en from "./locales/en/common.json";
import hi from "./locales/hi/common.json";
import teHealthPortal from "./locales/te/healthPortal.json";
import enHealthPortal from "./locales/en/healthPortal.json";
import hiHealthPortal from "./locales/hi/healthPortal.json";

const savedLanguage = localStorage.getItem("gramagpt-language");

i18n.use(initReactI18next).init({
  resources: {
    te: { common: { ...te, healthPortal: teHealthPortal } },
    en: { common: { ...en, healthPortal: enHealthPortal } },
    hi: { common: { ...hi, healthPortal: hiHealthPortal } },
  },
  lng: savedLanguage || "te",
  fallbackLng: "te",
  ns: ["common"],
  defaultNS: "common",
  interpolation: {
    escapeValue: false,
  },
});

i18n.on("languageChanged", (language) => {
  document.documentElement.lang = language;
  localStorage.setItem("gramagpt-language", language);
});
document.documentElement.lang = i18n.resolvedLanguage || i18n.language || "te";

export default i18n;


import { Languages } from "lucide-react";
import { useTranslation } from "react-i18next";

const languages = [
  { code: "te", label: "తెలుగు" },
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
];

export default function LanguageSwitcher() {
  const { i18n, t } = useTranslation();

  const changeLanguage = (event) => {
    void i18n.changeLanguage(event.target.value);
  };

  return (
    <label className="flex min-h-11 items-center gap-1.5 rounded-xl border border-forest-100 bg-white px-2 text-sm text-forest-900 sm:gap-2 sm:px-3">
      <Languages size={17} aria-hidden="true" />
      <span className="sr-only">{t("language")}</span>
      <select
        value={i18n.resolvedLanguage || "te"}
        onChange={changeLanguage}
        className="min-h-10 max-w-[5.5rem] cursor-pointer border-0 bg-transparent py-1 font-semibold text-slate-800 outline-none sm:max-w-none"
        aria-label={t("language")}
      >
        {languages.map((language) => (
          <option key={language.code} value={language.code}>
            {language.label}
          </option>
        ))}
      </select>
    </label>
  );
}


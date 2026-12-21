import { ArrowLeft, BarChart3, Globe2, GraduationCap, Sprout, UsersRound } from "lucide-react";
import { Link, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";

const languages = [
  { code: "te", label: "తెలుగు" },
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
];

const highlights = [
  { key: "citizen", icon: UsersRound, tone: "from-amber-300 to-orange-500" },
  { key: "development", icon: BarChart3, tone: "from-emerald-300 to-emerald-600" },
  { key: "agriculture", icon: Sprout, tone: "from-lime-300 to-green-600" },
  { key: "education", icon: GraduationCap, tone: "from-yellow-300 to-amber-500" },
];

/** Hills + sun mark used in the auth header and form card. */
export function HillsLogo({ className = "h-10 w-14" }) {
  return (
    <svg viewBox="0 0 64 44" className={className} aria-hidden="true">
      <circle cx="40" cy="16" r="10" fill="#FACC15" />
      <path d="M0 40 L18 16 L30 30 L42 18 L64 40 Z" fill="#22C55E" />
      <path d="M0 40 L14 26 L26 40 Z" fill="#166534" />
      <path d="M10 22 l4 -9 l4 9 z M8 28 l6 -10 l6 10 z" fill="#14532D" />
      <rect x="44" y="30" width="12" height="10" fill="#fff" />
      <path d="M42 31 L50 24 L58 31 Z" fill="#B91C1C" />
      <rect x="48" y="34" width="4" height="6" fill="#166534" />
    </svg>
  );
}

export default function AuthLayout() {
  const { t, i18n } = useTranslation();
  const current = i18n.resolvedLanguage || "te";

  return (
    <div className="auth-shell relative flex min-h-screen flex-col overflow-hidden bg-forest-900">
      <div className="absolute inset-0 bg-[url('/images/araku-valley-hills.jpg')] bg-cover bg-center" aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-b from-sky-900/30 via-emerald-950/25 to-emerald-950/60" aria-hidden="true" />

      <header className="relative z-10 px-3 pt-3 sm:px-6 sm:pt-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-[2rem] border border-white/10 bg-forest-900/90 px-4 py-2.5 shadow-2xl backdrop-blur sm:px-6">
          <Link to="/" className="flex min-w-0 items-center gap-3 rounded-xl text-white">
            <HillsLogo className="h-9 w-12 shrink-0 sm:h-11 sm:w-16" />
            <span className="whitespace-nowrap text-lg font-extrabold tracking-tight sm:text-2xl">
              Alluri <span className="text-brand-gold">TribalNova</span>
            </span>
            <span className="hidden h-8 w-px bg-white/40 lg:block" aria-hidden="true" />
            <span className="hidden truncate text-base font-semibold text-emerald-50 lg:block">{t("tagline")}</span>
          </Link>
          <nav className="flex shrink-0 items-center gap-1.5" aria-label={t("language")}>
            <Globe2 size={18} className="hidden text-emerald-100 sm:block" aria-hidden="true" />
            {languages.map((language) => (
              <button
                key={language.code}
                type="button"
                lang={language.code}
                onClick={() => void i18n.changeLanguage(language.code)}
                aria-pressed={current === language.code}
                className={`min-h-9 rounded-full px-2.5 text-xs font-bold transition sm:min-h-10 sm:px-4 sm:text-sm ${current === language.code ? "bg-emerald-500 text-white shadow" : "border border-white/40 text-white hover:bg-white/10"}`}
              >
                {language.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-8 px-4 pb-28 pt-5 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
        <section className="hidden flex-col gap-6 lg:flex" aria-labelledby="auth-hero-title">
          <Link to="/" className="inline-flex min-h-10 w-fit items-center gap-2 rounded-full bg-white/85 px-4 text-sm font-semibold text-forest-800 shadow backdrop-blur transition hover:bg-white">
            <ArrowLeft size={17} aria-hidden="true" />
            {t("backToHome")}
          </Link>
          <div className="relative h-[22rem] overflow-hidden rounded-[2rem] border border-white/30 bg-gradient-to-r from-emerald-50 via-[#fffdf6] to-[#fffdf6] shadow-2xl">
            <img src="/images/alluri-sitarama-raju-statue.jpg" alt={t("auth.hero.imageAlt")} className="absolute inset-y-0 left-0 h-full w-[52%] object-cover object-[center_15%]" />
            <div className="absolute inset-y-0 left-[30%] w-[24%] bg-gradient-to-r from-transparent to-[#fffdf6]" aria-hidden="true" />
            <div className="absolute inset-y-0 right-0 flex w-[48%] flex-col justify-center pl-2 pr-7 text-right">
              <h2 id="auth-hero-title" className="font-serif text-[2.1rem] font-bold italic leading-tight text-forest-800">{t("auth.hero.name")}</h2>
              <p className="mt-3 font-serif text-lg font-semibold italic leading-snug text-slate-700">{t("auth.hero.quote")}</p>
              <span className="ml-auto mt-3 h-1 w-28 rounded-full bg-gradient-to-r from-amber-400 to-orange-500" aria-hidden="true" />
            </div>
          </div>
          <ul className="grid grid-cols-4 divide-x divide-white/20 rounded-3xl border border-white/15 bg-forest-900/85 p-4 shadow-xl backdrop-blur">
            {highlights.map(({ key, icon: Icon, tone }) => (
              <li key={key} className="flex flex-col items-center gap-2 px-2 text-center">
                <span className={`grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br ${tone} text-white shadow-lg`}>
                  <Icon size={26} aria-hidden="true" />
                </span>
                <span className="text-sm font-bold leading-tight text-white">{t(`auth.hero.highlights.${key}`)}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-col items-center gap-4 lg:items-end">
          <Link to="/" className="inline-flex min-h-10 w-fit items-center gap-2 self-start rounded-full bg-white/85 px-4 text-sm font-semibold text-forest-800 shadow backdrop-blur transition hover:bg-white lg:hidden">
            <ArrowLeft size={17} aria-hidden="true" />
            {t("backToHome")}
          </Link>
          <Outlet />
        </div>
      </main>

      <footer className="absolute inset-x-0 bottom-0 z-10" aria-label={t("tagline")}>
        <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="block h-8 w-full sm:h-12" aria-hidden="true">
          <path d="M0 40 C 360 0 1080 0 1440 40 L1440 60 L0 60 Z" fill="#F59E0B" />
          <path d="M0 48 C 360 10 1080 10 1440 48 L1440 60 L0 60 Z" fill="#14532D" />
        </svg>
        <p className="bg-forest-700 px-4 pb-4 pt-1 text-center text-base font-bold text-white sm:text-xl">
          <span className="mr-3 hidden h-px w-16 bg-white/60 align-middle sm:inline-block" aria-hidden="true" />
          {t("tagline")}
          <span className="ml-3 hidden h-px w-16 bg-white/60 align-middle sm:inline-block" aria-hidden="true" />
        </p>
      </footer>
    </div>
  );
}

import {
  Bot,
  BookOpen,
  CloudSun,
  Droplets,
  FlaskConical,
  HandCoins,
  IndianRupee,
  LayoutDashboard,
  Leaf,
  Mic,
  MicOff,
  Microscope,
  Phone,
  Search,
  Sparkles,
  Sprout,
  Tractor,
  Users,
  WifiOff,
  Volume2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router-dom";
import { EquipmentPanel, InputsPanel, IrrigationPanel, MarketPanel } from "../components/agriculture/AgriInfoPanels";
import { askClass, CallLink, linkClass, OfficialLink, SectionTitle } from "../components/agriculture/AgriShared";
import CommunityPanel from "../components/agriculture/CommunityPanel";
import CropDoctorPanel from "../components/agriculture/CropDoctorPanel";
import CropGuidePanel from "../components/agriculture/CropGuidePanel";
import FarmerAssistantPanel from "../components/agriculture/FarmerAssistantPanel";
import SchemesPanel from "../components/agriculture/SchemesPanel";
import SoilHealthPanel from "../components/agriculture/SoilHealthPanel";
import WeatherPanel, { FarmAlerts, placeLabel, useFarmForecast, weatherCodeKeys } from "../components/agriculture/WeatherPanel";
import Card from "../components/ui/Card";
import ScrollableTabs from "../components/ui/ScrollableTabs";
import Skeleton from "../components/ui/Skeleton";
import { CROPS, HELPLINES, OFFICIAL_SOURCES, SEARCH_KEYWORDS, SPECIAL_FOCUS } from "../data/agricultureHub";
import { useSpeech } from "../hooks/useSpeech";
import { agricultureService } from "../services/agricultureService";

// Class names are written out in full so Tailwind keeps them.
const TABS = [
  { key: "overview", icon: LayoutDashboard, idle: "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100", active: "border-emerald-700 bg-emerald-700 text-white shadow-md shadow-emerald-700/30" },
  { key: "crops", icon: Sprout, idle: "border-lime-200 bg-lime-50 text-lime-800 hover:bg-lime-100", active: "border-lime-700 bg-lime-700 text-white shadow-md shadow-lime-700/30" },
  { key: "soil", icon: FlaskConical, idle: "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100", active: "border-amber-700 bg-amber-700 text-white shadow-md shadow-amber-700/30" },
  { key: "weather", icon: CloudSun, idle: "border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100", active: "border-sky-700 bg-sky-700 text-white shadow-md shadow-sky-700/30" },
  { key: "doctor", icon: Microscope, idle: "border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100", active: "border-rose-700 bg-rose-700 text-white shadow-md shadow-rose-700/30" },
  { key: "market", icon: IndianRupee, idle: "border-orange-200 bg-orange-50 text-orange-800 hover:bg-orange-100", active: "border-orange-700 bg-orange-700 text-white shadow-md shadow-orange-700/30" },
  { key: "inputs", icon: Leaf, idle: "border-green-200 bg-green-50 text-green-800 hover:bg-green-100", active: "border-green-700 bg-green-700 text-white shadow-md shadow-green-700/30" },
  { key: "equipment", icon: Tractor, idle: "border-stone-200 bg-stone-50 text-stone-800 hover:bg-stone-100", active: "border-stone-700 bg-stone-700 text-white shadow-md shadow-stone-700/30" },
  { key: "schemes", icon: HandCoins, idle: "border-violet-200 bg-violet-50 text-violet-800 hover:bg-violet-100", active: "border-violet-700 bg-violet-700 text-white shadow-md shadow-violet-700/30" },
  { key: "irrigation", icon: Droplets, idle: "border-cyan-200 bg-cyan-50 text-cyan-800 hover:bg-cyan-100", active: "border-cyan-700 bg-cyan-700 text-white shadow-md shadow-cyan-700/30" },
  { key: "community", icon: Users, idle: "border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100", active: "border-teal-700 bg-teal-700 text-white shadow-md shadow-teal-700/30" },
  { key: "assistant", icon: Bot, idle: "border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100", active: "border-indigo-700 bg-indigo-700 text-white shadow-md shadow-indigo-700/30" },
];

const CATEGORY_COLORS = {
  crops: "bg-lime-100 text-lime-800",
  soil: "bg-amber-100 text-amber-800",
  weather: "bg-sky-100 text-sky-800",
  doctor: "bg-rose-100 text-rose-800",
  market: "bg-orange-100 text-orange-800",
  inputs: "bg-green-100 text-green-800",
  equipment: "bg-stone-200 text-stone-800",
  schemes: "bg-violet-100 text-violet-800",
  irrigation: "bg-cyan-100 text-cyan-800",
  community: "bg-teal-100 text-teal-800",
};

const AI_FEATURES = [
  { key: "assistant", tab: "assistant", icon: Bot },
  { key: "doctor", tab: "doctor", icon: Microscope },
  { key: "recommend", tab: "assistant", icon: Sprout },
  { key: "schemeFinder", tab: "schemes", icon: HandCoins },
  { key: "voice", tab: "assistant", icon: Volume2 },
  { key: "guide", tab: "crops", icon: BookOpen },
];

function searchHub(query) {
  const words = query.toLowerCase().trim();
  if (!words) return { crops: [], tabs: [] };
  const crops = CROPS.filter((crop) => [crop.key, crop.name, crop.telugu].some((value) => {
    const text = value.toLowerCase();
    return text.includes(words) || words.includes(text);
  }));
  const tabs = SEARCH_KEYWORDS
    .filter((entry) => entry.words.some((word) => words.includes(word.toLowerCase())))
    .map((entry) => entry.tab);
  if (crops.length && !tabs.includes("crops")) tabs.unshift("crops");
  return { crops, tabs };
}

/* ---------------- Overview ---------------- */

function Overview({ t, open, openCrop, askAi, forecast, speech, locale }) {
  const current = forecast.data?.forecast?.current;
  const condition = (code) => t(`agriculturePage.weatherCodes.${weatherCodeKeys[code] || "unknown"}`);
  const topAlerts = (forecast.data?.alerts || []).slice(0, 2);

  return (
    <div className="space-y-8">
      <section aria-labelledby="agri-categories">
        <h2 id="agri-categories" className="text-xl font-bold text-forest-900">{t("agriHub.mainCategories")}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {TABS.filter((tab) => CATEGORY_COLORS[tab.key]).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => open(tab.key)}
                className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <span className={`grid h-11 w-11 place-items-center rounded-xl ${CATEGORY_COLORS[tab.key]}`} aria-hidden="true"><Icon size={22} /></span>
                <span className="mt-3 font-bold text-slate-900">{t(`agriHub.tabs.${tab.key}`)}</span>
                <span className="mt-1 flex-1 text-sm leading-5 text-slate-600">{t(`agriHub.tabDescriptions.${tab.key}`)}</span>
                <span className="mt-3 text-sm font-semibold text-emerald-800 group-hover:underline">{t("agriHub.explore")}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]" aria-labelledby="agri-today">
        <Card className="border-sky-200">
          <h2 id="agri-today" className="flex items-center gap-2 text-xl font-bold text-forest-900"><CloudSun size={22} className="text-sky-700" aria-hidden="true" />{t("agriHub.todaySupport")}</h2>
          {forecast.loading && !forecast.data ? (
            <Skeleton className="mt-4 h-28 rounded-2xl" />
          ) : current ? (
            <div className="mt-4">
              <p className="text-sm font-semibold text-slate-600">{t("agriHub.todayWeather", { place: placeLabel(forecast, t) })}</p>
              <p className="mt-1 text-3xl font-bold text-forest-900">
                {Math.round(current.temperatureCelsius)} °C <span className="text-base font-semibold text-sky-800">{condition(current.weatherCode)}</span>
              </p>
              <div className="mt-3"><FarmAlerts alerts={topAlerts} locale={locale} /></div>
            </div>
          ) : (
            <p className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">{t("agriHub.weather.error")}</p>
          )}
          <button type="button" onClick={() => open("weather")} className="mt-4 text-sm font-semibold text-sky-800 hover:underline">{t("agriHub.seeForecast")}</button>
        </Card>
        <Card className="flex flex-col border-indigo-200 bg-gradient-to-br from-indigo-50 to-emerald-50">
          <h2 className="flex items-center gap-2 text-xl font-bold text-indigo-950"><Bot size={22} aria-hidden="true" />{t("agriHub.askAiCard")}</h2>
          <p className="mt-2 flex-1 text-sm leading-6 text-slate-700">{t("agriHub.askAiCardBody")}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => open("assistant")} className={askClass}><Sparkles size={16} aria-hidden="true" />{t("agriHub.askNow")}</button>
            <button type="button" onClick={() => open("doctor")} className={linkClass}><Microscope size={16} aria-hidden="true" />{t("agriHub.features.doctor.title")}</button>
          </div>
        </Card>
      </section>

      <section aria-labelledby="agri-focus">
        <h2 id="agri-focus" className="text-xl font-bold text-forest-900">{t("agriHub.specialFocus")}</h2>
        <p className="mt-1 max-w-4xl text-sm leading-6 text-slate-600">{t("agriHub.specialFocusSub")}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {SPECIAL_FOCUS.map((focus) => {
            const crop = CROPS.find((entry) => entry.key === focus.crop);
            return (
              <button
                key={focus.crop}
                type="button"
                onClick={() => openCrop(focus.crop)}
                className="flex flex-col rounded-2xl border border-lime-200 bg-gradient-to-br from-lime-50 to-white p-4 text-left hover:border-lime-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-600"
              >
                <span className="text-3xl" aria-hidden="true">{crop?.emoji}</span>
                <span className="mt-2 font-bold text-lime-950">{focus.telugu}</span>
                <span className="text-xs font-semibold text-slate-500">{focus.title}</span>
                <span className="mt-2 flex-1 text-sm leading-6 text-slate-700">{focus.body}</span>
                <span className="mt-2 text-sm font-semibold text-lime-800">{t("agriHub.openGuide")}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="agri-ai">
        <h2 id="agri-ai" className="text-xl font-bold text-forest-900">{t("agriHub.aiFeatures")}</h2>
        <p className="mt-1 text-sm text-slate-600">{t("agriHub.aiFeaturesSub")}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {AI_FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.key} className="flex items-start gap-3 rounded-2xl border border-indigo-100 bg-white p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-100 text-indigo-800" aria-hidden="true"><Icon size={20} /></span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-slate-900">{t(`agriHub.features.${feature.key}.title`)}</p>
                  <p className="text-sm leading-6 text-slate-600">{t(`agriHub.features.${feature.key}.body`)}</p>
                  <button type="button" onClick={() => open(feature.tab)} className="mt-1 text-sm font-semibold text-indigo-800 hover:underline">{t("agriHub.open")} →</button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <Card>
          <SectionTitle icon={WifiOff}>{t("agriHub.threeWays")}</SectionTitle>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
            <li className="flex gap-3"><Mic size={18} className="mt-0.5 shrink-0 text-emerald-700" aria-hidden="true" />{t("agriHub.threeWaysItems.voice")}</li>
            <li className="flex gap-3"><CloudSun size={18} className="mt-0.5 shrink-0 text-sky-700" aria-hidden="true" />{t("agriHub.threeWaysItems.live")}</li>
            <li className="flex gap-3"><WifiOff size={18} className="mt-0.5 shrink-0 text-slate-600" aria-hidden="true" />{t("agriHub.threeWaysItems.offline")}</li>
          </ul>
          <Link to="/offline-library" className="mt-4 inline-block text-sm font-semibold text-forest-800 hover:underline">{t("agriHub.offlineLibrary")}</Link>
        </Card>
        <Card>
          <SectionTitle icon={Phone}>{t("agriHub.helplines")}</SectionTitle>
          <ul className="mt-4 space-y-3">
            {HELPLINES.map((line) => (
              <li key={line.number} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-50 p-3">
                <div>
                  <p className="font-semibold text-slate-900">{line.label}</p>
                  <p className="text-xs text-slate-600">{line.telugu}</p>
                </div>
                <CallLink number={line.number} label={t("agriHub.call", { number: line.number })} />
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => askAi(t("agriHub.assistant.quick.q1"))} className="mt-4 text-sm font-semibold text-indigo-800 hover:underline">{t("agriHub.askAi")} →</button>
        </Card>
      </section>

      <section aria-labelledby="agri-sources">
        <h2 id="agri-sources" className="text-xl font-bold text-forest-900">{t("agriHub.officialSources")}</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {OFFICIAL_SOURCES.map((source) => (
            <li key={source.url} className="rounded-2xl border border-slate-200 bg-white p-3">
              <OfficialLink url={source.url} label={source.label} />
              <p className="mt-1 text-xs text-slate-600">{source.telugu}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/* ---------------- Page ---------------- */

export default function AgriculturePage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || "te";
  const speech = useSpeech(locale);
  const forecast = useFarmForecast();
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get("tab") || "overview";
  const tab = TABS.some((entry) => entry.key === requested) ? requested : "overview";
  const [selectedCrop, setSelectedCrop] = useState(searchParams.get("crop") || "");
  const [pendingQuestion, setPendingQuestion] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    let cancelled = false;
    agricultureService.farmerProfile()
      .then((data) => { if (!cancelled) setProfile(data); })
      .catch(() => { if (!cancelled) setProfile({ isRegistered: false, crops: [] }); });
    return () => { cancelled = true; };
  }, []);

  // Stop speaking when the farmer moves to another section.
  useEffect(() => { speech.stop(); }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = (key) => {
    setSearchParams(key === "overview" ? {} : { tab: key }, { replace: true });
    setResults(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openCrop = (key) => {
    setSelectedCrop(key);
    open("crops");
  };

  const askAi = (question) => {
    if (!question?.trim()) return;
    setPendingQuestion(question.trim());
    open("assistant");
  };

  const runSearch = (text) => {
    const value = text.trim();
    if (!value) {
      setResults(null);
      return;
    }
    setResults({ query: value, ...searchHub(value) });
  };

  const voiceSearch = () => {
    if (speech.listening) {
      speech.stopListening();
      return;
    }
    speech.listen({
      onResult: (words) => {
        setQuery(words);
        runSearch(words);
      },
    });
  };

  const panelProps = { onAsk: askAi, speech, locale };

  return (
    <div className="w-full space-y-6">
      <header className="grid overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 via-green-700 to-lime-700 text-white shadow-soft md:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="p-5 sm:p-7">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wide">
            <span aria-hidden="true">🌱</span>{t("agriHub.portal")}
          </p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{t("agriHub.title")}</h1>
          <p className="mt-1 text-lg font-semibold text-lime-100">{t("agriHub.tagline")}</p>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-emerald-50">{t("agriHub.companion")}</p>

          <form
            className="mt-5 flex max-w-2xl gap-2"
            role="search"
            onSubmit={(event) => { event.preventDefault(); runSearch(query); }}
          >
            <label htmlFor="agri-search" className="sr-only">{t("agriHub.searchLabel")}</label>
            <div className="relative flex-1">
              <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                id="agri-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={speech.listening ? (speech.interim || t("agriHub.listening")) : t("agriHub.searchPlaceholder")}
                maxLength={200}
                className="min-h-12 w-full rounded-2xl border-0 bg-white pl-10 pr-3 text-sm text-slate-900 shadow focus:outline-none focus:ring-2 focus:ring-lime-300"
              />
            </div>
            {speech.inputSupported && (
              <button
                type="button"
                onClick={voiceSearch}
                aria-label={speech.listening ? t("agriHub.stopVoice") : t("agriHub.voiceSearch")}
                title={speech.listening ? t("agriHub.stopVoice") : t("agriHub.voiceSearch")}
                className={`grid min-h-12 w-12 place-items-center rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${speech.listening ? "animate-pulse bg-red-600 text-white" : "bg-white/15 text-white hover:bg-white/25"}`}
              >
                {speech.listening ? <MicOff size={20} aria-hidden="true" /> : <Mic size={20} aria-hidden="true" />}
              </button>
            )}
            <button type="submit" className="min-h-12 rounded-2xl bg-lime-300 px-4 text-sm font-bold text-lime-950 hover:bg-lime-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
              <Search size={18} className="sm:hidden" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">{t("contentPage.search")}</span>
            </button>
          </form>
        </div>
        <img src="/images/services/agriculture.webp" alt={t("agriHub.photoAlt")} width="640" height="480" className="hidden h-full w-full object-cover md:block" />
      </header>

      {results && (
        <Card className="border-emerald-200" aria-live="polite">
          <h2 className="text-lg font-bold text-forest-900">{t("agriHub.searchResults")}</h2>
          {results.crops.length === 0 && results.tabs.length === 0 && <p className="mt-2 text-sm text-slate-600">{t("agriHub.noResults")}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {results.crops.map((crop) => (
              <button key={crop.key} type="button" onClick={() => openCrop(crop.key)} className={linkClass}>
                <span aria-hidden="true">{crop.emoji}</span>{crop.telugu} · {crop.name}
              </button>
            ))}
            {results.tabs.filter((key) => key !== "crops" || results.crops.length === 0).map((key) => (
              <button key={key} type="button" onClick={() => open(key)} className={linkClass}>{t(`agriHub.tabs.${key}`)} →</button>
            ))}
            <button type="button" onClick={() => askAi(results.query)} className={askClass}>
              <Sparkles size={16} aria-hidden="true" />{t("agriHub.askAiAbout", { q: results.query })}
            </button>
          </div>
        </Card>
      )}

      <ScrollableTabs
        tabs={TABS.map((entry) => ({ ...entry, label: t(`agriHub.tabs.${entry.key}`) }))}
        value={tab}
        onChange={open}
        label={t("agriHub.title")}
        scrollLeftLabel={t("agriHub.scrollLeft")}
        scrollRightLabel={t("agriHub.scrollRight")}
      />

      <div role="tabpanel" aria-label={t(`agriHub.tabs.${tab}`)}>
        {tab === "overview" && <Overview t={t} open={open} openCrop={openCrop} askAi={askAi} forecast={forecast} speech={speech} locale={locale} />}
        {tab === "crops" && <CropGuidePanel selectedCrop={selectedCrop} onSelectCrop={setSelectedCrop} onAsk={askAi} onOpenTab={open} speech={speech} />}
        {tab === "soil" && <SoilHealthPanel {...panelProps} />}
        {tab === "weather" && <WeatherPanel forecast={forecast} speech={speech} locale={locale} />}
        {tab === "doctor" && <CropDoctorPanel {...panelProps} />}
        {tab === "market" && <MarketPanel {...panelProps} />}
        {tab === "inputs" && <InputsPanel {...panelProps} />}
        {tab === "equipment" && <EquipmentPanel />}
        {tab === "schemes" && <SchemesPanel {...panelProps} />}
        {tab === "irrigation" && <IrrigationPanel {...panelProps} />}
        {tab === "community" && <CommunityPanel profile={profile} onProfileSaved={setProfile} />}
        {tab === "assistant" && (
          <FarmerAssistantPanel
            pendingQuestion={pendingQuestion}
            onPendingHandled={() => setPendingQuestion("")}
            speech={speech}
            locale={locale}
            profile={profile}
          />
        )}
      </div>

      <p className="text-xs leading-5 text-slate-500">{t("agriHub.disclaimer")}</p>
    </div>
  );
}

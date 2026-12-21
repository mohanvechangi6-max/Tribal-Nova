import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  GraduationCap,
  HeartPulse,
  Landmark,
  LayoutGrid,
  Library,
  Mic,
  MicOff,
  RefreshCw,
  Search,
  Smartphone,
  Sprout,
  Trees,
  Video,
  Volume2,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import ScrollableTabs from "../components/ui/ScrollableTabs";
import Skeleton from "../components/ui/Skeleton";
import LibraryArticleCard, { articleSpeechText } from "../components/library/LibraryArticleCard";
import LibraryDownloadCenter from "../components/library/LibraryDownloadCenter";
import LibraryFileShelf from "../components/library/LibraryFileShelf";
import {
  KNOWLEDGE_ARTICLES,
  KNOWLEDGE_VERSION,
  LIBRARY_CATEGORIES,
  LIBRARY_IMAGES,
  SAMPLE_QUESTIONS,
  SYNONYMS,
} from "../data/offlineKnowledge";
import { LEARNING_PLATFORMS, SCHOOL_RESOURCES } from "../data/educationHub";
import { useSpeech } from "../hooks/useSpeech";
import { schemeService } from "../services/schemeService";
import { getApiErrorMessage } from "../utils/apiError";
import { buildSynonymIndex, indexArticle, searchArticles } from "../utils/librarySearch";
import { addLocal } from "../utils/notificationStore";
import {
  addBookmark,
  cacheAppFiles,
  listBookmarks,
  readPack,
  removeBookmark,
  removePack,
  requestPersistence,
  savePack,
  storageEstimate,
} from "../utils/libraryStore";

const CATEGORY_ICONS = {
  agriculture: Sprout,
  education: GraduationCap,
  health: HeartPulse,
  government: Landmark,
  culture: Trees,
  digital: Smartphone,
};

const PAGE_SIZE = 12;
const SYNONYM_INDEX = buildSynonymIndex(SYNONYMS);

const PDF_SOURCES = SCHOOL_RESOURCES.filter((item) => item.link).map((item) => ({ label: item.link.label, url: item.link.url, body: item.title }));
const VIDEO_SOURCES = [
  { label: "DIKSHA", url: "https://diksha.gov.in/", body: "AP పాఠ్యపుస్తకాల ఆధారంగా పాఠాల వీడియోలు (తెలుగు, ఇంగ్లీష్ మీడియం)." },
  ...LEARNING_PLATFORMS.filter((item) => item.url && /SWAYAM|NPTEL|Skill India/.test(item.name)).map((item) => ({ label: item.name, url: item.url, body: item.body })),
];

// Published schemes from the server, shaped like library articles.
function publishedSchemeArticle(scheme) {
  const lines = (text) => String(text || "").split(/\n+/).map((line) => line.trim()).filter(Boolean);
  return {
    id: `published-${scheme._id}`,
    category: "government",
    topics: ["schemes", "welfare"],
    title: scheme.name,
    summary: scheme.summary,
    sections: [
      { heading: "ముఖ్య ప్రయోజనాలు", points: lines(scheme.benefits) },
      { heading: "అర్హతలు", points: lines(scheme.eligibility) },
      { heading: "అవసరమైన పత్రాలు", points: (scheme.requiredDocuments || []).filter(Boolean) },
      { heading: "దరఖాస్తు విధానం", points: (scheme.applicationProcedure || []).filter(Boolean) },
    ],
    keywords: [scheme.category, scheme.scope].filter(Boolean),
    link: scheme.officialSourceUrl ? { url: scheme.officialSourceUrl } : null,
    isPublished: true,
    isSampleData: scheme.isSampleData,
  };
}

export default function OfflineLibraryPage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || "te";
  const teluguFirst = locale === "te";
  const reader = useSpeech("te"); // the library is written in Telugu
  const voice = useSpeech(locale);
  const searchRef = useRef(null);
  const categoriesRef = useRef(null);
  const tabsRef = useRef(null);

  const [online, setOnline] = useState(() => navigator.onLine);
  const [pack, setPack] = useState(null);
  const [loadingPack, setLoadingPack] = useState(true);
  const [bookmarks, setBookmarks] = useState(() => new Set());
  const [storage, setStorage] = useState(null);
  const [notice, setNotice] = useState(null);
  const [downloading, setDownloading] = useState(false);

  const [tab, setTab] = useState("library");
  const [query, setQuery] = useState("");
  const [categoryKey, setCategoryKey] = useState(null);
  const [topicKey, setTopicKey] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [voiceError, setVoiceError] = useState("");

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const refreshStorage = useCallback(() => { storageEstimate().then(setStorage); }, []);

  useEffect(() => {
    let active = true;
    Promise.all([readPack(), listBookmarks()])
      .then(([savedPack, savedBookmarks]) => {
        if (!active) return;
        setPack(savedPack);
        setBookmarks(new Set(savedBookmarks.map((row) => row.id)));
      })
      .catch(() => { if (active) setNotice({ type: "error", text: t("offlineLibraryPage.storageError") }); })
      .finally(() => { if (active) setLoadingPack(false); });
    refreshStorage();
    return () => { active = false; };
  }, [refreshStorage, t]);

  /* ---------------- Library content ---------------- */

  const articles = useMemo(
    () => [...KNOWLEDGE_ARTICLES, ...(pack?.schemes || []).map(publishedSchemeArticle)],
    [pack],
  );
  const indexed = useMemo(() => articles.map((item) => indexArticle(item)), [articles]);
  const categoryByKey = useMemo(() => Object.fromEntries(LIBRARY_CATEGORIES.map((category) => [category.key, category])), []);
  const countByCategory = useMemo(() => {
    const counts = {};
    articles.forEach((item) => { counts[item.category] = (counts[item.category] || 0) + 1; });
    return counts;
  }, [articles]);

  const label = useCallback((entry) => (teluguFirst ? entry.telugu : entry.title), [teluguFirst]);
  const subLabel = useCallback((entry) => (teluguFirst ? entry.title : entry.telugu), [teluguFirst]);

  const searchResults = useMemo(() => searchArticles(indexed, query, SYNONYM_INDEX), [indexed, query]);
  const filtered = useMemo(() => {
    let list = searchResults || articles;
    if (categoryKey) list = list.filter((item) => item.category === categoryKey);
    if (topicKey) list = list.filter((item) => item.topics?.includes(topicKey));
    return list;
  }, [articles, categoryKey, searchResults, topicKey]);

  useEffect(() => { setVisible(PAGE_SIZE); }, [query, categoryKey, topicKey]);

  const bookmarkedArticles = useMemo(
    () => articles.filter((item) => bookmarks.has(item.id)),
    [articles, bookmarks],
  );

  const isCurrent = Boolean(pack && pack.version === KNOWLEDGE_VERSION);

  /* ---------------- Actions ---------------- */

  const chooseCategory = (key) => {
    setCategoryKey((current) => (current === key ? null : key));
    setTopicKey(null);
    setTab("library");
  };

  const toggleBookmark = async (id) => {
    const next = new Set(bookmarks);
    try {
      if (next.has(id)) {
        next.delete(id);
        await removeBookmark(id);
      } else {
        next.add(id);
        await addBookmark(id);
      }
      setBookmarks(next);
    } catch {
      setNotice({ type: "error", text: t("offlineLibraryPage.storageError") });
    }
  };

  const startVoiceSearch = () => {
    setVoiceError("");
    if (voice.listening) {
      voice.stopListening();
      return;
    }
    setTab("library");
    voice.listen({
      onResult: (words) => setQuery(words),
      onError: (code) => {
        const known = ["unsupported", "network", "not-allowed", "service-not-allowed", "no-speech", "audio-capture"];
        const key = code === "service-not-allowed" ? "not-allowed" : known.includes(code) ? code : "generic";
        setVoiceError(t(`offlineLibraryPage.voiceErrors.${key}`));
      },
    });
  };

  const download = async () => {
    setDownloading(true);
    setNotice(null);
    let schemes = pack?.schemes || [];
    let schemeError = "";
    try {
      const result = await schemeService.list({ page: 1, limit: 50 });
      schemes = result.schemes || [];
    } catch (error) {
      schemeError = getApiErrorMessage(error, t("offlineLibraryPage.syncError"));
    }
    let appCached = false;
    try {
      appCached = await cacheAppFiles(LIBRARY_IMAGES);
    } catch {
      appCached = false;
    }
    const nextPack = { version: KNOWLEDGE_VERSION, savedAt: new Date().toISOString(), schemes, appCached };
    try {
      await savePack(nextPack);
      await requestPersistence();
      setPack(nextPack);
      // A device-only alert on the Notifications page, which also works offline.
      void addLocal({
        id: `library-saved-${nextPack.savedAt}`,
        category: "library",
        titleKey: "notificationsPage.local.librarySavedTitle",
        bodyKey: "notificationsPage.local.librarySavedBody",
        params: { articles: KNOWLEDGE_ARTICLES.length, schemes: schemes.length },
        link: "/offline-library",
        createdAt: nextPack.savedAt,
      });
      setNotice(schemeError
        ? { type: "warning", text: t("offlineLibraryPage.partial", { error: schemeError }) }
        : { type: "success", text: t("offlineLibraryPage.success", { articles: KNOWLEDGE_ARTICLES.length, schemes: schemes.length }) });
    } catch (error) {
      setNotice({
        type: "error",
        text: error?.name === "QuotaExceededError" ? t("offlineLibraryPage.file.quota") : t("offlineLibraryPage.storageError"),
      });
    } finally {
      setDownloading(false);
      refreshStorage();
    }
  };

  const remove = async () => {
    if (!window.confirm(t("offlineLibraryPage.center.confirmRemove"))) return;
    try {
      await removePack();
      setPack(null);
      setNotice({ type: "success", text: t("offlineLibraryPage.center.removed") });
    } catch {
      setNotice({ type: "error", text: t("offlineLibraryPage.storageError") });
    } finally {
      refreshStorage();
    }
  };

  const goToTab = (key) => {
    setTab(key);
    tabsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const features = [
    { key: "search", icon: Search, action: () => { setTab("library"); searchRef.current?.focus(); } },
    { key: "voice", icon: Mic, action: startVoiceSearch },
    { key: "tts", icon: Volume2, action: () => goToTab("library") },
    { key: "pdf", icon: FileText, action: () => goToTab("pdf") },
    { key: "videos", icon: Video, action: () => goToTab("videos") },
    { key: "bookmark", icon: Bookmark, action: () => goToTab("bookmarks") },
    { key: "smart", icon: LayoutGrid, action: () => categoriesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }) },
    { key: "download", icon: Download, action: () => goToTab("download") },
  ];

  const tabClasses = {
    idle: "border-slate-200 bg-white text-slate-700 hover:bg-forest-50",
    active: "border-forest-700 bg-forest-700 text-white",
  };
  const tabs = [
    { key: "library", icon: BookOpen, label: t("offlineLibraryPage.tabs.library"), ...tabClasses },
    { key: "bookmarks", icon: Bookmark, label: `${t("offlineLibraryPage.tabs.bookmarks")}${bookmarks.size ? ` (${bookmarks.size})` : ""}`, ...tabClasses },
    { key: "pdf", icon: FileText, label: t("offlineLibraryPage.tabs.pdf"), ...tabClasses },
    { key: "videos", icon: Video, label: t("offlineLibraryPage.tabs.videos"), ...tabClasses },
    { key: "download", icon: Download, label: t("offlineLibraryPage.tabs.download"), ...tabClasses },
  ];

  const renderCard = (item) => {
    const category = categoryByKey[item.category];
    const topicLabels = (item.topics || [])
      .map((key) => category?.topics.find((topic) => topic.key === key))
      .filter(Boolean)
      .map(label);
    return (
      <LibraryArticleCard
        key={item.id}
        item={item}
        category={category ? label(category) : ""}
        topicLabels={topicLabels}
        expanded={expandedId === item.id}
        onToggle={() => setExpandedId((current) => (current === item.id ? null : item.id))}
        bookmarked={bookmarks.has(item.id)}
        onBookmark={() => toggleBookmark(item.id)}
        speaking={reader.speakingId === item.id}
        onListen={() => reader.toggleSpeak(articleSpeechText(item), item.id)}
        canListen={reader.outputSupported}
        online={online}
      />
    );
  };

  const noticeStyles = {
    success: "border-forest-200 bg-forest-50 text-forest-800",
    warning: "border-amber-200 bg-amber-50 text-amber-900",
    error: "border-red-200 bg-red-50 text-red-800",
  };
  const selectedCategory = categoryKey ? categoryByKey[categoryKey] : null;

  return (
    <section className="w-full space-y-6" aria-labelledby="offline-library-title">
      {/* ---------------- Hero ---------------- */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b2f1f] via-[#14532d] to-[#087A46] p-6 text-white shadow-soft sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-20 right-24 h-40 w-40 rounded-full bg-white/5" aria-hidden="true" />
        <div className="relative">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide">
            <Library size={14} aria-hidden="true" />
            {t("offlineLibraryPage.brand")} · {t("offlineLibraryPage.brandTagline")}
          </p>
          <h1 id="offline-library-title" className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
            {t("offlineLibraryPage.title")}
          </h1>
          <p className="mt-2 text-lg font-semibold text-emerald-100">{t("offlineLibraryPage.subtitle")}</p>
          <p className="mt-1 font-telugu text-base text-white/90">{t("offlineLibraryPage.teluguTagline")}</p>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm font-semibold">
            <span className="inline-flex min-h-9 items-center gap-2 rounded-full bg-white/15 px-3">
              {online ? <Wifi size={16} aria-hidden="true" /> : <WifiOff size={16} aria-hidden="true" />}
              {online ? t("offlineLibraryPage.online") : t("offlineLibraryPage.offline")}
            </span>
            <span className="inline-flex min-h-9 items-center gap-2 rounded-full bg-white/15 px-3">
              <BookOpen size={16} aria-hidden="true" />
              {t("offlineLibraryPage.available", { count: articles.length })}
            </span>
            {!loadingPack && (
              <span className={`inline-flex min-h-9 items-center gap-2 rounded-full px-3 ${isCurrent ? "bg-emerald-400 text-[#0b2f1f]" : "bg-amber-300 text-amber-950"}`}>
                <CheckCircle2 size={16} aria-hidden="true" />
                {isCurrent ? t("offlineLibraryPage.ready") : pack ? t("offlineLibraryPage.updateAvailable") : t("offlineLibraryPage.notReady")}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={download}
            disabled={!online || downloading}
            className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-2xl bg-white px-5 font-semibold text-[#14532d] shadow-soft transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#14532d] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {downloading ? <RefreshCw size={18} className="animate-spin" aria-hidden="true" /> : <Download size={18} aria-hidden="true" />}
            {downloading ? t("offlineLibraryPage.downloading") : pack ? t("offlineLibraryPage.update") : t("offlineLibraryPage.download")}
          </button>
          {!online && <p className="mt-2 text-sm text-white/85">{t("offlineLibraryPage.offlineHint")}</p>}
        </div>
      </header>

      {notice && (
        <p role={notice.type === "error" ? "alert" : "status"} className={`rounded-xl border p-3 text-sm ${noticeStyles[notice.type]}`}>
          {notice.text}
        </p>
      )}

      {/* ---------------- Search ---------------- */}
      <Card className="!p-4 sm:!p-5">
        <form role="search" onSubmit={(event) => { event.preventDefault(); setTab("library"); }} className="flex items-center gap-2">
          <label htmlFor="library-search" className="sr-only">{t("offlineLibraryPage.searchLabel")}</label>
          <div className="relative flex-1">
            <Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden="true" />
            <input
              id="library-search"
              ref={searchRef}
              type="search"
              value={voice.listening && voice.interim ? voice.interim : query}
              onChange={(event) => { setQuery(event.target.value); setTab("library"); }}
              placeholder={t("offlineLibraryPage.searchPlaceholder")}
              className="field-control min-h-14 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-12 text-base text-slate-900 placeholder:text-slate-500 focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-600/30"
            />
            {query && (
              <button
                type="button"
                onClick={() => { setQuery(""); searchRef.current?.focus(); }}
                aria-label={t("offlineLibraryPage.clearSearch")}
                className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={startVoiceSearch}
            aria-pressed={voice.listening}
            aria-label={voice.listening ? t("offlineLibraryPage.stopVoice") : t("offlineLibraryPage.voiceSearch")}
            title={voice.listening ? t("offlineLibraryPage.stopVoice") : t("offlineLibraryPage.voiceSearch")}
            className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-2 ${voice.listening ? "animate-pulse bg-red-600 text-white" : "bg-forest-700 text-white hover:bg-forest-800"}`}
          >
            {voice.listening ? <MicOff size={22} aria-hidden="true" /> : <Mic size={22} aria-hidden="true" />}
          </button>
        </form>
        <div aria-live="polite" className="text-sm">
          {voice.listening && <p className="mt-2 font-semibold text-red-700">{t("offlineLibraryPage.listening")}</p>}
          {voiceError && <p className="mt-2 text-amber-800">{voiceError}</p>}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-slate-600">{t("offlineLibraryPage.tryAsking")}</span>
          {SAMPLE_QUESTIONS.slice(0, 6).map((question) => (
            <button
              key={question}
              type="button"
              onClick={() => { setQuery(question); setTab("library"); }}
              className="min-h-9 rounded-full border border-forest-100 bg-forest-50 px-3 text-sm text-forest-800 transition hover:border-forest-300"
            >
              {question}
            </button>
          ))}
        </div>
      </Card>

      {/* ---------------- Smart categories ---------------- */}
      <section ref={categoriesRef} aria-labelledby="library-categories-title" className="scroll-mt-24">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <h2 id="library-categories-title" className="text-xl font-bold text-forest-900">{t("offlineLibraryPage.categoriesTitle")}</h2>
          {categoryKey && (
            <button type="button" onClick={() => chooseCategory(null)} className="min-h-10 text-sm font-semibold text-forest-800 hover:underline">
              {t("offlineLibraryPage.allCategories")}
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {LIBRARY_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category.key] || BookOpen;
            const selected = categoryKey === category.key;
            return (
              <button
                key={category.key}
                type="button"
                onClick={() => chooseCategory(category.key)}
                aria-pressed={selected}
                className={`group flex flex-col overflow-hidden rounded-3xl border bg-white text-left shadow-card transition hover:-translate-y-0.5 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 ${selected ? "border-forest-600 ring-2 ring-forest-600" : "border-slate-200"}`}
              >
                <div className="relative h-24 w-full overflow-hidden bg-forest-100">
                  <img src={category.photo} alt="" loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
                  <span className="absolute bottom-2 left-2 grid h-10 w-10 place-items-center rounded-xl bg-white/95 text-forest-700 shadow-card">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-3">
                  <span className="font-bold leading-snug text-forest-900">{label(category)}</span>
                  <span className="mt-0.5 text-xs text-slate-600">{subLabel(category)}</span>
                  <span className="mt-2 text-xs font-semibold text-forest-700">
                    {t("offlineLibraryPage.articleCount", { count: countByCategory[category.key] || 0 })}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {selectedCategory && (
          <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-card">
            <p className="text-sm leading-6 text-slate-700">{selectedCategory.summary}</p>
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={t("offlineLibraryPage.topicsLabel")}>
              {[{ key: null }, ...selectedCategory.topics].map((topic) => {
                const active = topicKey === topic.key;
                return (
                  <button
                    key={topic.key || "all"}
                    type="button"
                    onClick={() => setTopicKey(topic.key)}
                    aria-pressed={active}
                    className={`min-h-10 rounded-full border px-4 text-sm font-semibold transition ${active ? "border-forest-700 bg-forest-700 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-forest-50"}`}
                  >
                    {topic.key ? label(topic) : t("offlineLibraryPage.allTopics")}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* ---------------- Sections ---------------- */}
      <div ref={tabsRef} className="scroll-mt-24 space-y-4">
        <ScrollableTabs
          tabs={tabs}
          value={tab}
          onChange={setTab}
          label={t("offlineLibraryPage.tabsLabel")}
          scrollLeftLabel={t("offlineLibraryPage.scrollLeft")}
          scrollRightLabel={t("offlineLibraryPage.scrollRight")}
        />

        {reader.outputSupported && reader.voicesLoaded && !reader.hasLanguageVoice && (tab === "library" || tab === "bookmarks") && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{t("offlineLibraryPage.noTeluguVoice")}</p>
        )}

        {tab === "library" && (
          <div role="tabpanel" className="space-y-4">
            <p className="text-sm font-semibold text-slate-600" aria-live="polite">
              {query.trim()
                ? t("offlineLibraryPage.results", { count: filtered.length, query: query.trim() })
                : t("offlineLibraryPage.articleCount", { count: filtered.length })}
            </p>
            {loadingPack ? (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                <Skeleton className="h-48 rounded-3xl" />
                <Skeleton className="h-48 rounded-3xl" />
                <Skeleton className="h-48 rounded-3xl" />
              </div>
            ) : filtered.length === 0 ? (
              <Card>
                <EmptyState
                  icon={Search}
                  title={t("offlineLibraryPage.noResultsTitle")}
                  description={t("offlineLibraryPage.noResultsDescription")}
                  action={categoryKey ? (
                    <button
                      type="button"
                      onClick={() => chooseCategory(null)}
                      className="min-h-11 rounded-2xl bg-forest-700 px-5 font-semibold text-white hover:bg-forest-800"
                    >
                      {t("offlineLibraryPage.searchAllCategories")}
                    </button>
                  ) : null}
                />
              </Card>
            ) : (
              <>
                <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {filtered.slice(0, visible).map(renderCard)}
                </div>
                {filtered.length > visible && (
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisible((count) => count + PAGE_SIZE)}
                      className="min-h-12 rounded-2xl border border-forest-200 bg-white px-6 font-semibold text-forest-800 hover:bg-forest-50"
                    >
                      {t("offlineLibraryPage.showMore", { count: filtered.length - visible })}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {tab === "bookmarks" && (
          <div role="tabpanel">
            {bookmarkedArticles.length === 0 ? (
              <Card>
                <EmptyState icon={Bookmark} title={t("offlineLibraryPage.bookmarksEmptyTitle")} description={t("offlineLibraryPage.bookmarksEmptyDescription")} />
              </Card>
            ) : (
              <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">{bookmarkedArticles.map(renderCard)}</div>
            )}
          </div>
        )}

        {tab === "pdf" && <div role="tabpanel"><LibraryFileShelf kind="pdf" sources={PDF_SOURCES} onStored={refreshStorage} /></div>}
        {tab === "videos" && <div role="tabpanel"><LibraryFileShelf kind="video" sources={VIDEO_SOURCES} onStored={refreshStorage} /></div>}

        {tab === "download" && (
          <div role="tabpanel">
            <LibraryDownloadCenter
              pack={pack}
              isCurrent={isCurrent}
              online={online}
              downloading={downloading}
              onDownload={download}
              onRemove={remove}
              articleCount={KNOWLEDGE_ARTICLES.length}
              storage={storage}
            />
          </div>
        )}
      </div>

      {/* ---------------- Special features ---------------- */}
      <section aria-labelledby="library-features-title">
        <h2 id="library-features-title" className="mb-3 text-xl font-bold text-forest-900">{t("offlineLibraryPage.featuresTitle")}</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {features.map(({ key, icon: Icon, action }) => (
            <button
              key={key}
              type="button"
              onClick={action}
              className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-card transition hover:border-forest-300 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-forest-50 text-forest-700">
                <Icon size={19} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-bold leading-snug text-forest-900">{t(`offlineLibraryPage.features.${key}.title`)}</span>
                <span className="mt-0.5 block text-sm leading-5 text-slate-600">{t(`offlineLibraryPage.features.${key}.body`)}</span>
              </span>
            </button>
          ))}
        </div>
      </section>
    </section>
  );
}

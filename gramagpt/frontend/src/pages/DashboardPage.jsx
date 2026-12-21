import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookMarked,
  Bot,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  GraduationCap,
  HandHeart,
  HeartPulse,
  House,
  Landmark,
  MapPin,
  MapPinned,
  Megaphone,
  Mic,
  Settings,
  Sprout,
  Users,
  Wheat,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import Badge from "../components/ui/Badge";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import Skeleton from "../components/ui/Skeleton";
import { dashboardService } from "../services/dashboardService";
import { villageService } from "../services/villageService";
import { getApiErrorMessage } from "../utils/apiError";

const villageStorageKey = "gramagpt-village-id";

const statisticCards = [
  { key: "population", icon: Users, theme: "blue" },
  { key: "activeSchemes", icon: HandHeart, theme: "violet" },
  { key: "activeServices", icon: CheckCircle2, theme: "emerald" },
  { key: "healthFacilities", icon: HeartPulse, theme: "rose" },
  { key: "pendingComplaints", icon: ClipboardList, theme: "amber" },
  { key: "announcements", icon: Megaphone, theme: "cyan" },
];

const statisticThemes = {
  blue: "bg-blue-50 text-blue-700",
  violet: "bg-violet-50 text-violet-700",
  emerald: "bg-emerald-50 text-emerald-700",
  rose: "bg-rose-50 text-rose-700",
  amber: "bg-amber-50 text-amber-700",
  cyan: "bg-cyan-50 text-cyan-700",
};

const quickLinks = [
  { key: "dashboard", path: "/dashboard", icon: House, theme: "blue" },
  { key: "assistant", path: "/assistant", icon: Bot, theme: "violet" },
  { key: "voiceAssistant", path: "/voice-assistant", icon: Mic, theme: "teal" },
  { key: "schemes", path: "/schemes", icon: Landmark, theme: "amber" },
  { key: "educationHub", path: "/education", icon: GraduationCap, theme: "blue" },
  { key: "agriculture", path: "/agriculture", icon: Wheat, theme: "emerald" },
  { key: "health", path: "/health", icon: HeartPulse, theme: "rose" },
  { key: "services", path: "/services", icon: Building2, theme: "amber" },
  { key: "offlineLibrary", path: "/offline-library", icon: BookMarked, theme: "sky" },
  { key: "villageMap", path: "/village-map", icon: MapPinned, theme: "teal" },
  { key: "notifications", path: "/notifications", icon: Bell, theme: "amber" },
  { key: "settings", path: "/settings", icon: Settings, theme: "violet" },
];

const quickThemes = {
  blue: "bg-blue-50 text-blue-700 hover:bg-blue-100",
  violet: "bg-violet-50 text-violet-700 hover:bg-violet-100",
  teal: "bg-teal-50 text-teal-700 hover:bg-teal-100",
  amber: "bg-amber-50 text-amber-800 hover:bg-amber-100",
  emerald: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100",
  rose: "bg-rose-50 text-rose-700 hover:bg-rose-100",
  sky: "bg-sky-50 text-sky-700 hover:bg-sky-100",
};

// The quick-access boxes pop in one after another, like the tiles on the home banner.
const quickList = { hidden: {}, show: { transition: { delayChildren: 0.15, staggerChildren: 0.12 } } };
const quickItem = {
  hidden: { opacity: 0, y: 24, scale: 0.85 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 220, damping: 18 } },
};

function weatherDescriptionKey(code) {
  if ([0].includes(code)) return "clear";
  if ([1].includes(code)) return "mainlyClear";
  if ([2].includes(code)) return "partlyCloudy";
  if ([3].includes(code)) return "overcast";
  if ([45, 48].includes(code)) return "fog";
  if ([51, 53, 55, 56, 57].includes(code)) return "drizzle";
  if ([61, 63, 65, 66, 67].includes(code)) return "rain";
  if ([71, 73, 75, 77].includes(code)) return "snow";
  if ([80, 81, 82, 85, 86].includes(code)) return "showers";
  if ([95, 96, 99].includes(code)) return "thunderstorm";
  return "unknownWeather";
}

function WeatherIcon({ code }) {
  if ([45, 48].includes(code)) return <CloudFog size={24} aria-hidden="true" />;
  if ([51, 53, 55, 56, 57].includes(code)) return <CloudDrizzle size={24} aria-hidden="true" />;
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return <CloudRain size={24} aria-hidden="true" />;
  if ([71, 73, 75, 77, 85, 86].includes(code)) return <CloudSnow size={24} aria-hidden="true" />;
  if ([95, 96, 99].includes(code)) return <CloudLightning size={24} aria-hidden="true" />;
  if ([0, 1, 2].includes(code)) return <CloudSun size={24} aria-hidden="true" />;
  return <Cloud size={24} aria-hidden="true" />;
}

function relativeTime(value, locale) {
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return "";
  const seconds = Math.round((timestamp - Date.now()) / 1000);
  const absoluteSeconds = Math.abs(seconds);
  const unit = absoluteSeconds < 60 ? "second" : absoluteSeconds < 3600 ? "minute" : absoluteSeconds < 86400 ? "hour" : "day";
  const divisor = unit === "second" ? 1 : unit === "minute" ? 60 : unit === "hour" ? 3600 : 86400;
  return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(Math.round(seconds / divisor), unit);
}

export default function DashboardPage() {
  const { t, i18n } = useTranslation();
  const reduceMotion = useReducedMotion();
  const { user } = useAuth();
  const { socket } = useSocket();
  const userVillageId = user?.villageId ? String(user.villageId) : "";
  const [villages, setVillages] = useState([]);
  const [selectedVillageId, setSelectedVillageId] = useState(
    () => userVillageId || window.localStorage.getItem(villageStorageKey) || "",
  );
  const [data, setData] = useState(null);
  const [loadingVillages, setLoadingVillages] = useState(true);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [error, setError] = useState("");
  const locale = i18n.resolvedLanguage || "te";

  const refreshDashboard = useCallback(async (showLoading = false) => {
    if (!selectedVillageId) {
      setData(null);
      return;
    }
    if (showLoading) setLoadingDashboard(true);
    setError("");
    try {
      const dashboard = await dashboardService.get(selectedVillageId);
      setData(dashboard);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, t("dashboardPage.loadError")));
    } finally {
      if (showLoading) setLoadingDashboard(false);
    }
  }, [selectedVillageId, t]);

  useEffect(() => {
    let active = true;
    villageService.list().then((availableVillages) => {
      if (!active) return;
      setVillages(availableVillages);
      const savedVillage = window.localStorage.getItem(villageStorageKey);
      const requestedVillage = userVillageId || savedVillage || "";
      const isAvailable = availableVillages.some((village) => village.id === requestedVillage);
      if (requestedVillage && isAvailable) setSelectedVillageId(requestedVillage);
      else if (userVillageId) {
        setSelectedVillageId("");
        setError(t("dashboardPage.loadError"));
      } else if (savedVillage && !isAvailable) {
        window.localStorage.removeItem(villageStorageKey);
        setSelectedVillageId("");
      }
    }).catch((requestError) => {
      if (active) setError(getApiErrorMessage(requestError, t("dashboardPage.loadError")));
    }).finally(() => {
      if (active) setLoadingVillages(false);
    });
    return () => { active = false; };
  }, [userVillageId, t]);

  useEffect(() => {
    void refreshDashboard(true);
    if (!selectedVillageId) return undefined;
    const intervalId = window.setInterval(() => void refreshDashboard(), 60000);
    return () => window.clearInterval(intervalId);
  }, [refreshDashboard, selectedVillageId]);

  useEffect(() => {
    if (!socket || !selectedVillageId) return undefined;
    let active = true;
    const refreshForVillage = (event) => {
      if (event?.villageId && event.villageId !== selectedVillageId) return;
      void refreshDashboard();
    };
    socket.on("dashboard:countersUpdated", refreshForVillage);
    socket.on("announcement:new", refreshForVillage);
    socket.on("health:facilitiesUpdated", refreshForVillage);
    socket.emit("village:join", { villageId: selectedVillageId }, (result) => {
      if (active && !result?.success) setError(t("dashboardPage.liveUnavailable"));
    });
    return () => {
      active = false;
      socket.off("dashboard:countersUpdated", refreshForVillage);
      socket.off("announcement:new", refreshForVillage);
      socket.off("health:facilitiesUpdated", refreshForVillage);
    };
  }, [selectedVillageId, socket, refreshDashboard, t]);

  const formatDate = (date, options) => new Intl.DateTimeFormat(locale, options).format(new Date(date));

  const village = data?.village;
  const hasCoordinates = Number.isFinite(village?.latitude) && Number.isFinite(village?.longitude);
  const mapLink = hasCoordinates
    ? `https://www.openstreetmap.org/?mlat=${village.latitude}&mlon=${village.longitude}#map=13/${village.latitude}/${village.longitude}`
    : "/village-map";

  return (
    <div className="w-full space-y-5">
      {/* Same Alluri artwork as the home page banner. Phones: picture on top, text below it.
          Larger screens: the picture fills the banner and the text sits over its right side. */}
      <section className="relative isolate overflow-hidden rounded-3xl bg-white shadow-[0_14px_35px_rgba(20,70,110,0.12)] sm:flex sm:aspect-[1672/1005]" aria-labelledby="dashboard-hero-title">
        <picture>
          <source media="(max-width: 1023px)" srcSet="/images/home/alluri-hero-small.webp?v=6" />
          <img
            src="/images/home/alluri-hero.webp?v=6"
            alt={t("homePage.bannerPhotoAlt")}
            width="1672"
            height="1005"
            fetchpriority="high"
            className="block aspect-[16/9] w-full object-cover object-left sm:absolute sm:inset-0 sm:-z-20 sm:aspect-auto sm:h-full sm:object-center"
          />
        </picture>
        <div className="absolute inset-0 -z-10 hidden bg-gradient-to-l from-white/95 via-white/70 to-transparent sm:block" aria-hidden="true" />
        <div className="relative z-10 flex flex-col px-5 py-5 sm:ml-auto sm:w-[58%] sm:justify-center sm:px-7 sm:py-7 lg:w-[50%]">
          <p className="mb-2 inline-flex w-fit items-center gap-2 rounded-full bg-emerald-800/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.13em] text-emerald-900">
            <Sprout size={14} aria-hidden="true" /> {t("dashboardPage.heroEyebrow")}
          </p>
          <h1 id="dashboard-hero-title" className="text-3xl font-black leading-tight tracking-tight text-emerald-800 sm:text-4xl lg:text-5xl">
            {t("dashboardPage.heroTitle")}
          </h1>
          <p className="mt-1 text-lg font-bold italic text-slate-800 sm:text-xl lg:text-2xl">{t("dashboardPage.heroSubtitle")}</p>
          <p className="mt-2 hidden max-w-xl text-sm font-medium text-slate-700 sm:block">{t("dashboardPage.heroDescription")}</p>
          {village && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {village && <p className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-forest-900 shadow-sm"><MapPin size={14} aria-hidden="true" />{village.name} · {village.mandal}</p>}
              {village?.isSampleData && <Badge variant="amber">{t("dashboardPage.sampleData")}</Badge>}
            </div>
          )}
          <p className="mt-3 hidden text-xs font-bold text-forest-900 sm:block">{t("dashboardPage.heroTribute")}</p>
        </div>
      </section>

      {error && <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{error}</p>}
      {!loadingVillages && !selectedVillageId && villages.length > 0 && !error && (
        <Card><EmptyState icon={MapPin} title={t("dashboardPage.selectVillage")} description={t("dashboardPage.selectVillageHint")} /></Card>
      )}
      {!loadingVillages && villages.length === 0 && !error && <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{t("dashboardPage.noVillages")}</p>}

      <section aria-labelledby="village-statistics-title">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="village-statistics-title" className="text-lg font-extrabold text-slate-900">{t("dashboardPage.statisticsTitle")}</h2>
          {village && <span className="text-xs font-medium text-slate-500">{village.name}{village.isSampleData ? ` · ${t("dashboardPage.sampleData")}` : ""}</span>}
        </div>
        {loadingDashboard && !data ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">{statisticCards.map(({ key }) => <Skeleton key={key} className="h-24 rounded-2xl" />)}</div>
        ) : data ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
            {statisticCards.map(({ key, icon: Icon, theme }) => {
              const value = data.statistics[key];
              return (
                <Card key={key} className="!rounded-2xl !border-slate-100 !bg-white !p-4 shadow-[0_5px_16px_rgba(20,50,80,0.06)]">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`grid h-10 w-10 place-items-center rounded-xl ${statisticThemes[theme]}`}><Icon size={20} aria-hidden="true" /></span>
                    <span className="text-2xl font-extrabold tabular-nums text-slate-900">{value === null || value === undefined ? "—" : new Intl.NumberFormat(locale).format(value)}</span>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-slate-600">{t(`dashboardPage.${key}`)}</p>
                </Card>
              );
            })}
          </div>
        ) : null}
      </section>

      <section aria-labelledby="quick-access-title">
        <div className="mb-3 flex items-center justify-between gap-3 rounded-t-2xl">
          <h2 id="quick-access-title" className="flex items-center gap-2 text-lg font-extrabold text-slate-900"><Activity className="text-emerald-700" size={20} aria-hidden="true" />{t("dashboardPage.quickServices")}</h2>
          <span className="hidden text-xs font-semibold text-emerald-800 sm:inline">{t("dashboardPage.quickAccessHint")}</span>
        </div>
        <motion.div
          className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6"
          variants={reduceMotion ? undefined : quickList}
          initial={reduceMotion ? false : "hidden"}
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
        >
          {quickLinks.map(({ key, path, icon: Icon, theme }) => (
            <motion.div key={key} variants={reduceMotion ? undefined : quickItem}>
              <Link to={path} className={`group flex h-full min-h-[92px] flex-col items-center justify-center gap-2 rounded-2xl p-3 text-center shadow-[0_4px_14px_rgba(25,55,85,0.06)] transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 ${quickThemes[theme]}`}>
                <Icon size={23} aria-hidden="true" className="transition-transform group-hover:scale-110" />
                <span className="text-xs font-bold leading-4 sm:text-sm">{t(`nav.${key}`)}</span>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {data && (
        <section className="grid gap-4 xl:grid-cols-3">
          <Card className="!overflow-hidden !rounded-2xl !border-slate-100 !bg-white !p-0 shadow-[0_5px_18px_rgba(20,50,80,0.06)]">
            <div className="flex items-center justify-between gap-3 px-4 pt-4">
              <h2 className="flex items-center gap-2 font-extrabold text-slate-900"><MapPin size={18} className="text-sky-700" aria-hidden="true" />{t("dashboardPage.villageNetworkTitle")}</h2>
              <Link to="/village-map" className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 hover:underline">{t("dashboardPage.viewMap")} <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
            <a href={mapLink} target={hasCoordinates ? "_blank" : undefined} rel={hasCoordinates ? "noreferrer" : undefined} className="group relative mx-3 mt-3 block h-48 overflow-hidden rounded-xl bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600">
              <img src="/images/alluri-hills.svg" alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/70 via-transparent to-sky-900/5" aria-hidden="true" />
              <span className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-rose-600 shadow-xl"><MapPin size={22} fill="currentColor" aria-hidden="true" /></span>
              <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1.5 text-sm font-extrabold text-forest-900 shadow">{village?.name}</span>
              <span className="absolute bottom-3 right-3 rounded-full bg-emerald-700 px-2.5 py-1 text-[10px] font-bold text-white">{village?.mandal}</span>
            </a>
            <p className="px-4 py-3 text-xs text-slate-600">{village?.district} · {village?.mandal}</p>
          </Card>

          <Card className="!rounded-2xl !border-slate-100 !bg-white shadow-[0_5px_18px_rgba(20,50,80,0.06)]">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-extrabold text-slate-900"><Activity size={18} className="text-blue-700" aria-hidden="true" />{t("dashboardPage.recentActivityTitle")}</h2>
              <Link to="/announcements" className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 hover:underline">{t("dashboardPage.viewAll")} <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
            {data.recentActivity?.length ? (
              <ol className="mt-4 space-y-4">
                {data.recentActivity.map((item, index) => {
                  const ActivityIcon = item.type === "announcement" ? Megaphone : item.type === "event" ? CalendarDays : item.type === "scheme" ? Landmark : item.type === "health" ? HeartPulse : Building2;
                  return (
                    <li key={item.id} className="relative flex gap-3">
                      {index < data.recentActivity.length - 1 && <span className="absolute bottom-[-1rem] left-[15px] top-8 w-px bg-slate-200" aria-hidden="true" />}
                      <span className="relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sky-50 text-sky-700"><ActivityIcon size={15} aria-hidden="true" /></span>
                      <div className="min-w-0 flex-1">
                        <Link to={item.path} className="block truncate text-sm font-semibold text-slate-800 hover:text-emerald-800 hover:underline">{item.title}</Link>
                        <time dateTime={item.updatedAt} className="mt-1 block text-[11px] text-slate-500">{relativeTime(item.updatedAt, locale)}</time>
                      </div>
                      {item.isSampleData && <Badge variant="amber">{t("dashboardPage.sampleData")}</Badge>}
                    </li>
                  );
                })}
              </ol>
            ) : <p className="mt-5 text-sm text-slate-600">{t("dashboardPage.noRecentActivity")}</p>}
          </Card>

          <Card className="!rounded-2xl !border-slate-100 !bg-white shadow-[0_5px_18px_rgba(20,50,80,0.06)]">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-extrabold text-slate-900"><Megaphone size={18} className="text-orange-600" aria-hidden="true" />{t("dashboardPage.importantAnnouncements")}</h2>
              <Link to="/announcements" className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 hover:underline">{t("dashboardPage.viewAll")} <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
            {data.announcements?.length ? (
              <ul className="mt-4 space-y-3">
                {data.announcements.slice(0, 3).map((announcement) => (
                  <li key={announcement._id} className="rounded-xl border border-amber-100 bg-gradient-to-r from-amber-50 to-orange-50 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold leading-5 text-forest-950">{announcement.title}</h3>
                      {announcement.isPinned && <span className="shrink-0 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold text-white">{t("dashboardPage.importantBadge")}</span>}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-700">{announcement.body}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <time dateTime={announcement.publishedAt} className="text-[10px] text-slate-500">{formatDate(announcement.publishedAt, { dateStyle: "medium" })}</time>
                      {announcement.isSampleData && <Badge variant="amber">{t("dashboardPage.sampleData")}</Badge>}
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-5 text-sm text-slate-600">{t("dashboardPage.noAnnouncements")}</p>}
          </Card>
        </section>
      )}

      {data && (
        <section className="grid gap-4 lg:grid-cols-2">
          <Card className="!rounded-2xl !border-slate-100 !bg-white shadow-[0_5px_18px_rgba(20,50,80,0.06)]">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-extrabold text-slate-900"><CalendarDays size={18} className="text-violet-700" aria-hidden="true" />{t("dashboardPage.upcomingEvents")}</h2>
              <Link to="/events" className="text-xs font-bold text-emerald-800 hover:underline">{t("dashboardPage.viewAll")}</Link>
            </div>
            {data.upcomingEvents?.length ? <ul className="mt-3 divide-y divide-slate-100">{data.upcomingEvents.slice(0, 3).map((event) => <li key={event._id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"><div><p className="text-sm font-semibold text-slate-800">{event.title}</p><p className="mt-1 text-xs text-slate-500">{event.venue}</p></div><time dateTime={event.startsAt} className="shrink-0 text-right text-xs font-semibold text-slate-600">{formatDate(event.startsAt, { dateStyle: "medium" })}</time></li>)}</ul> : <p className="mt-3 text-sm text-slate-600">{t("dashboardPage.noEvents")}</p>}
          </Card>
          <Card className="!rounded-2xl !border-slate-100 !bg-white shadow-[0_5px_18px_rgba(20,50,80,0.06)]">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-extrabold text-slate-900"><CloudSun size={18} className="text-sky-700" aria-hidden="true" />{t("dashboardPage.weather")}</h2>
              {data.weather?.observedAt && <time dateTime={data.weather.observedAt} className="text-[10px] text-slate-500">{formatDate(data.weather.observedAt, { dateStyle: "medium", timeStyle: "short" })}</time>}
            </div>
            {data.weather ? (
              <div className="mt-3 flex items-center gap-4">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-sky-50 text-sky-700"><WeatherIcon code={data.weather.weatherCode} /></span>
                <div><p className="text-2xl font-extrabold text-slate-900">{data.weather.temperatureCelsius} °C</p><p className="text-sm text-slate-600">{t(`dashboardPage.${weatherDescriptionKey(data.weather.weatherCode)}`)}</p></div>
                <div className="ml-auto text-right text-xs leading-5 text-slate-600">{t("dashboardPage.humidity")}: {data.weather.relativeHumidity ?? "—"}%<br />{t("dashboardPage.wind")}: {data.weather.windSpeedKmh ?? "—"} km/h</div>
              </div>
            ) : <p className="mt-3 text-sm text-slate-600">{data.weatherUnavailableReason?.includes("coordinates") ? t("dashboardPage.weatherLocationMissing") : t("dashboardPage.weatherUnavailable")}</p>}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-8 items-center gap-1 text-xs font-semibold text-forest-700 underline-offset-4 hover:underline">{t("dashboardPage.weatherSource")}<ArrowUpRight size={13} aria-hidden="true" /></a>
          </Card>
        </section>
      )}
    </div>
  );
}

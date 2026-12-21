import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bell,
  BellRing,
  CheckCheck,
  CloudOff,
  Phone,
  RefreshCw,
  ShieldAlert,
  Siren,
  Square,
  Volume2,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import EmptyState from "../components/ui/EmptyState";
import { useToast } from "../components/ui/ToastProvider";
import ScrollableTabs from "../components/ui/ScrollableTabs";
import Skeleton from "../components/ui/Skeleton";
import NotificationItem from "../components/notifications/NotificationItem";
import NotificationSettingsCard from "../components/notifications/NotificationSettingsCard";
import { CATEGORY_STYLES } from "../components/notifications/notificationCategories";
import { useSocket } from "../context/SocketContext";
import { KNOWLEDGE_VERSION } from "../data/knowledgeVersion";
import { useSpeech } from "../hooks/useSpeech";
import { notificationService } from "../services/notificationService";
import { getApiErrorMessage } from "../utils/apiError";
import { relativeTime } from "../utils/relativeTime";
import { cacheAppFiles, readPack } from "../utils/libraryStore";
import {
  NOTIFICATION_CATEGORIES,
  announceNewEmergencies,
  deviceAlertPermission,
  emergencyToastText,
  getAlertSettings,
  isEmergency,
  notificationCategory,
  notificationDestinations,
  notificationSpeechText,
  onAlertSettingsChange,
  requestDeviceAlerts,
  saveAlertSettings,
  showDeviceAlert,
} from "../utils/notificationAlerts";
import { addLocal, listLocal, markLocalRead, readPending, rememberNotification } from "../utils/notificationStore";

const DAY = 86400000;

// Saves the app shell and this page's files once per visit, so the page opens without internet.
let appFilesSaved = false;
function saveAppFilesOnce() {
  if (appFilesSaved) return;
  appFilesSaved = true;
  cacheAppFiles([]).catch(() => { appFilesSaved = false; });
}

function dayGroup(value) {
  const date = new Date(value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (date >= today) return "today";
  if (date >= new Date(today.getTime() - DAY)) return "yesterday";
  return "earlier";
}

// "Library update available": added once per content version, so it keeps its time and read state.
async function addLibraryUpdateAlert() {
  const pack = await readPack().catch(() => null);
  if (!pack || pack.version === KNOWLEDGE_VERSION) return;
  await addLocal({
    id: `library-update-${KNOWLEDGE_VERSION}`,
    category: "library",
    titleKey: "notificationsPage.local.libraryUpdateTitle",
    bodyKey: "notificationsPage.local.libraryUpdateBody",
    link: "/offline-library",
  });
}

export default function NotificationsPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { socket } = useSocket();
  const { notify } = useToast();
  const locale = i18n.resolvedLanguage || "te";
  const speech = useSpeech(locale);

  const [serverItems, setServerItems] = useState([]);
  const [localItems, setLocalItems] = useState([]);
  const [syncedAt, setSyncedAt] = useState(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [filter, setFilter] = useState("all");
  const [online, setOnline] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine));
  const [settings, setSettings] = useState(getAlertSettings);
  const [permission, setPermission] = useState(deviceAlertPermission);

  const refreshPending = useCallback(async () => {
    const pending = await readPending();
    setPendingCount(pending ? (pending.readAll ? 1 : pending.readIds.length) : 0);
  }, []);

  const loadLocal = useCallback(async () => {
    await addLibraryUpdateAlert();
    setLocalItems(await listLocal());
  }, []);

  const showSaved = useCallback(async (reason) => {
    const saved = await notificationService.readSaved();
    if (saved) {
      setServerItems(saved.notifications);
      setSyncedAt(saved.syncedAt);
    }
    setNotice({
      type: saved ? "offline" : "warning",
      text: saved ? reason : t("notificationsPage.noSaved"),
    });
  }, [t]);

  // Sends offline "mark as read" actions, then fetches the latest list. Falls back to the
  // copy saved on this device when the server cannot be reached.
  const sync = useCallback(async ({ quiet = false } = {}) => {
    if (!quiet) setRefreshing(true);
    try {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        await showSaved(t("notificationsPage.offlineNotice"));
        return;
      }
      try {
        await notificationService.flushPending();
      } catch {
        // Still waiting; it is tried again on the next sync.
      }
      const result = await notificationService.list();
      setServerItems(result.notifications);
      setSyncedAt(result.syncedAt);
      setNotice(null);
      saveAppFilesOnce();
      // Emergency alerts that came in while offline (the top bar may announce them first).
      const missed = announceNewEmergencies(result.notifications, i18n.resolvedLanguage || "te");
      if (missed.length) notify(emergencyToastText(missed, t), { type: "error" });
    } catch (error) {
      if (!error?.response) {
        await showSaved(t("notificationsPage.savedFallback"));
      } else {
        const saved = await notificationService.readSaved();
        if (saved) {
          setServerItems(saved.notifications);
          setSyncedAt(saved.syncedAt);
        }
        setNotice({ type: "error", text: getApiErrorMessage(error, t("notificationActions.loadError")) });
      }
    } finally {
      await refreshPending();
      setLoading(false);
      setRefreshing(false);
    }
  }, [i18n, notify, refreshPending, showSaved, t]);

  useEffect(() => {
    void loadLocal();
    void sync({ quiet: true });
  }, [loadLocal, sync]);

  // Coming back online sends waiting changes and fetches alerts missed while offline.
  useEffect(() => {
    const goOnline = () => {
      setOnline(true);
      void sync({ quiet: true });
    };
    const goOffline = () => {
      setOnline(false);
      setNotice({ type: "offline", text: t("notificationsPage.offlineNotice") });
    };
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, [sync, t]);

  useEffect(() => onAlertSettingsChange(setSettings), []);

  // Live alerts while the page is open (the top bar announces them; this keeps the list current).
  useEffect(() => {
    if (!socket) return undefined;
    const handleNew = (notification) => {
      if (!notification?.id) return;
      setServerItems((current) => (
        current.some((item) => item.id === notification.id) ? current : [notification, ...current]
      ));
      void rememberNotification(notification);
    };
    const handleUpdated = (notification) => {
      if (!notification?.id) return;
      setServerItems((current) => current.map((item) => (
        item.id === notification.id ? { ...item, ...notification } : item
      )));
    };
    const handleReadAll = ({ readAt }) => {
      setServerItems((current) => current.map((item) => ({ ...item, readAt: item.readAt || readAt })));
    };
    socket.on("notification:new", handleNew);
    socket.on("notification:updated", handleUpdated);
    socket.on("notification:readAll", handleReadAll);
    return () => {
      socket.off("notification:new", handleNew);
      socket.off("notification:updated", handleUpdated);
      socket.off("notification:readAll", handleReadAll);
    };
  }, [socket]);

  const items = useMemo(() => {
    const local = localItems.map((item) => ({
      ...item,
      local: true,
      title: t(item.titleKey, item.params),
      body: t(item.bodyKey, item.params),
    }));
    return [...serverItems, ...local]
      .map((item) => ({ ...item, category: notificationCategory(item) }))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [localItems, serverItems, t]);

  const unreadItems = items.filter((item) => !item.readAt);
  const unreadEmergencies = unreadItems.filter(isEmergency);
  const counts = useMemo(() => {
    const result = { all: items.length, unread: 0 };
    NOTIFICATION_CATEGORIES.forEach((key) => { result[key] = 0; });
    items.forEach((item) => {
      result[item.category] += 1;
      if (!item.readAt) result.unread += 1;
    });
    return result;
  }, [items]);

  const visible = items.filter((item) => (
    filter === "all" ? true : filter === "unread" ? !item.readAt : item.category === filter
  ));
  const groups = ["today", "yesterday", "earlier"]
    .map((key) => ({ key, items: visible.filter((item) => dayGroup(item.createdAt) === key) }))
    .filter((group) => group.items.length);

  const markRead = async (item) => {
    if (item.readAt) return true;
    if (item.local) {
      await markLocalRead([item.id]);
      setLocalItems(await listLocal());
      return true;
    }
    try {
      const updated = await notificationService.markRead(item.id);
      setServerItems((current) => current.map((entry) => (
        entry.id === item.id ? { ...entry, ...updated } : entry
      )));
      await refreshPending();
      return true;
    } catch (error) {
      setNotice({ type: "error", text: getApiErrorMessage(error, t("notificationActions.updateError")) });
      return false;
    }
  };

  const markAllRead = async () => {
    setSaving(true);
    try {
      const localUnread = localItems.filter((item) => !item.readAt).map((item) => item.id);
      if (localUnread.length) {
        await markLocalRead(localUnread);
        setLocalItems(await listLocal());
      }
      if (serverItems.some((item) => !item.readAt)) {
        await notificationService.markAllRead();
        const readAt = new Date().toISOString();
        setServerItems((current) => current.map((item) => ({ ...item, readAt: item.readAt || readAt })));
      }
      await refreshPending();
    } catch (error) {
      setNotice({ type: "error", text: getApiErrorMessage(error, t("notificationActions.updateError")) });
    } finally {
      setSaving(false);
    }
  };

  const open = async (item) => {
    const destination = item.link || notificationDestinations[item.relatedModel];
    if (!(await markRead(item))) return;
    if (destination) navigate(destination);
  };

  const listen = (item) => {
    speech.toggleSpeak(notificationSpeechText(item), item.id);
    void markRead(item);
  };

  const listenUnread = () => {
    if (speech.speakingId === "unread") {
      speech.stop();
      return;
    }
    speech.speak(unreadItems.map(notificationSpeechText).join(". "), "unread");
  };

  const changeSettings = (next) => {
    saveAlertSettings(next);
    setSettings(next);
  };

  const enableDevice = async () => {
    const result = await requestDeviceAlerts();
    setPermission(result);
    if (result === "granted") changeSettings({ ...settings, device: true });
  };

  const sendTest = async () => {
    const test = {
      id: "tribalnova-test-alert",
      category: "general",
      title: t("notificationsPage.settings.testTitle"),
      body: t("notificationsPage.settings.testBody"),
    };
    const shown = await showDeviceAlert(test, { force: true });
    speech.speak(notificationSpeechText(test), "test");
    setNotice({
      type: "success",
      text: shown ? t("notificationsPage.settings.testSent") : t("notificationsPage.settings.testNoDevice"),
    });
  };

  const canSpeak = speech.outputSupported;
  const voiceMissing = speech.outputSupported && speech.voicesLoaded && !speech.hasLanguageVoice;
  const syncedLabel = syncedAt
    ? t("notificationsPage.lastSynced", { time: relativeTime(syncedAt, locale) })
    : t("notificationsPage.neverSynced");

  const tabs = [
    { key: "all", icon: Bell, label: `${t("notificationsPage.filters.all")} (${counts.all})` },
    { key: "unread", icon: BellRing, label: `${t("notificationsPage.filters.unread")} (${counts.unread})` },
    ...NOTIFICATION_CATEGORIES.map((key) => ({
      key,
      icon: CATEGORY_STYLES[key].icon,
      label: `${t(`notificationsPage.categories.${key}.label`)} (${counts[key]})`,
    })),
  ].map((tab) => ({
    ...tab,
    idle: "border border-slate-200 bg-white text-slate-700 hover:bg-forest-50",
    active: tab.key === "emergency"
      ? "border border-alert-emergency bg-alert-emergency text-white"
      : "border border-alert-primary bg-alert-primary text-white",
  }));

  const noticeStyles = {
    error: "border-red-200 bg-red-50 text-red-800",
    warning: "border-amber-200 bg-amber-50 text-amber-900",
    offline: "border-amber-200 bg-amber-50 text-amber-900",
    success: "border-forest-200 bg-forest-50 text-forest-800",
  };

  return (
    <section className="w-full space-y-5" aria-labelledby="notifications-title">
      <header className="rounded-3xl border border-forest-100 bg-alert-bg p-5 shadow-card sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-wide text-alert-primary">
              <BellRing size={14} aria-hidden="true" />
              {t("notificationsPage.center")}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <h1 id="notifications-title" className="text-2xl font-bold text-forest-900 sm:text-3xl">
                {t("notificationsPage.title")}
              </h1>
              <span
                className={`rounded-full px-3 py-1 text-sm font-bold ${
                  counts.unread ? "bg-alert-primary text-white" : "bg-white text-alert-primary"
                }`}
              >
                {counts.unread ? t("notificationsPage.unreadCount", { count: counts.unread }) : t("notificationsPage.allRead")}
              </span>
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{t("notificationsPage.description")}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void markAllRead()}
              disabled={!counts.unread || saving}
              aria-busy={saving || undefined}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-alert-primary px-4 text-sm font-semibold text-white shadow-soft hover:bg-forest-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCheck size={16} aria-hidden="true" />
              {t("notificationActions.markAllRead")}
            </button>
            {canSpeak && (
              <button
                type="button"
                onClick={listenUnread}
                disabled={!counts.unread && speech.speakingId !== "unread"}
                aria-pressed={speech.speakingId === "unread"}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-forest-200 bg-white px-4 text-sm font-semibold text-forest-800 hover:bg-forest-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {speech.speakingId === "unread" ? <Square size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
                {speech.speakingId === "unread" ? t("notificationsPage.stop") : t("notificationsPage.listenUnread")}
              </button>
            )}
            <button
              type="button"
              onClick={() => void sync()}
              disabled={refreshing}
              aria-busy={refreshing || undefined}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-forest-200 bg-white px-4 text-sm font-semibold text-forest-800 hover:bg-forest-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} aria-hidden="true" />
              {refreshing ? t("notificationsPage.refreshing") : t("notificationsPage.refresh")}
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 ${
              online ? "bg-white text-alert-primary" : "bg-amber-100 text-amber-900"
            }`}
          >
            {online ? <Wifi size={14} aria-hidden="true" /> : <WifiOff size={14} aria-hidden="true" />}
            {t(online ? "connectivity.online" : "connectivity.offline")}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-slate-600">
            <CloudOff size={14} aria-hidden="true" />
            {t("notificationsPage.savedOnDevice")} · {syncedLabel}
          </span>
          {pendingCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-amber-900">
              {t("notificationsPage.pendingSync", { count: pendingCount })}
            </span>
          )}
        </div>
      </header>

      {unreadEmergencies.length > 0 && (
        <section
          className="alert-emergency-surface rounded-3xl border-2 border-alert-emergency bg-red-50 p-5"
          role="alert"
          aria-labelledby="emergency-banner-title"
        >
          <div className="flex flex-wrap items-start gap-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-alert-emergency text-white">
              <Siren size={24} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="emergency-banner-title" className="text-lg font-bold text-red-900">
                {t("notificationsPage.emergency.title", { count: unreadEmergencies.length })}
              </h2>
              {unreadEmergencies[0].title !== t("notificationsPage.emergency.title", { count: 1 }) && (
                <p className="mt-1 font-semibold text-red-900">{unreadEmergencies[0].title}</p>
              )}
              <p className="mt-1 whitespace-pre-line font-semibold leading-6 text-red-800">{unreadEmergencies[0].body}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href="tel:112"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-alert-emergency px-4 text-sm font-semibold text-white hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:ring-offset-2"
                >
                  <Phone size={16} aria-hidden="true" />
                  {t("notificationsPage.emergency.call")}
                </a>
                <Link
                  to="/emergency"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-red-300 bg-white px-4 text-sm font-semibold text-red-800 hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700"
                >
                  <ShieldAlert size={16} aria-hidden="true" />
                  {t("notificationsPage.emergency.contacts")}
                </Link>
                {canSpeak && (
                  <button
                    type="button"
                    onClick={() => listen(unreadEmergencies[0])}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-red-300 bg-white px-4 text-sm font-semibold text-red-800 hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700"
                  >
                    <Volume2 size={16} aria-hidden="true" />
                    {t("notificationsPage.listen")}
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {notice && (
        <p className={`rounded-2xl border p-3 text-sm ${noticeStyles[notice.type]}`} role={notice.type === "error" ? "alert" : "status"}>
          {notice.text}
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-4">
          <div className="flex items-end justify-between gap-2">
            <h2 className="text-lg font-bold text-forest-900">{t("notificationsPage.recent")}</h2>
          </div>
          <ScrollableTabs
            tabs={tabs}
            value={filter}
            onChange={setFilter}
            label={t("notificationsPage.filterLabel")}
            scrollLeftLabel={t("notificationsPage.scrollLeft")}
            scrollRightLabel={t("notificationsPage.scrollRight")}
          />

          {loading ? (
            <div className="space-y-3" aria-label={t("notificationActions.loading")}>
              <Skeleton className="h-28 rounded-2xl" />
              <Skeleton className="h-28 rounded-2xl" />
              <Skeleton className="h-28 rounded-2xl" />
            </div>
          ) : groups.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white shadow-card">
              <EmptyState
                icon={filter === "all" ? Bell : (CATEGORY_STYLES[filter]?.icon || CheckCheck)}
                title={filter === "all" ? t("noNotifications") : t("notificationsPage.emptyFilterTitle")}
                description={filter === "all"
                  ? t("notificationsPage.emptyDescription")
                  : filter === "unread"
                    ? t("notificationsPage.emptyUnread")
                    : t("notificationsPage.emptyFilter")}
                action={filter !== "all" && counts.all > 0 ? (
                  <button
                    type="button"
                    onClick={() => setFilter("all")}
                    className="min-h-10 rounded-xl border border-forest-200 bg-white px-4 text-sm font-semibold text-forest-800 hover:bg-forest-50"
                  >
                    {t("notificationsPage.showAll")}
                  </button>
                ) : null}
              />
            </div>
          ) : (
            groups.map((group) => (
              <section key={group.key} aria-labelledby={`group-${group.key}`} className="space-y-3">
                <h3 id={`group-${group.key}`} className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  {t(`notificationsPage.groups.${group.key}`)}
                </h3>
                {group.items.map((item) => {
                  const destination = item.link || notificationDestinations[item.relatedModel];
                  return (
                    <NotificationItem
                      key={item.id}
                      notification={item}
                      category={item.category}
                      locale={locale}
                      canSpeak={canSpeak}
                      speaking={speech.speakingId === item.id}
                      onListen={() => listen(item)}
                      onMarkRead={() => void markRead(item)}
                      onOpen={destination ? () => void open(item) : null}
                    />
                  );
                })}
              </section>
            ))
          )}
        </div>

        <aside className="space-y-5">
          <NotificationSettingsCard
            settings={settings}
            onChange={changeSettings}
            permission={permission}
            onEnableDevice={() => void enableDevice()}
            onTest={() => void sendTest()}
            voiceMissing={voiceMissing}
          />

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card" aria-labelledby="alert-types-title">
            <h2 id="alert-types-title" className="text-lg font-bold text-forest-900">{t("notificationsPage.typesTitle")}</h2>
            <ul className="mt-3 space-y-1">
              {NOTIFICATION_CATEGORIES.map((key) => {
                const { icon: Icon, tile } = CATEGORY_STYLES[key];
                return (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() => setFilter(key)}
                      aria-pressed={filter === key}
                      className={`flex w-full items-start gap-3 rounded-xl p-2 text-left hover:bg-forest-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 ${
                        filter === key ? "bg-forest-50" : ""
                      }`}
                    >
                      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${tile}`}>
                        <Icon size={16} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-forest-900">{t(`notificationsPage.categories.${key}.label`)}</span>
                          <span className="text-xs font-semibold text-slate-500">{counts[key]}</span>
                        </span>
                        <span className="block text-xs leading-5 text-slate-600">{t(`notificationsPage.categories.${key}.description`)}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="rounded-3xl border border-forest-100 bg-alert-bg p-5" aria-labelledby="offline-alerts-title">
            <h2 id="offline-alerts-title" className="flex items-center gap-2 text-lg font-bold text-forest-900">
              <CloudOff size={18} aria-hidden="true" />
              {t("notificationsPage.offline.title")}
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
              <li>{t("notificationsPage.offline.point1")}</li>
              <li>{t("notificationsPage.offline.point2")}</li>
              <li>{t("notificationsPage.offline.point3")}</li>
            </ul>
          </section>
        </aside>
      </div>
    </section>
  );
}

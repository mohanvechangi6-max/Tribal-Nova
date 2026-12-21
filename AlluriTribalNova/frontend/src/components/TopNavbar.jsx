import { Bell, ChevronDown, CircleUserRound, House, Menu, Search, Wifi, WifiOff } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { notificationService } from "../services/notificationService";
import { uploadedImageUrl } from "../services/mediaService";
import { useToast } from "./ui/ToastProvider";
import { navigationByPath, navigationItems } from "../utils/navigation";
import { ROLES } from "../utils/roles";
import { getApiErrorMessage } from "../utils/apiError";
import {
  announceAlert,
  announceNewEmergencies,
  emergencyToastText,
  isEmergency,
  notificationDestinations,
} from "../utils/notificationAlerts";
import { rememberNotification } from "../utils/notificationStore";
import LanguageSwitcher from "./LanguageSwitcher";

export default function TopNavbar({ onToggleSidebar }) {
  const { t, i18n } = useTranslation();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { socket } = useSocket();
  const { notify } = useToast();
  const [openPanel, setOpenPanel] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsError, setNotificationsError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isOnline, setIsOnline] = useState(() => (
    typeof navigator === "undefined" ? true : navigator.onLine
  ));
  const panelRef = useRef(null);
  const notificationIds = useRef(new Set());
  const unreadNotificationIds = useRef(new Set());
  const processedReadIds = useRef(new Set());
  const currentItem = navigationByPath(pathname);
  const canAdmin = user?.roles?.some((role) =>
    [ROLES.VILLAGE_SECRETARY, ROLES.VILLAGE_ADMIN, ROLES.DISTRICT_ADMIN].includes(role),
  );
  const pageTitleKey = pathname === "/profile"
    ? "profile"
    : pathname === "/settings"
      ? "settings"
      : `nav.${currentItem.key}`;

  const loadNotifications = useCallback(async () => {
    setNotificationsLoading(true);
    setNotificationsError("");
    try {
      const result = await notificationService.list();
      notificationIds.current = new Set(result.notifications.map((item) => item.id));
      unreadNotificationIds.current = new Set(
        result.notifications.filter((item) => !item.readAt).map((item) => item.id),
      );
      setNotifications(result.notifications);
      setUnreadCount(result.unreadCount);
      // Emergency alerts that arrived while this device was offline are announced now.
      const missed = announceNewEmergencies(result.notifications, i18n.resolvedLanguage || "te");
      if (missed.length) notify(emergencyToastText(missed, t), { type: "error" });
    } catch (error) {
      if (!error?.response) {
        // No network: show what is saved on this device instead of an error.
        const saved = await notificationService.readSaved();
        if (saved) {
          notificationIds.current = new Set(saved.notifications.map((item) => item.id));
          unreadNotificationIds.current = new Set(
            saved.notifications.filter((item) => !item.readAt).map((item) => item.id),
          );
          setNotifications(saved.notifications);
          setUnreadCount(saved.unreadCount);
          return;
        }
      }
      const message = getApiErrorMessage(error, t("notificationActions.loadError"));
      setNotificationsError(message);
      notify(message, { type: "error" });
    } finally {
      setNotificationsLoading(false);
    }
  }, [i18n, notify, t]);

  useEffect(() => {
    if (!user?.id) {
      setNotifications([]);
      setUnreadCount(0);
      notificationIds.current.clear();
      unreadNotificationIds.current.clear();
      processedReadIds.current.clear();
      return;
    }
    void loadNotifications();
  }, [loadNotifications, user?.id]);

  useEffect(() => {
    if (!socket) return undefined;

    const handleNewNotification = (notification) => {
      if (!notification?.id || notificationIds.current.has(notification.id)) return;
      notificationIds.current.add(notification.id);
      if (!notification.readAt) {
        unreadNotificationIds.current.add(notification.id);
        setUnreadCount((count) => count + 1);
      }
      setNotifications((current) => [notification, ...current].slice(0, 50));
      void rememberNotification(notification);
      if (isEmergency(notification)) {
        notify(`${notification.title}: ${notification.body}`, { type: "error" });
      } else if (notification.type !== "announcement") {
        notify(notification.body, { type: "info" });
      }
      announceAlert(notification, i18n.resolvedLanguage || "te");
    };
    const handleNotificationUpdated = (notification) => {
      if (!notification?.id) return;
      if (
        notification.readAt &&
        unreadNotificationIds.current.delete(notification.id) &&
        !processedReadIds.current.has(notification.id)
      ) {
        processedReadIds.current.add(notification.id);
        setUnreadCount((count) => Math.max(0, count - 1));
      }
      setNotifications((current) => current.map((item) =>
        item.id === notification.id ? { ...item, ...notification } : item,
      ));
    };
    const handleReadAll = ({ readAt }) => {
      setUnreadCount(0);
      unreadNotificationIds.current.clear();
      setNotifications((current) => current.map((item) => ({ ...item, readAt })));
    };
    const handleAnnouncement = (announcement) => {
      if (
        announcement.createdBy !== user?.id &&
        announcement.category !== "emergency" &&
        user?.settings?.notificationPreferences?.inApp !== false
      ) {
        notify(t("notificationActions.announcementLive", { title: announcement.title }), { type: "info" });
      }
    };
    const handleForumPost = (post) => {
      if (
        post.authorId !== user?.id &&
        user?.settings?.notificationPreferences?.inApp !== false
      ) {
        notify(t("notificationActions.forumPostLive", { title: post.title }), { type: "info" });
      }
    };
    const handleForumComment = ({ postAuthorId, comment, postTitle }) => {
      if (
        postAuthorId !== user?.id &&
        comment.authorId !== user?.id &&
        user?.settings?.notificationPreferences?.inApp !== false
      ) {
        notify(t("notificationActions.forumCommentLive", { title: postTitle }), { type: "info" });
      }
    };

    socket.on("notification:new", handleNewNotification);
    socket.on("notification:updated", handleNotificationUpdated);
    socket.on("notification:readAll", handleReadAll);
    socket.on("announcement:new", handleAnnouncement);
    socket.on("forum:postCreated", handleForumPost);
    socket.on("forum:commentCreated", handleForumComment);
    socket.on("connect", loadNotifications);
    return () => {
      socket.off("notification:new", handleNewNotification);
      socket.off("notification:updated", handleNotificationUpdated);
      socket.off("notification:readAll", handleReadAll);
      socket.off("announcement:new", handleAnnouncement);
      socket.off("forum:postCreated", handleForumPost);
      socket.off("forum:commentCreated", handleForumComment);
      socket.off("connect", loadNotifications);
    };
  }, [i18n, loadNotifications, notify, socket, t, user?.id]);

  useEffect(() => {
    if (!openPanel) return undefined;

    const handlePointerDown = (event) => {
      if (!panelRef.current?.contains(event.target)) setOpenPanel(null);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpenPanel(null);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openPanel]);

  const togglePanel = (panel) => {
    const isClosing = openPanel === panel;
    setOpenPanel(isClosing ? null : panel);
    if (panel === "notifications" && !isClosing) void loadNotifications();
  };

  const openNotification = async (notification) => {
    if (!notification.readAt) {
      try {
        const updated = await notificationService.markRead(notification.id);
        setNotifications((current) => current.map((item) =>
          item.id === updated.id ? updated : item,
        ));
        if (
          unreadNotificationIds.current.delete(updated.id) &&
          !processedReadIds.current.has(updated.id)
        ) {
          processedReadIds.current.add(updated.id);
          setUnreadCount((count) => Math.max(0, count - 1));
        }
      } catch (error) {
        notify(getApiErrorMessage(error, t("notificationActions.updateError")), { type: "error" });
        return;
      }
    }

    const destination = notificationDestinations[notification.relatedModel];
    setOpenPanel(null);
    if (destination) navigate(destination);
  };

  const markAllRead = async () => {
    try {
      await notificationService.markAllRead();
      const readAt = new Date().toISOString();
      unreadNotificationIds.current.clear();
      setUnreadCount(0);
      setNotifications((current) => current.map((item) => ({ ...item, readAt })));
    } catch (error) {
      notify(getApiErrorMessage(error, t("notificationActions.updateError")), { type: "error" });
    }
  };

  const submitSearch = (event) => {
    event.preventDefault();
    const query = searchQuery.trim().toLocaleLowerCase();
    if (!query) return;
    const items = canAdmin
      ? [...navigationItems, { key: "admin", path: "/admin" }]
      : navigationItems;
    const match = items.find((item) => (
      t(`nav.${item.key}`).toLocaleLowerCase().includes(query) ||
      item.path.toLocaleLowerCase().includes(query)
    ));
    if (!match) {
      notify(t("globalSearch.noResults"), { type: "info" });
      return;
    }
    setSearchQuery("");
    navigate(match.path);
  };

  const handleSignOut = async () => {
    try {
      await logout();
      notify(t("auth.signOutSuccess"), { type: "success" });
    } catch (error) {
      notify(getApiErrorMessage(error, t("auth.unexpectedError")), { type: "error" });
    } finally {
      setOpenPanel(null);
      navigate("/login", { replace: true });
    }
  };

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-[4.25rem] items-center justify-between border-b border-sky-100 bg-white/85 px-3 backdrop-blur-xl sm:px-5 lg:px-7">
      <div className="flex min-w-0 items-center gap-1.5 md:gap-2">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="hidden h-11 w-11 shrink-0 place-items-center rounded-xl text-slate-700 hover:bg-sky-50 md:grid"
          aria-label={t("toggleSidebar")}
        >
          <Menu size={21} aria-hidden="true" />
        </button>
        <Link
          to="/"
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-gradient-to-br from-emerald-700 to-teal-700 px-3 text-sm font-semibold text-white shadow-soft transition hover:from-emerald-800 hover:to-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-2"
          aria-label={t("home")}
          title={t("home")}
        >
          <House size={19} aria-hidden="true" />
          <span className="hidden lg:inline">{t("home")}</span>
        </Link>
        <div className="hidden min-w-0 sm:block md:hidden">
          <p className="truncate text-xs font-medium text-slate-600">{t("appName")}</p>
          <p className="truncate text-sm font-bold text-forest-900">{t(pageTitleKey)}</p>
        </div>
      </div>

      <form onSubmit={submitSearch} className="mx-2 flex min-w-0 max-w-3xl flex-1 items-center gap-2 rounded-full border border-sky-100 bg-sky-50/70 px-3 sm:mx-4 sm:px-4">
        <Search size={17} className="shrink-0 text-slate-500" aria-hidden="true" />
        <input
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder={t("globalSearch.placeholder")}
          aria-label={t("globalSearch.label")}
          className="min-h-10 w-full bg-transparent text-sm outline-none placeholder:text-slate-500 focus-visible:ring-2 focus-visible:ring-forest-600"
        />
      </form>

      <div className="flex shrink-0 items-center gap-1 sm:gap-3" ref={panelRef}>
        <LanguageSwitcher />
        <span
          className={`inline-flex h-10 items-center gap-1.5 rounded-full px-2 text-xs font-semibold sm:px-3 ${
            isOnline ? "bg-forest-50 text-forest-800" : "bg-amber-50 text-amber-800"
          }`}
          aria-label={t(isOnline ? "connectivity.online" : "connectivity.offline")}
          title={t(isOnline ? "connectivity.online" : "connectivity.offline")}
        >
          {isOnline ? <Wifi size={16} aria-hidden="true" /> : <WifiOff size={16} aria-hidden="true" />}
          <span className="hidden md:inline">{t(isOnline ? "connectivity.online" : "connectivity.offline")}</span>
        </span>
        <div className="relative">
          <button
            type="button"
            onClick={() => togglePanel("notifications")}
            className={`relative grid h-11 w-11 place-items-center rounded-xl hover:bg-forest-100 ${
              openPanel === "notifications" ? "bg-forest-100 text-forest-900" : "text-slate-700"
            }`}
            aria-label={unreadCount ? `${t("notifications")} (${unreadCount})` : t("notifications")}
            aria-expanded={openPanel === "notifications"}
            aria-controls="notifications-panel"
          >
            <Bell size={20} aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>
          {openPanel === "notifications" && (
            <section
              id="notifications-panel"
              className="absolute right-0 top-14 w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl"
              aria-label={t("notifications")}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-bold text-forest-900">{t("notifications")}</h2>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => void markAllRead()}
                    className="min-h-9 rounded-lg px-2 text-xs font-semibold text-forest-800 hover:bg-forest-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
                  >
                    {t("notificationActions.markAllRead")}
                  </button>
                )}
              </div>
              <div className="mt-3 max-h-80 space-y-2 overflow-y-auto" aria-live="polite">
                {notificationsLoading ? (
                  <p className="rounded-xl bg-forest-50 px-3 py-4 text-sm text-slate-700" role="status">
                    {t("notificationActions.loading")}
                  </p>
                ) : notificationsError ? (
                  <p className="rounded-xl bg-red-50 px-3 py-4 text-sm text-red-800" role="alert">
                    {notificationsError}
                  </p>
                ) : notifications.length === 0 ? (
                  <p className="rounded-xl bg-forest-50 px-3 py-4 text-sm text-slate-700">
                    {t("noNotifications")}
                  </p>
                ) : notifications.slice(0, 20).map((notification) => (
                  <button
                    key={notification.id}
                    type="button"
                    onClick={() => void openNotification(notification)}
                    className={`block min-h-16 w-full rounded-xl border p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 ${
                      notification.readAt
                        ? "border-slate-100 bg-white"
                        : isEmergency(notification)
                          ? "border-red-200 bg-red-50"
                          : "border-forest-200 bg-forest-50"
                    }`}
                  >
                    <span className="flex items-start gap-2">
                      {!notification.readAt && (
                        <span
                          className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${isEmergency(notification) ? "bg-red-600" : "bg-forest-700"}`}
                          aria-hidden="true"
                        />
                      )}
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-forest-900">{notification.title}</span>
                        <span className="mt-1 block text-xs leading-5 text-slate-700">{notification.body}</span>
                        <time className="mt-1 block text-[11px] text-slate-500">
                          {new Intl.DateTimeFormat(i18n.resolvedLanguage || "te", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          }).format(new Date(notification.createdAt))}
                        </time>
                      </span>
                    </span>
                  </button>
                ))}
              </div>
              <Link
                to="/notifications"
                onClick={() => setOpenPanel(null)}
                className="mt-3 flex min-h-10 items-center justify-center rounded-xl bg-forest-50 text-sm font-semibold text-forest-800 hover:bg-forest-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
              >
                {t("notificationActions.viewAll")}
              </Link>
            </section>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => togglePanel("profile")}
            className={`flex h-11 items-center gap-2 rounded-xl px-2 text-slate-700 hover:bg-forest-100 sm:px-3 ${
              openPanel === "profile" ? "bg-forest-100 text-forest-900" : ""
            }`}
            aria-label={t("profileMenu")}
            aria-expanded={openPanel === "profile"}
            aria-controls="profile-panel"
          >
            {user?.avatarUrl ? (
              <img
                src={uploadedImageUrl(user.avatarUrl)}
                alt=""
                className="h-9 w-9 rounded-full object-cover"
              />
            ) : (
              <CircleUserRound size={22} aria-hidden="true" />
            )}
            <span className="hidden max-w-32 truncate text-sm font-semibold sm:inline">
              {user?.name || t("guest")}
            </span>
            <ChevronDown size={16} className="hidden sm:block" aria-hidden="true" />
          </button>
          {openPanel === "profile" && (
            <section
              id="profile-panel"
              className="absolute right-0 top-14 w-[min(18rem,calc(100vw-1.5rem))] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl"
              aria-label={t("profileMenu")}
            >
              <div className="flex items-center gap-3">
                {user?.avatarUrl ? (
                  <img
                    src={uploadedImageUrl(user.avatarUrl)}
                    alt=""
                    className="h-12 w-12 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <CircleUserRound size={28} className="text-forest-700" aria-hidden="true" />
                )}
                <div>
                  <p className="font-bold text-forest-900">{user?.name || t("guest")}</p>
                  <p className="max-w-56 truncate text-sm text-slate-600">
                    {user?.email || t("accountPlaceholder")}
                  </p>
                </div>
              </div>
              {user ? (
                <div className="mt-4 grid gap-1 border-t border-slate-100 pt-3">
                  <Link
                    to="/profile"
                    onClick={() => setOpenPanel(null)}
                    className="min-h-11 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-forest-50"
                  >
                    {t("profile")}
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setOpenPanel(null)}
                    className="min-h-11 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-forest-50"
                  >
                    {t("settings")}
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="min-h-11 rounded-xl px-3 py-2 text-left text-sm font-semibold text-red-700 hover:bg-red-50"
                  >
                    {t("signOut")}
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setOpenPanel(null)}
                  className="mt-4 block min-h-11 rounded-xl bg-forest-700 px-3 py-3 text-center text-sm font-semibold text-white"
                >
                  {t("auth.loginSubmit")}
                </Link>
              )}
            </section>
          )}
        </div>
      </div>
    </header>
  );
}


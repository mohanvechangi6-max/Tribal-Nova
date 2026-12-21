import { ArrowRight, Check, Smartphone, Square, Volume2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { CATEGORY_STYLES } from "./notificationCategories";
import { relativeTime } from "../../utils/relativeTime";

export default function NotificationItem({
  notification,
  category,
  locale,
  speaking,
  canSpeak,
  onListen,
  onMarkRead,
  onOpen,
}) {
  const { t } = useTranslation();
  const style = CATEGORY_STYLES[category] || CATEGORY_STYLES.general;
  const Icon = style.icon;
  const unread = !notification.readAt;
  const emergency = category === "emergency";
  const surface = emergency && unread
    ? "alert-emergency-surface border-red-200 bg-red-50"
    : unread
      ? "border-forest-200 bg-alert-unread"
      : "border-slate-200 bg-white";
  const created = new Date(notification.createdAt);

  return (
    <article
      className={`relative overflow-hidden rounded-2xl border p-4 shadow-card sm:p-5 ${surface}`}
      aria-label={notification.title}
    >
      {unread && <span className={`absolute inset-y-0 left-0 w-1.5 ${style.bar}`} aria-hidden="true" />}
      <div className="flex items-start gap-3">
        <span
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${
            emergency ? "bg-alert-emergency text-white" : style.tile
          }`}
        >
          <Icon size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className={`font-bold ${emergency && unread ? "text-red-900" : "text-forest-900"}`}>
              {notification.title}
            </h3>
            {unread && (
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white ${
                  emergency ? "bg-alert-emergency" : "bg-alert-primary"
                }`}
              >
                {t("notificationsPage.new")}
              </span>
            )}
          </div>
          <p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-700">{notification.body}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span className="font-semibold text-slate-600">{t(`notificationsPage.categories.${category}.label`)}</span>
            {!Number.isNaN(created.getTime()) && (
              <time
                dateTime={created.toISOString()}
                title={new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(created)}
              >
                {relativeTime(notification.createdAt, locale)}
              </time>
            )}
            {notification.local && (
              <span className="inline-flex items-center gap-1">
                <Smartphone size={12} aria-hidden="true" />
                {t("notificationsPage.onDevice")}
              </span>
            )}
            {notification.pendingSync && <span>{t("notificationsPage.waitingSync")}</span>}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {canSpeak && (
              <button
                type="button"
                onClick={onListen}
                aria-pressed={speaking}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-forest-800 hover:bg-forest-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
              >
                {speaking ? <Square size={14} aria-hidden="true" /> : <Volume2 size={14} aria-hidden="true" />}
                {speaking ? t("notificationsPage.stop") : t("notificationsPage.listen")}
              </button>
            )}
            {unread && (
              <button
                type="button"
                onClick={onMarkRead}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-forest-800 hover:bg-forest-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
              >
                <Check size={14} aria-hidden="true" />
                {t("notificationsPage.markRead")}
              </button>
            )}
            {onOpen && (
              <button
                type="button"
                onClick={onOpen}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-alert-primary px-3 text-xs font-semibold text-white hover:bg-forest-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-2"
              >
                {t("notificationsPage.open")}
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

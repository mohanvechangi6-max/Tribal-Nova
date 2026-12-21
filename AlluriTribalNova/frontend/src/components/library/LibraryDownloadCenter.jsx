import { CheckCircle2, Download, Info, RefreshCw, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "../ui/Button";
import Card from "../ui/Card";
import { formatBytes } from "./LibraryFileShelf";

function StatusRow({ label, value, good }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 py-3 last:border-0">
      <dt className="text-sm text-slate-600">{label}</dt>
      <dd className={`text-right text-sm font-semibold ${good === false ? "text-amber-800" : "text-slate-900"}`}>{value}</dd>
    </div>
  );
}

export default function LibraryDownloadCenter({
  pack,
  isCurrent,
  online,
  downloading,
  onDownload,
  onRemove,
  articleCount,
  storage,
}) {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || "te";
  const k = (key, options) => t(`offlineLibraryPage.center.${key}`, options);
  const formatDate = (iso) => new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));

  const appFilesValue = pack?.appCached
    ? k("yes")
    : import.meta.env.PROD ? k("no") : k("builtAppOnly");

  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      <Card>
        <h2 className="flex items-center gap-2 text-xl font-bold text-forest-900">
          <Download size={22} aria-hidden="true" />{k("title")}
        </h2>
        <p className="mt-1 text-sm leading-6 text-slate-600">{k("description")}</p>

        <dl className="mt-4">
          <StatusRow label={k("status")} value={isCurrent ? t("offlineLibraryPage.ready") : pack ? t("offlineLibraryPage.updateAvailable") : t("offlineLibraryPage.notReady")} good={isCurrent} />
          <StatusRow label={k("lastDownloaded")} value={pack?.savedAt ? formatDate(pack.savedAt) : k("never")} />
          <StatusRow label={k("articles")} value={new Intl.NumberFormat(locale).format(articleCount)} />
          <StatusRow label={k("schemes")} value={new Intl.NumberFormat(locale).format(pack?.schemes?.length || 0)} />
          <StatusRow label={k("appFiles")} value={appFilesValue} good={pack?.appCached || undefined} />
          {storage && (
            <StatusRow label={k("storage")} value={`${formatBytes(storage.usage, locale)} / ${formatBytes(storage.quota, locale)}`} />
          )}
        </dl>

        <div className="mt-5 flex flex-wrap gap-3">
          <Button onClick={onDownload} disabled={!online} isLoading={downloading}>
            {downloading ? <RefreshCw size={17} className="animate-spin" aria-hidden="true" /> : <Download size={17} aria-hidden="true" />}
            {downloading ? t("offlineLibraryPage.downloading") : pack ? t("offlineLibraryPage.update") : t("offlineLibraryPage.download")}
          </Button>
          {pack && (
            <Button variant="secondary" onClick={onRemove} disabled={downloading}>
              <Trash2 size={17} aria-hidden="true" />{k("remove")}
            </Button>
          )}
        </div>
        {!online && <p className="mt-3 text-sm text-amber-800">{k("offlineCannotUpdate")}</p>}
      </Card>

      <div className="space-y-4">
        <Card>
          <h3 className="font-bold text-forest-900">{k("includesTitle")}</h3>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-700">
            {["include1", "include2", "include3", "include4"].map((key) => (
              <li key={key} className="flex gap-2">
                <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-forest-600" aria-hidden="true" />
                <span>{k(key, { count: articleCount })}</span>
              </li>
            ))}
          </ul>
        </Card>
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5 sm:p-6">
          <p className="flex gap-2 text-sm leading-6 text-amber-900">
            <Info size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{t("offlineLibraryPage.important")}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

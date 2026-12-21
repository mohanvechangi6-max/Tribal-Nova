import { useCallback, useEffect, useRef, useState } from "react";
import { ExternalLink, FileText, Play, Plus, Trash2, Video, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import Card from "../ui/Card";
import EmptyState from "../ui/EmptyState";
import Skeleton from "../ui/Skeleton";
import { addFile, getFileBlob, listFiles, removeFile } from "../../utils/libraryStore";

export function formatBytes(bytes, locale) {
  if (!Number.isFinite(bytes)) return "";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: unit ? 1 : 0 }).format(value)} ${units[unit]}`;
}

const isAccepted = (kind, file) => (kind === "pdf"
  ? file.type === "application/pdf" || /\.pdf$/i.test(file.name)
  : file.type.startsWith("video/") || /\.(mp4|webm|ogg|ogv|mov|m4v|3gp)$/i.test(file.name));

// The PDF Library and the Video Lessons shelf: files the user adds from this device,
// kept in IndexedDB so they open without internet.
export default function LibraryFileShelf({ kind, sources, onStored }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || "te";
  const keyBase = kind === "pdf" ? "offlineLibraryPage.pdf" : "offlineLibraryPage.videos";
  const Icon = kind === "pdf" ? FileText : Video;
  const inputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [player, setPlayer] = useState(null); // { id, name, url } of the video playing

  const refresh = useCallback(async () => {
    try {
      setFiles(await listFiles(kind));
    } catch {
      setNotice({ type: "error", text: t("offlineLibraryPage.storageError") });
    } finally {
      setLoading(false);
    }
  }, [kind, t]);

  useEffect(() => { refresh(); }, [refresh]);

  useEffect(() => () => { if (player) URL.revokeObjectURL(player.url); }, [player]);

  const handleAdd = async (event) => {
    const chosen = [...(event.target.files || [])];
    event.target.value = "";
    if (!chosen.length) return;
    setSaving(true);
    setNotice(null);
    const saved = [];
    for (const file of chosen) {
      if (!isAccepted(kind, file)) {
        setNotice({ type: "error", text: t("offlineLibraryPage.file.wrongType", { name: file.name }) });
        continue;
      }
      try {
        await addFile(kind, file);
        saved.push(file.name);
      } catch (error) {
        const full = error?.name === "QuotaExceededError";
        setNotice({ type: "error", text: t(full ? "offlineLibraryPage.file.quota" : "offlineLibraryPage.file.error", { name: file.name }) });
      }
    }
    if (saved.length) {
      setNotice({ type: "success", text: t("offlineLibraryPage.file.saved", { name: saved.join(", ") }) });
      onStored?.();
    }
    setSaving(false);
    refresh();
  };

  const openPdf = async (file) => {
    // Open the tab during the click so pop-up blockers allow it, then point it at the file.
    const tab = window.open("", "_blank");
    const blob = await getFileBlob(file.id);
    if (!blob) {
      tab?.close();
      return;
    }
    const url = URL.createObjectURL(blob.type ? blob : new Blob([blob], { type: "application/pdf" }));
    if (tab) {
      tab.location.href = url;
    } else {
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = file.name;
      anchor.click();
    }
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  const playVideo = async (file) => {
    const blob = await getFileBlob(file.id);
    if (!blob) return;
    setPlayer({ id: file.id, name: file.name, url: URL.createObjectURL(blob) });
  };

  const handleDelete = async (file) => {
    if (!window.confirm(t("offlineLibraryPage.file.confirmDelete", { name: file.name }))) return;
    if (player?.id === file.id) setPlayer(null);
    await removeFile(file.id);
    onStored?.();
    refresh();
  };

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="flex items-center gap-2 text-xl font-bold text-forest-900">
              <Icon size={22} aria-hidden="true" />{t(`${keyBase}.title`)}
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">{t(`${keyBase}.description`)}</p>
          </div>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={saving}
            className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-forest-700 px-5 font-semibold text-white shadow-soft transition hover:bg-forest-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-2 disabled:opacity-60"
          >
            <Plus size={18} aria-hidden="true" />
            {saving ? t("offlineLibraryPage.file.saving") : t(`${keyBase}.add`)}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept={kind === "pdf" ? "application/pdf,.pdf" : "video/*"}
            multiple
            className="hidden"
            onChange={handleAdd}
          />
        </div>
        {notice && (
          <p
            role={notice.type === "error" ? "alert" : "status"}
            className={`mt-4 rounded-xl border p-3 text-sm ${notice.type === "error" ? "border-red-200 bg-red-50 text-red-800" : "border-forest-200 bg-forest-50 text-forest-800"}`}
          >
            {notice.text}
          </p>
        )}
      </Card>

      {player && (
        <Card className="!p-3 sm:!p-4">
          <div className="mb-2 flex items-center justify-between gap-2 px-1">
            <p className="truncate text-sm font-semibold text-forest-900">{player.name}</p>
            <button
              type="button"
              onClick={() => setPlayer(null)}
              aria-label={t("offlineLibraryPage.close")}
              className="grid h-10 w-10 place-items-center rounded-xl text-slate-600 hover:bg-forest-50"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <video src={player.url} controls autoPlay className="aspect-video w-full rounded-2xl bg-black" />
        </Card>
      )}

      {loading ? (
        <Skeleton className="h-32 rounded-3xl" />
      ) : files.length === 0 ? (
        <Card>
          <EmptyState icon={Icon} title={t(`${keyBase}.emptyTitle`)} description={t(`${keyBase}.emptyDescription`)} />
        </Card>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {files.map((file) => (
            <li key={file.id} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-forest-50 text-forest-700">
                <Icon size={20} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-slate-900" title={file.name}>{file.name}</p>
                <p className="text-xs text-slate-500">
                  {formatBytes(file.size, locale)} · {t("offlineLibraryPage.file.added")}{" "}
                  {new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(file.addedAt))}
                </p>
              </div>
              <button
                type="button"
                onClick={() => (kind === "pdf" ? openPdf(file) : playVideo(file))}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-forest-700 px-3 text-sm font-semibold text-white hover:bg-forest-800"
              >
                {kind === "pdf" ? <FileText size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
                {kind === "pdf" ? t("offlineLibraryPage.file.open") : t("offlineLibraryPage.file.play")}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(file)}
                aria-label={`${t("offlineLibraryPage.file.delete")}: ${file.name}`}
                title={t("offlineLibraryPage.file.delete")}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-red-700 hover:bg-red-50"
              >
                <Trash2 size={17} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {sources?.length > 0 && (
        <Card>
          <h3 className="font-bold text-forest-900">{t(`${keyBase}.sourcesTitle`)}</h3>
          <p className="mt-1 text-sm text-slate-600">{t("offlineLibraryPage.file.sourcesHint")}</p>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {sources.map((source) => (
              <li key={source.url} className="rounded-2xl border border-slate-200 p-4">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-forest-800 underline-offset-4 hover:underline"
                >
                  {source.label}<ExternalLink size={14} aria-hidden="true" />
                </a>
                {source.body && <p className="mt-1 text-sm leading-6 text-slate-600">{source.body}</p>}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

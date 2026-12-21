import { ExternalLink, Phone, Sparkles, Square, Volume2 } from "lucide-react";
import { useTranslation } from "react-i18next";

export const linkClass = "inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-forest-200 bg-white px-3 text-sm font-semibold text-forest-800 hover:bg-forest-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600";
export const askClass = "inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-emerald-700 px-3 text-sm font-semibold text-white hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2";

export function SectionTitle({ children, sub, icon: Icon, action }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        {Icon && (
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-800" aria-hidden="true">
            <Icon size={20} />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-forest-900">{children}</h2>
          {sub && <p className="mt-1 text-sm leading-6 text-slate-600">{sub}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

export function BulletList({ items, className = "" }) {
  return (
    <ul className={`space-y-1.5 text-sm leading-6 text-slate-700 ${className}`}>
      {items.map((item) => (
        <li key={item} className="flex gap-2">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

// Reads a text aloud; pressing again stops it. Hidden when the browser cannot speak.
export function ListenButton({ speech, id, text, className = "" }) {
  const { t } = useTranslation();
  if (!speech?.outputSupported) return null;
  const active = speech.speakingId === id;
  return (
    <button
      type="button"
      onClick={() => speech.toggleSpeak(text, id)}
      aria-pressed={active}
      className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 ${
        active ? "border-emerald-700 bg-emerald-700 text-white" : "border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
      } ${className}`}
    >
      {active ? <Square size={14} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
      {active ? t("agriHub.stopListen") : t("agriHub.listen")}
    </button>
  );
}

export function AskAiButton({ question, onAsk, label }) {
  const { t } = useTranslation();
  return (
    <button type="button" onClick={() => onAsk(question)} className={askClass}>
      <Sparkles size={15} aria-hidden="true" />
      {label || t("agriHub.askAi")}
    </button>
  );
}

export function OfficialLink({ url, label }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={linkClass}>
      {label}
      <ExternalLink size={14} aria-hidden="true" />
    </a>
  );
}

export function CallLink({ number, label }) {
  return (
    <a href={`tel:${number.replace(/[^\d+]/g, "")}`} className={linkClass} aria-label={`${label} ${number}`}>
      <Phone size={15} aria-hidden="true" />
      {number}
    </a>
  );
}

export function InfoTile({ title, children }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <p className="font-bold text-slate-900">{title}</p>
      <div className="mt-1 text-sm leading-6 text-slate-700">{children}</div>
    </div>
  );
}

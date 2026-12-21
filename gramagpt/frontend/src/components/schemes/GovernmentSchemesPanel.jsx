import {
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  GraduationCap,
  HandCoins,
  HeartPulse,
  House,
  Info,
  ListChecks,
  MapPinned,
  Search,
  Square,
  Users,
  Volume2,
  Wheat,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Card from "../ui/Card";
import EmptyState from "../ui/EmptyState";
import Input from "../ui/Input";
import Select from "../ui/Select";
import {
  ALLURI_MANDALS,
  ELIGIBILITY_QUESTIONS,
  GOVERNMENT_SCHEMES,
  SCHEME_CATEGORIES,
} from "../../data/governmentSchemes";

const SAVED_KEY = "gramagpt-saved-government-schemes";

const categoryStyles = {
  agriculture: { icon: Wheat, card: "border-emerald-200 bg-emerald-50", iconBox: "bg-emerald-600 text-white", active: "ring-emerald-500",
    scheme: "border-emerald-200 bg-gradient-to-b from-emerald-50 via-white to-white", strip: "bg-emerald-500",
    chip: "bg-emerald-100 text-emerald-800", section: "border-emerald-100 bg-white/90", number: "bg-emerald-100 text-emerald-800" },
  women: { icon: Users, card: "border-fuchsia-200 bg-fuchsia-50", iconBox: "bg-fuchsia-600 text-white", active: "ring-fuchsia-500",
    scheme: "border-fuchsia-200 bg-gradient-to-b from-fuchsia-50 via-white to-white", strip: "bg-fuchsia-500",
    chip: "bg-fuchsia-100 text-fuchsia-800", section: "border-fuchsia-100 bg-white/90", number: "bg-fuchsia-100 text-fuchsia-800" },
  education: { icon: GraduationCap, card: "border-cyan-200 bg-cyan-50", iconBox: "bg-cyan-600 text-white", active: "ring-cyan-500",
    scheme: "border-cyan-200 bg-gradient-to-b from-cyan-50 via-white to-white", strip: "bg-cyan-500",
    chip: "bg-cyan-100 text-cyan-800", section: "border-cyan-100 bg-white/90", number: "bg-cyan-100 text-cyan-800" },
  health: { icon: HeartPulse, card: "border-rose-200 bg-rose-50", iconBox: "bg-rose-600 text-white", active: "ring-rose-500",
    scheme: "border-rose-200 bg-gradient-to-b from-rose-50 via-white to-white", strip: "bg-rose-500",
    chip: "bg-rose-100 text-rose-800", section: "border-rose-100 bg-white/90", number: "bg-rose-100 text-rose-800" },
  housing: { icon: House, card: "border-amber-200 bg-amber-50", iconBox: "bg-amber-600 text-white", active: "ring-amber-500",
    scheme: "border-amber-200 bg-gradient-to-b from-amber-50 via-white to-white", strip: "bg-amber-500",
    chip: "bg-amber-100 text-amber-800", section: "border-amber-100 bg-white/90", number: "bg-amber-100 text-amber-800" },
  pension: { icon: HandCoins, card: "border-indigo-200 bg-indigo-50", iconBox: "bg-indigo-600 text-white", active: "ring-indigo-500",
    scheme: "border-indigo-200 bg-gradient-to-b from-indigo-50 via-white to-white", strip: "bg-indigo-500",
    chip: "bg-indigo-100 text-indigo-800", section: "border-indigo-100 bg-white/90", number: "bg-indigo-100 text-indigo-800" },
};

const categoryByKey = Object.fromEntries(SCHEME_CATEGORIES.map((category) => [category.key, category]));

// One credit per distinct photo, labelled with every category or scheme that uses it.
const photoCredits = (() => {
  const bySrc = new Map();
  const add = (photo, label) => {
    if (!photo) return;
    const entry = bySrc.get(photo.src) || { src: photo.src, credit: photo.credit, labels: [] };
    if (!entry.labels.includes(label)) entry.labels.push(label);
    bySrc.set(photo.src, entry);
  };
  SCHEME_CATEGORIES.forEach((category) => add(category.photo, category.title.replace(" Schemes", "")));
  GOVERNMENT_SCHEMES.forEach((scheme) => add(scheme.photo, scheme.name.split(" (")[0].split(" – ")[0]));
  return [...bySrc.values()].map((entry) => ({ ...entry, label: entry.labels.join(", ") }));
})();

function readSaved() {
  try {
    const value = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
    return new Set(Array.isArray(value) ? value : []);
  } catch {
    return new Set();
  }
}

function schemeText(scheme) {
  return [
    scheme.name,
    scheme.description,
    ...scheme.benefits,
    ...(scheme.pensionTable || []).map((row) => `${row.category} ${row.amount}`),
    ...scheme.eligibility,
    ...scheme.documents,
    ...scheme.howToApply,
    scheme.note,
    scheme.status,
  ].filter(Boolean).join(". ");
}

const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;

function DetailList({ items, ordered = false }) {
  const List = ordered ? "ol" : "ul";
  return (
    <List className={`mt-1 space-y-1 pl-5 text-sm leading-6 text-slate-700 ${ordered ? "list-decimal" : "list-disc"}`}>
      {items.map((item) => <li key={item}>{item}</li>)}
    </List>
  );
}

function DetailSection({ number, title, style, children }) {
  return (
    <div className={`rounded-2xl border p-3 ${style.section}`}>
      <h4 className="flex items-center gap-2 text-sm font-bold text-forest-900">
        <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs tabular-nums ${style.number}`} aria-hidden="true">{number}</span>
        <span><span className="sr-only">{number}. </span>{title}</span>
      </h4>
      {children}
    </div>
  );
}

function SchemeCard({ scheme, expanded, saved, speaking, onToggle, onSave, onSpeak }) {
  const { t } = useTranslation();
  const style = categoryStyles[scheme.category];
  const Icon = style.icon;
  const fieldLabel = (key) => t(`schemesGuide.fields.${key}`);
  const { photo } = scheme;

  return (
    <article id={`scheme-${scheme.id}`} className={`scroll-mt-24 overflow-hidden rounded-3xl border p-4 shadow-card sm:p-5 ${style.scheme}`}>
      {photo && (
        <>
        <img
          src={photo.src}
          alt={photo.alt}
          loading="lazy"
          decoding="async"
          width="640"
          height="400"
          className="-mx-4 -mt-4 aspect-[16/7] w-[calc(100%+2rem)] max-w-none object-cover sm:-mx-5 sm:-mt-5 sm:w-[calc(100%+2.5rem)]"
        />
        <div className={`-mx-4 mb-4 h-1.5 sm:-mx-5 ${style.strip}`} aria-hidden="true" />
        </>
      )}
      <div className="flex items-start gap-3">
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${style.iconBox}`} aria-hidden="true"><Icon size={22} /></span>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold leading-snug text-forest-900">{scheme.name}</h3>
          <div className="mt-1 flex flex-wrap gap-2">
            <Badge variant={scheme.scope === "central" ? "blue" : "amber"}>{t(`schemesGuide.scope.${scheme.scope}`)}</Badge>
            <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${style.chip}`}>{categoryByKey[scheme.category].teluguTitle}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onSave}
          aria-pressed={saved}
          aria-label={saved ? t("schemesGuide.unsave") : t("schemesGuide.save")}
          title={saved ? t("schemesGuide.unsave") : t("schemesGuide.save")}
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${saved ? "border-amber-300 bg-amber-50 text-amber-700" : "border-slate-200 bg-white text-slate-500 hover:text-forest-800"}`}
        >
          {saved ? <BookmarkCheck size={20} aria-hidden="true" /> : <Bookmark size={20} aria-hidden="true" />}
        </button>
      </div>

      <p className="mt-3 text-sm leading-6 text-slate-700">{scheme.description}</p>

      {expanded && (
        <div className="mt-4 grid gap-3">
          <DetailSection style={style} number={1} title={fieldLabel("name")}><p className="mt-1 text-sm text-slate-700">{scheme.name}</p></DetailSection>
          <DetailSection style={style} number={2} title={fieldLabel("description")}><p className="mt-1 text-sm leading-6 text-slate-700">{scheme.description}</p></DetailSection>
          <DetailSection style={style} number={3} title={fieldLabel("benefits")}>
            <DetailList items={scheme.benefits} />
            {scheme.pensionTable && (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[18rem] border-collapse overflow-hidden rounded-xl text-sm">
                  <thead>
                    <tr className="bg-indigo-100 text-left text-indigo-950">
                      <th scope="col" className="px-3 py-2 font-bold">{t("schemesGuide.pensionCategory")}</th>
                      <th scope="col" className="px-3 py-2 text-right font-bold">{t("schemesGuide.monthlyAmount")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scheme.pensionTable.map((row) => (
                      <tr key={row.category} className="border-t border-slate-200 bg-white">
                        <td className="px-3 py-2 text-slate-800">{row.category}</td>
                        <td className="px-3 py-2 text-right font-semibold tabular-nums text-forest-900">{row.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {scheme.pensionNote && <p className="mt-2 text-xs leading-5 text-slate-600">{scheme.pensionNote}</p>}
              </div>
            )}
          </DetailSection>
          <DetailSection style={style} number={4} title={fieldLabel("eligibility")}><DetailList items={scheme.eligibility} /></DetailSection>
          <DetailSection style={style} number={5} title={fieldLabel("documents")}><DetailList items={scheme.documents} /></DetailSection>
          <DetailSection style={style} number={6} title={fieldLabel("howToApply")}>
            <DetailList items={scheme.howToApply} ordered={scheme.howToApply.length > 1} />
            {scheme.note && <p className="mt-2 flex gap-2 rounded-xl bg-amber-50 p-2 text-xs leading-5 text-amber-900"><Info size={15} className="mt-0.5 shrink-0" aria-hidden="true" />{scheme.note}</p>}
          </DetailSection>
          <DetailSection style={style} number={7} title={fieldLabel("website")}>
            <a href={scheme.website.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 break-all text-sm font-semibold text-forest-700 underline-offset-2 hover:underline">
              {scheme.website.label}<ExternalLink size={14} aria-hidden="true" />
            </a>
          </DetailSection>
          <DetailSection style={style} number={8} title={fieldLabel("status")}><p className="mt-1 text-sm leading-6 text-slate-700">{scheme.status}</p></DetailSection>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={onToggle} aria-expanded={expanded}>
          {expanded ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
          {expanded ? t("schemesGuide.hideDetails") : t("schemesGuide.showDetails")}
        </Button>
        <a
          href={scheme.website.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-forest-700 px-3 text-sm font-semibold text-white shadow-soft hover:bg-forest-800"
        >
          <ExternalLink size={16} aria-hidden="true" />{t("schemesGuide.applyNow")}
        </a>
        {canSpeak && (
          <Button size="sm" variant="ghost" onClick={onSpeak} aria-pressed={speaking}>
            {speaking ? <Square size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
            {speaking ? t("schemesGuide.stopReading") : t("schemesGuide.readAloud")}
          </Button>
        )}
      </div>
    </article>
  );
}

function EligibilityChecker({ onOpenScheme }) {
  const { t } = useTranslation();
  const [answers, setAnswers] = useState(() => new Set());
  const matches = useMemo(
    () => GOVERNMENT_SCHEMES.filter((scheme) => scheme.tags.some((tag) => answers.has(tag))),
    [answers],
  );
  const toggle = (tag) => setAnswers((current) => {
    const next = new Set(current);
    if (next.has(tag)) next.delete(tag);
    else next.add(tag);
    return next;
  });

  return (
    <Card className="border-forest-200 bg-forest-50/40">
      <h3 className="flex items-center gap-2 text-lg font-bold text-forest-900"><ListChecks size={20} aria-hidden="true" />{t("schemesGuide.checkerTitle")}</h3>
      <p className="mt-1 text-sm text-slate-600">{t("schemesGuide.checkerHelp")}</p>
      <fieldset className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        <legend className="sr-only">{t("schemesGuide.checkerTitle")}</legend>
        {ELIGIBILITY_QUESTIONS.map((question) => (
          <label key={question.tag} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 has-[:checked]:border-forest-500 has-[:checked]:bg-forest-50">
            <input type="checkbox" className="h-4 w-4 accent-forest-700" checked={answers.has(question.tag)} onChange={() => toggle(question.tag)} />
            {question.label}
          </label>
        ))}
      </fieldset>
      {answers.size > 0 && (
        <div className="mt-4" aria-live="polite">
          <p className="text-sm font-bold text-forest-900">{t("schemesGuide.checkerResults", { count: matches.length })}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {matches.map((scheme) => (
              <button key={scheme.id} type="button" onClick={() => onOpenScheme(scheme.id)} className="rounded-full border border-forest-200 bg-white px-3 py-1.5 text-sm font-semibold text-forest-800 hover:bg-forest-100">
                {scheme.name}
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-600">{t("schemesGuide.checkerDisclaimer")}</p>
        </div>
      )}
    </Card>
  );
}

export default function GovernmentSchemesPanel() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [mandal, setMandal] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const [checkerOpen, setCheckerOpen] = useState(false);
  const [saved, setSaved] = useState(readSaved);
  const [expanded, setExpanded] = useState(() => new Set());
  const [speakingId, setSpeakingId] = useState(null);

  useEffect(() => {
    localStorage.setItem(SAVED_KEY, JSON.stringify([...saved]));
  }, [saved]);

  useEffect(() => () => { if (canSpeak) window.speechSynthesis.cancel(); }, []);

  const counts = useMemo(() => {
    const result = {};
    GOVERNMENT_SCHEMES.forEach((scheme) => { result[scheme.category] = (result[scheme.category] || 0) + 1; });
    return result;
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return GOVERNMENT_SCHEMES.filter((scheme) => {
      if (category && scheme.category !== category) return false;
      if (savedOnly && !saved.has(scheme.id)) return false;
      if (!term) return true;
      const meta = categoryByKey[scheme.category];
      return `${schemeText(scheme)} ${meta.title} ${meta.teluguTitle}`.toLowerCase().includes(term);
    });
  }, [search, category, savedOnly, saved]);

  const visibleCategories = SCHEME_CATEGORIES.filter((entry) => filtered.some((scheme) => scheme.category === entry.key));

  const toggleExpanded = (id) => setExpanded((current) => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  });

  const toggleSaved = (id) => setSaved((current) => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  });

  const speak = (scheme) => {
    if (!canSpeak) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    if (speakingId === scheme.id) {
      setSpeakingId(null);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(schemeText(scheme));
    utterance.lang = "te-IN";
    const teluguVoice = synth.getVoices().find((voice) => voice.lang?.toLowerCase().startsWith("te"));
    if (teluguVoice) utterance.voice = teluguVoice;
    utterance.onend = () => setSpeakingId((current) => (current === scheme.id ? null : current));
    utterance.onerror = utterance.onend;
    setSpeakingId(scheme.id);
    synth.speak(utterance);
  };

  const openScheme = (id) => {
    const scheme = GOVERNMENT_SCHEMES.find((entry) => entry.id === id);
    setSearch("");
    setSavedOnly(false);
    if (scheme && category && scheme.category !== category) setCategory("");
    setExpanded((current) => new Set(current).add(id));
    window.requestAnimationFrame(() => {
      document.getElementById(`scheme-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-br from-white to-rose-50/60">
        <h2 className="text-xl font-bold text-forest-900">{t("schemesGuide.title")}</h2>
        <p className="mt-1 text-sm leading-6 text-slate-600">{t("schemesGuide.subtitle")}</p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {SCHEME_CATEGORIES.map((entry) => {
            const style = categoryStyles[entry.key];
            const Icon = style.icon;
            const active = category === entry.key;
            return (
              <button
                key={entry.key}
                type="button"
                onClick={() => setCategory(active ? "" : entry.key)}
                aria-pressed={active}
                className={`flex flex-col items-start gap-2 overflow-hidden rounded-2xl border pb-3 text-left transition-shadow hover:shadow-card ${style.card} ${active ? `ring-2 ${style.active}` : ""}`}
              >
                <span className="relative block w-full">
                  <img src={entry.photo.src} alt="" loading="lazy" decoding="async" width="640" height="400" className="aspect-[16/10] w-full object-cover" />
                  <span className={`absolute -bottom-5 left-3 grid h-10 w-10 place-items-center rounded-xl shadow-card ring-2 ring-white ${style.iconBox}`} aria-hidden="true"><Icon size={20} /></span>
                </span>
                <span className="mt-5 px-3 text-sm font-bold text-slate-900">{entry.title.replace(" Schemes", "")}</span>
                <span className="px-3 text-xs font-semibold text-slate-700">{entry.teluguTitle}</span>
                <span className="mx-3 rounded-full bg-white/80 px-2 py-0.5 text-xs font-semibold text-slate-600">{t("schemesGuide.count", { count: counts[entry.key] || 0 })}</span>
              </button>
            );
          })}
        </div>
      </Card>

      <Card className="p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-[2fr_1fr_1fr]">
          <Input label={t("schemesGuide.search")} hideLabel icon={Search} value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("schemesGuide.searchPlaceholder")} />
          <Select label={t("schemesGuide.category")} value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">{t("schemesGuide.all")}</option>
            {SCHEME_CATEGORIES.map((entry) => <option key={entry.key} value={entry.key}>{entry.teluguTitle} – {entry.title}</option>)}
          </Select>
          <Select label={t("schemesGuide.mandal")} value={mandal} onChange={(event) => setMandal(event.target.value)}>
            <option value="">{t("schemesGuide.allMandals")}</option>
            {ALLURI_MANDALS.map((name) => <option key={name} value={name}>{name}</option>)}
          </Select>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button size="sm" variant={savedOnly ? "primary" : "secondary"} onClick={() => setSavedOnly((value) => !value)} aria-pressed={savedOnly}>
            <BookmarkCheck size={16} aria-hidden="true" />{t("schemesGuide.savedOnly", { count: saved.size })}
          </Button>
          <Button size="sm" variant={checkerOpen ? "primary" : "secondary"} onClick={() => setCheckerOpen((value) => !value)} aria-expanded={checkerOpen}>
            <ListChecks size={16} aria-hidden="true" />{t("schemesGuide.checkerTitle")}
          </Button>
          <span className="ml-auto text-sm text-slate-600" aria-live="polite">{t("schemesGuide.showing", { count: filtered.length })}</span>
        </div>
      </Card>

      {mandal && (
        <div className="flex gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm leading-6 text-sky-950">
          <MapPinned size={20} className="mt-0.5 shrink-0 text-sky-700" aria-hidden="true" />
          <div>
            <p className="font-bold">{t("schemesGuide.mandalTitle", { mandal })}</p>
            <p>{t("schemesGuide.mandalApplies")}</p>
            <p>{t("schemesGuide.mandalHelp", { mandal })}</p>
            <p className="mt-1 text-xs text-sky-800">{t("schemesGuide.mandalVerify")}</p>
          </div>
        </div>
      )}

      {checkerOpen && <EligibilityChecker onOpenScheme={openScheme} />}

      {visibleCategories.length === 0 ? (
        <Card>
          <EmptyState
            icon={Search}
            title={t("schemesGuide.noMatches")}
            description={savedOnly ? t("schemesGuide.noSaved") : t("schemesGuide.tryAnother")}
          />
        </Card>
      ) : visibleCategories.map((entry) => {
        const style = categoryStyles[entry.key];
        const Icon = style.icon;
        const schemes = filtered.filter((scheme) => scheme.category === entry.key);
        return (
          <section key={entry.key} aria-labelledby={`scheme-category-${entry.key}`} className="space-y-3">
            <div className={`grid overflow-hidden rounded-2xl border sm:grid-cols-[15rem_minmax(0,1fr)] ${style.card}`}>
              <img src={entry.photo.src} alt={entry.photo.alt} loading="lazy" decoding="async" width="640" height="400" className="aspect-[16/10] h-full w-full object-cover sm:aspect-auto sm:min-h-36" />
              <div className="self-center p-4">
                <h3 id={`scheme-category-${entry.key}`} className="flex items-center gap-2 text-lg font-bold text-slate-900">
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${style.iconBox}`} aria-hidden="true"><Icon size={17} /></span>
                  {entry.title} – {entry.teluguTitle}
                </h3>
                <p className="mt-1 text-sm leading-6 text-slate-700">{entry.intro}</p>
              </div>
            </div>
            <div className="grid items-start gap-4 lg:grid-cols-2">
              {schemes.map((scheme) => (
                <SchemeCard
                  key={scheme.id}
                  scheme={scheme}
                  expanded={expanded.has(scheme.id)}
                  saved={saved.has(scheme.id)}
                  speaking={speakingId === scheme.id}
                  onToggle={() => toggleExpanded(scheme.id)}
                  onSave={() => toggleSaved(scheme.id)}
                  onSpeak={() => speak(scheme)}
                />
              ))}
            </div>
            {entry.extras.length > 0 && !savedOnly && (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-4">
                <p className="text-sm font-bold text-forest-900">{t("schemesGuide.extrasTitle")}</p>
                <ul className="mt-2 grid gap-1 pl-5 text-sm leading-6 text-slate-700 sm:grid-cols-2 list-disc">
                  {entry.extras.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            )}
          </section>
        );
      })}

      <p className="flex gap-2 text-xs leading-5 text-slate-500">
        <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />{t("schemesGuide.disclaimer")}
      </p>
      <p className="text-xs leading-5 text-slate-500">
        {t("schemesGuide.photoCredits")}:{" "}
        {photoCredits.map((entry, index) => (
          <span key={entry.src}>
            {index > 0 && "; "}
            {entry.label} – {entry.credit.author},{" "}
            <a href={entry.credit.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-forest-800">{entry.credit.license}</a>
          </span>
        ))}
        {" "}({t("schemesGuide.photoSource")})
      </p>
    </div>
  );
}

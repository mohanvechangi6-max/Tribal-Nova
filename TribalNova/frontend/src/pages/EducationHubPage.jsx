import {
  Award,
  BookOpen,
  Bot,
  BriefcaseBusiness,
  ChartNoAxesColumn,
  ClipboardCheck,
  ExternalLink,
  GraduationCap,
  Languages,
  LayoutDashboard,
  Laptop,
  Library,
  Mic,
  School,
  Sparkles,
  Trees,
  Trophy,
  WifiOff,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router-dom";
import Badge from "../components/ui/Badge";
import Card from "../components/ui/Card";
import ScrollableTabs from "../components/ui/ScrollableTabs";
import Select from "../components/ui/Select";
import {
  CAREER_EXAMPLE,
  CAREER_RESOURCES,
  CAREER_STAGES,
  EXAMS,
  EXAM_FEATURES,
  HIGHER_COURSES,
  HUB_INTRO,
  HUB_SECTIONS,
  LEARNING_PLATFORMS,
  SCHOLARSHIPS,
  SCHOLARSHIP_NOTE,
  SCHOOL_CLASSES,
  SCHOOL_FEATURES,
  SCHOOL_RESOURCES,
  SKILL_COURSE_FEATURES,
  SKILL_TRACKS,
  SMART_FEATURES,
  TRIBAL_HELP,
  TRIBAL_ITEMS,
  TRIBAL_SCHOOL_FIELDS,
  careerQuestion,
  examQuestion,
  skillQuestion,
} from "../data/educationHub";
import ContentPage from "./ContentPage";

const TABS = [
  { key: "overview", icon: LayoutDashboard, idle: "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-800 hover:bg-fuchsia-100", active: "border-fuchsia-600 bg-fuchsia-600 text-white shadow-md shadow-fuchsia-600/30" },
  { key: "school", icon: BookOpen, idle: "border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100", active: "border-sky-700 bg-sky-700 text-white shadow-md shadow-sky-700/30" },
  { key: "higher", icon: GraduationCap, idle: "border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100", active: "border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-600/30" },
  { key: "scholarships", icon: Award, idle: "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100", active: "border-amber-700 bg-amber-700 text-white shadow-md shadow-amber-700/30" },
  { key: "exams", icon: Trophy, idle: "border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100", active: "border-rose-600 bg-rose-600 text-white shadow-md shadow-rose-600/30" },
  { key: "skills", icon: Laptop, idle: "border-violet-200 bg-violet-50 text-violet-800 hover:bg-violet-100", active: "border-violet-600 bg-violet-600 text-white shadow-md shadow-violet-600/30" },
  { key: "tribal", icon: Trees, idle: "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100", active: "border-emerald-700 bg-emerald-700 text-white shadow-md shadow-emerald-700/30" },
  { key: "career", icon: BriefcaseBusiness, idle: "border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100", active: "border-teal-700 bg-teal-700 text-white shadow-md shadow-teal-700/30" },
  { key: "institutions", icon: School, idle: "border-orange-200 bg-orange-50 text-orange-800 hover:bg-orange-100", active: "border-orange-700 bg-orange-700 text-white shadow-md shadow-orange-700/30" },
];

const sectionStyles = {
  school: { icon: BookOpen, box: "bg-sky-600", card: "border-sky-200 bg-sky-50" },
  higher: { icon: GraduationCap, box: "bg-indigo-600", card: "border-indigo-200 bg-indigo-50" },
  scholarships: { icon: Award, box: "bg-amber-600", card: "border-amber-200 bg-amber-50" },
  exams: { icon: Trophy, box: "bg-rose-600", card: "border-rose-200 bg-rose-50" },
  skills: { icon: Laptop, box: "bg-violet-600", card: "border-violet-200 bg-violet-50" },
  tribal: { icon: Trees, box: "bg-emerald-600", card: "border-emerald-200 bg-emerald-50" },
  career: { icon: BriefcaseBusiness, box: "bg-teal-600", card: "border-teal-200 bg-teal-50" },
};

const featureIcons = { aiStudy: Bot, voice: Mic, exam: ClipboardCheck, progress: ChartNoAxesColumn, multilingual: Languages, offline: WifiOff };

const linkClass = "inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-forest-200 bg-white px-3 text-sm font-semibold text-forest-800 hover:bg-forest-50";
const askClass = "inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-violet-600 px-3 text-sm font-semibold text-white hover:bg-violet-700";

function OfficialLink({ link }) {
  const { t } = useTranslation();
  if (!link) return null;
  return (
    <a href={link.url} target="_blank" rel="noopener noreferrer" className={linkClass} aria-label={`${link.label} – ${t("educationHub.officialSite")}`}>
      {link.label}<ExternalLink size={14} aria-hidden="true" />
    </a>
  );
}

function AskLink({ to, label }) {
  const { t } = useTranslation();
  if (!to) return null;
  return <Link to={to} className={askClass}><Sparkles size={15} aria-hidden="true" />{label || t("educationHub.askAi")}</Link>;
}

function SoonBadge() {
  const { t } = useTranslation();
  return <Badge variant="gray">{t("educationHub.comingSoon")}</Badge>;
}

function SectionTitle({ children, sub }) {
  return (
    <div>
      <h2 className="text-xl font-bold text-forest-900">{children}</h2>
      {sub && <p className="mt-1 text-sm leading-6 text-slate-600">{sub}</p>}
    </div>
  );
}

function ChipList({ items }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => <li key={item} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-sm text-slate-700">{item}</li>)}
    </ul>
  );
}

function SimpleTable({ head, rows }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200">
      <table className="w-full min-w-[22rem] border-collapse text-sm">
        <thead>
          <tr className="bg-forest-50 text-left text-forest-900">
            {head.map((cell) => <th key={cell} scope="col" className="px-4 py-2.5 font-bold">{cell}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]} className="border-t border-slate-200 bg-white align-top">
              {row.map((cell, index) => (
                index === 0
                  ? <th key={index} scope="row" className="whitespace-nowrap px-4 py-2.5 text-left font-semibold text-slate-900">{cell}</th>
                  : <td key={index} className="px-4 py-2.5 text-slate-700">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------- Overview ---------------- */

function OverviewPanel({ onOpen }) {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <Card>
        <SectionTitle>{t("educationHub.mainSections")}</SectionTitle>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {HUB_SECTIONS.map((section) => {
            const style = sectionStyles[section.key];
            const Icon = style.icon;
            return (
              <button key={section.key} type="button" onClick={() => onOpen(section.key)} className={`group flex flex-col items-start gap-2 overflow-hidden rounded-2xl border pb-4 text-left transition hover:-translate-y-0.5 hover:shadow-card ${style.card}`}>
                <span className="relative block w-full">
                  <span className="block overflow-hidden">
                    <img src={section.photo.src} alt={section.photo.alt} loading="lazy" decoding="async" width="640" height="400" className="aspect-[16/9] w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                  </span>
                  <span className={`absolute -bottom-5 left-4 grid h-10 w-10 place-items-center rounded-xl text-white shadow-card ring-2 ring-white ${style.box}`} aria-hidden="true"><Icon size={20} /></span>
                </span>
                <span className="mt-5 px-4 font-bold text-slate-900">{section.title}</span>
                <span className="px-4 text-xs font-semibold text-slate-600">{section.telugu}</span>
                <span className="px-4 text-sm leading-6 text-slate-700">{section.summary}</span>
              </button>
            );
          })}
        </div>
      </Card>

      <Card>
        <SectionTitle sub={t("educationHub.smartFeaturesSub")}>{t("educationHub.smartFeatures")}</SectionTitle>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {SMART_FEATURES.map((feature) => {
            const Icon = featureIcons[feature.key];
            return (
              <div key={feature.key} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet-100 text-violet-700" aria-hidden="true"><Icon size={20} /></span>
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-bold text-slate-900">{feature.title}{feature.status === "soon" && <SoonBadge />}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-700">{feature.body}</p>
                  {feature.to && <Link to={feature.to} className="mt-2 inline-flex text-sm font-semibold text-forest-700 underline-offset-2 hover:underline">{t("educationHub.open")} →</Link>}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

/* ---------------- School ---------------- */

function SchoolPanel() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <SectionTitle sub="విద్యార్థులకు తరగతి వారీగా చదువుకునే సదుపాయం.">School Education – పాఠశాల విద్య</SectionTitle>
        <SimpleTable head={[t("educationHub.class"), t("educationHub.learningContent")]} rows={SCHOOL_CLASSES.map((row) => [row.classes, row.content])} />
        <div>
          <h3 className="mb-2 text-sm font-bold text-forest-900">{t("educationHub.features")}</h3>
          <ChipList items={SCHOOL_FEATURES} />
        </div>
      </Card>
      <div>
        <h3 className="mb-3 text-lg font-bold text-forest-900">{t("educationHub.resources")}</h3>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {SCHOOL_RESOURCES.map((item) => (
            <Card key={item.title} className="flex flex-col p-4 sm:p-5">
              <p className="flex flex-wrap items-center gap-2 font-bold text-slate-900">{item.title}{item.soon && <SoonBadge />}</p>
              <p className="mt-1 flex-1 text-sm leading-6 text-slate-700">{item.body}</p>
              {(item.link || item.ask) && <div className="mt-3 flex flex-wrap gap-2"><OfficialLink link={item.link} /><AskLink to={item.ask} /></div>}
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Higher education ---------------- */

function HigherPanel() {
  const { t } = useTranslation();
  const fields = ["duration", "eligibility", "fees", "admission", "careers"];
  return (
    <div className="space-y-4">
      <SectionTitle sub="ప్రతి కోర్సుకు Course Duration, Eligibility, Fees, Admission Process, Career Opportunities.">Higher Education – ఉన్నత విద్య</SectionTitle>
      <div className="grid gap-4 lg:grid-cols-2">
        {HIGHER_COURSES.map((course) => (
          <Card key={course.name} className="p-4 sm:p-5">
            <h3 className="text-lg font-bold text-forest-900">{course.name}</h3>
            <p className="text-sm font-semibold text-indigo-700">{course.streams}</p>
            <dl className="mt-3 grid gap-2 text-sm">
              {fields.map((field) => (
                <div key={field} className="grid gap-0.5 rounded-xl bg-slate-50 px-3 py-2 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-3">
                  <dt className="font-bold text-slate-800">{t(`educationHub.course.${field}`)}</dt>
                  <dd className="leading-6 text-slate-700">{course[field]}</dd>
                </div>
              ))}
            </dl>
            {course.link && <div className="mt-3"><OfficialLink link={course.link} /></div>}
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Scholarships ---------------- */

function ScholarshipsPanel() {
  const { t } = useTranslation();
  const [group, setGroup] = useState("");
  const [level, setLevel] = useState("");
  const results = useMemo(
    () => SCHOLARSHIPS.filter((item) => (!group || item.groups.includes(group)) && (!level || item.levels.includes(level))),
    [group, level],
  );
  return (
    <div className="space-y-4">
      <Card className="space-y-4">
        <SectionTitle sub={t("educationHub.finderSub")}>{t("educationHub.finderTitle")}</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2">
          <Select label={t("educationHub.group")} value={group} onChange={(event) => setGroup(event.target.value)}>
            <option value="">{t("educationHub.allGroups")}</option>
            {["SC", "ST", "BC", "Minority", "EWS"].map((item) => <option key={item} value={item}>{item}</option>)}
          </Select>
          <Select label={t("educationHub.level")} value={level} onChange={(event) => setLevel(event.target.value)}>
            <option value="">{t("educationHub.allLevels")}</option>
            {["school", "college", "abroad"].map((item) => <option key={item} value={item}>{t(`educationHub.levels.${item}`)}</option>)}
          </Select>
        </div>
        <p className="text-sm font-semibold text-slate-700" aria-live="polite">{t("educationHub.finderResults", { count: results.length })}</p>
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        {results.map((item) => (
          <Card key={item.name} className="flex flex-col p-4 sm:p-5">
            <h3 className="font-bold text-forest-900">{item.name}</h3>
            <p className="mt-1 flex-1 text-sm leading-6 text-slate-700">{item.use}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {item.groups.map((value) => <Badge key={value} variant="amber">{value}</Badge>)}
              {item.levels.map((value) => <Badge key={value} variant="blue">{t(`educationHub.levels.${value}`)}</Badge>)}
            </div>
            <div className="mt-3"><OfficialLink link={item.link} /></div>
          </Card>
        ))}
      </div>
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
        <p>{SCHOLARSHIP_NOTE}</p>
        <Link to="/schemes" className="mt-2 inline-flex font-semibold text-amber-900 underline underline-offset-2">{t("educationHub.moreSchemes")} →</Link>
      </div>
    </div>
  );
}

/* ---------------- Competitive exams ---------------- */

function ExamsPanel() {
  const { t } = useTranslation();
  return (
    <div className="space-y-4">
      <SectionTitle sub="అల్లూరి జిల్లాలోని నిరుద్యోగ యువతకు పోటీ పరీక్షల ప్రిపరేషన్.">Competitive Exams – పోటీ పరీక్షల శిక్షణ</SectionTitle>
      <Card className="p-4 sm:p-5">
        <h3 className="mb-3 text-sm font-bold text-forest-900">{t("educationHub.examFeatures")}</h3>
        <div className="grid gap-2 sm:grid-cols-3">
          {["official", "ai", "soon"].map((where) => (
            <div key={where} className="rounded-xl bg-slate-50 p-3">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{t(`educationHub.where.${where}`)}</p>
              <ul className="mt-1 space-y-0.5 text-sm text-slate-800">
                {EXAM_FEATURES.filter((feature) => feature.where === where).map((feature) => <li key={feature.title}>• {feature.title}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </Card>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {EXAMS.map((exam) => (
          <Card key={exam.name} className="flex flex-col p-4 sm:p-5">
            <h3 className="text-lg font-bold text-forest-900">{exam.name}</h3>
            <p className="mt-1 flex-1 text-sm text-slate-700">{exam.content}</p>
            {exam.note && <p className="mt-1 text-xs text-slate-600">{exam.note}</p>}
            <div className="mt-3 flex flex-wrap gap-2"><OfficialLink link={exam.link} /><AskLink to={examQuestion(exam)} /></div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Digital skills ---------------- */

function SkillsPanel() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <SectionTitle sub="గ్రామీణ యువతకు ఉద్యోగాలు పొందడానికి అవసరమైన డిజిటల్ నైపుణ్యాలు.">Digital Skills & Computer Learning</SectionTitle>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {SKILL_TRACKS.map((track) => (
          <Card key={track.category} className="flex flex-col p-4 sm:p-5">
            <h3 className="font-bold text-forest-900">{track.category}</h3>
            <p className="mt-1 flex-1 text-sm text-slate-700">{track.courses}</p>
            {track.note && <p className="mt-1 text-xs font-semibold text-rose-700">{track.note}</p>}
            <div className="mt-3"><AskLink to={skillQuestion(track)} label={t("educationHub.learnWithAi")} /></div>
          </Card>
        ))}
      </div>
      <Card className="p-4 sm:p-5">
        <h3 className="mb-2 text-sm font-bold text-forest-900">{t("educationHub.eachCourse")}</h3>
        <ChipList items={SKILL_COURSE_FEATURES} />
        <p className="mt-3 text-xs text-slate-600">{t("educationHub.coursesNote")}</p>
      </Card>
      <div>
        <h3 className="mb-3 text-lg font-bold text-forest-900">{t("educationHub.platforms")}</h3>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {LEARNING_PLATFORMS.map((platform) => (
            <Card key={platform.name} className="flex flex-col p-4 sm:p-5">
              <h4 className="font-bold text-slate-900">{platform.name}</h4>
              <p className="mt-1 flex-1 text-sm leading-6 text-slate-700">{platform.body}</p>
              <div className="mt-3"><OfficialLink link={{ label: platform.name, url: platform.url }} /></div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Tribal education ---------------- */

function TribalPanel({ onOpen }) {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <SectionTitle sub="Alluri Mitra AI Education Hub లో ప్రత్యేక విభాగం.">Tribal Education – గిరిజన విద్య</SectionTitle>
      <div className="grid gap-4 md:grid-cols-2">
        {TRIBAL_ITEMS.map((item, index) => (
          <Card key={item.title} className="flex gap-3 p-4 sm:p-5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-emerald-100 text-sm font-bold text-emerald-800" aria-hidden="true">{index + 1}</span>
            <div className="min-w-0 flex-1">
              <h3 className="font-bold text-forest-900">{item.title}</h3>
              <p className="mt-1 text-sm leading-6 text-slate-700">{item.body}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <OfficialLink link={item.link} />
                {item.tab && <button type="button" onClick={() => onOpen(item.tab)} className={linkClass}>{t(`educationHub.tabs.${item.tab}`)} →</button>}
                {item.to && <Link to={item.to} className={linkClass}><Library size={15} aria-hidden="true" />{t("educationHub.offlineLibrary")}</Link>}
              </div>
            </div>
          </Card>
        ))}
      </div>
      <Card className="space-y-3 border-emerald-200 bg-emerald-50/60">
        <h3 className="font-bold text-forest-900">{t("educationHub.schoolFields")}</h3>
        <ChipList items={TRIBAL_SCHOOL_FIELDS} />
        <p className="text-sm text-slate-700">{t("educationHub.schoolFieldsNote")}</p>
        <button type="button" onClick={() => onOpen("institutions")} className={linkClass}><School size={15} aria-hidden="true" />{t("educationHub.tabs.institutions")} →</button>
        <p className="text-sm font-semibold text-emerald-900">{TRIBAL_HELP}</p>
      </Card>
    </div>
  );
}

/* ---------------- Career guidance ---------------- */

function CareerPanel({ onOpen }) {
  const { t } = useTranslation();
  const [stage, setStage] = useState(CAREER_STAGES[0].key);
  const current = CAREER_STAGES.find((entry) => entry.key === stage);
  return (
    <div className="space-y-6">
      <SectionTitle sub="విద్య పూర్తిచేసిన తరువాత ఏం చేయాలో తెలియని విద్యార్థుల కోసం.">Career Guidance – ఉద్యోగ మార్గదర్శకం</SectionTitle>
      <Card className="space-y-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label={t("educationHub.careerPaths")}>
          {CAREER_STAGES.map((entry) => (
            <button key={entry.key} type="button" aria-pressed={stage === entry.key} onClick={() => setStage(entry.key)}
              className={`min-h-10 rounded-xl px-4 text-sm font-semibold ${stage === entry.key ? "bg-teal-700 text-white" : "border border-slate-200 bg-white text-slate-700 hover:bg-teal-50"}`}>
              {entry.title}
            </button>
          ))}
        </div>
        <ul className="grid gap-2 sm:grid-cols-2" aria-live="polite">
          {current.options.map((option) => <li key={option} className="rounded-xl border border-teal-100 bg-teal-50 px-3 py-2 text-sm text-teal-950">{option}</li>)}
        </ul>
        <AskLink to={careerQuestion(`${current.title} – అల్లూరి జిల్లా గిరిజన విద్యార్థికి సరిపోయే కెరీర్ మార్గాలను తెలుగులో వివరించండి.`)} />
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {CAREER_RESOURCES.map((item) => (
          <Card key={item.title} className="flex flex-col p-4">
            <h3 className="font-bold text-forest-900">{item.title}</h3>
            <p className="mt-1 flex-1 text-sm leading-6 text-slate-700">{item.body}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <OfficialLink link={item.link} />
              <AskLink to={item.ask} />
              {item.tab && <button type="button" onClick={() => onOpen(item.tab)} className={linkClass}>{t(`educationHub.tabs.${item.tab}`)} →</button>}
            </div>
          </Card>
        ))}
      </div>

      <Card className="border-violet-200 bg-violet-50/50">
        <h3 className="flex items-center gap-2 text-lg font-bold text-violet-950"><Bot size={20} aria-hidden="true" />Alluri AI Career Assistant</h3>
        <div className="mt-4 space-y-3">
          <div className="ml-auto max-w-xl rounded-2xl rounded-br-sm bg-forest-700 p-3 text-sm text-white">
            <p className="text-xs font-bold text-forest-100">{t("educationHub.studentQuestion")}</p>
            <p className="mt-1">{CAREER_EXAMPLE.question}</p>
          </div>
          <div className="max-w-xl rounded-2xl rounded-bl-sm border border-violet-200 bg-white p-3 text-sm text-slate-800">
            <p className="text-xs font-bold text-violet-700">{t("educationHub.aiAssistant")}</p>
            <p className="mt-1">{CAREER_EXAMPLE.intro}</p>
            <ul className="mt-1 list-disc pl-5">{CAREER_EXAMPLE.points.map((point) => <li key={point}>{point}</li>)}</ul>
            <p className="mt-1">{CAREER_EXAMPLE.outro}</p>
          </div>
        </div>
        <div className="mt-4"><AskLink to={careerQuestion(CAREER_EXAMPLE.question)} label={t("educationHub.tryQuestion")} /></div>
      </Card>
    </div>
  );
}

/* ---------------- Page ---------------- */

export default function EducationHubPage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get("tab") || "overview";
  const tab = TABS.some((entry) => entry.key === requested) ? requested : "overview";
  const open = (key) => {
    setSearchParams(key === "overview" ? {} : { tab: key }, { replace: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="w-full space-y-6">
      <header className="grid overflow-hidden rounded-3xl bg-gradient-to-br from-cyan-700 via-sky-700 to-indigo-700 text-white shadow-soft md:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="p-5 sm:p-7">
          <div className="flex items-start gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white text-sky-700 shadow-card"><GraduationCap size={30} aria-hidden="true" /></span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("educationHub.title")}</h1>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-sky-50 sm:text-base">{HUB_INTRO}</p>
            </div>
          </div>
        </div>
        <img src="/images/services/education.webp" alt={t("educationHub.photoAlt")} width="640" height="400" className="hidden h-full w-full object-cover md:block" />
      </header>

      <ScrollableTabs
        tabs={TABS.map((entry) => ({ ...entry, label: t(`educationHub.tabs.${entry.key}`) }))}
        value={tab}
        onChange={open}
        label={t("educationHub.title")}
        scrollLeftLabel={t("educationHub.scrollLeft")}
        scrollRightLabel={t("educationHub.scrollRight")}
      />

      <section role="tabpanel" aria-label={t(`educationHub.tabs.${tab}`)}>
        {tab === "overview" && <OverviewPanel onOpen={open} />}
        {tab === "school" && <SchoolPanel />}
        {tab === "higher" && <HigherPanel />}
        {tab === "scholarships" && <ScholarshipsPanel />}
        {tab === "exams" && <ExamsPanel />}
        {tab === "skills" && <SkillsPanel />}
        {tab === "tribal" && <TribalPanel onOpen={open} />}
        {tab === "career" && <CareerPanel onOpen={open} />}
        {tab === "institutions" && <ContentPage resource="education" showHeader={false} />}
      </section>

      <p className="text-xs leading-5 text-slate-500">
        {t("educationHub.disclaimer")}{" "}
        {t("educationHub.photoCredits")}: {t("educationHub.headerPhoto")} – Wise Droid,{" "}
        <a href="https://commons.wikimedia.org/wiki/File:Activity-based_Learning.jpg" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">CC BY-SA 4.0</a>
        {HUB_SECTIONS.map((section) => (
          <span key={section.key}>
            ; {section.title} – {section.photo.credit.author},{" "}
            <a href={section.photo.credit.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{section.photo.credit.license}</a>
          </span>
        ))}
        {" "}(Wikimedia Commons).
      </p>
    </div>
  );
}

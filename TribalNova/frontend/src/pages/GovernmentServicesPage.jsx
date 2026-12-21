import {
  BriefcaseBusiness,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  ExternalLink,
  FileBadge,
  Fingerprint,
  FolderOpen,
  Globe,
  Info,
  Landmark,
  LandPlot,
  LayoutDashboard,
  MapPinned,
  MessageSquareWarning,
  Phone,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router-dom";
import Card from "../components/ui/Card";
import ScrollableTabs from "../components/ui/ScrollableTabs";
import {
  CERTIFICATES,
  CERTIFICATE_FIELD_NOTE,
  DISTRICT_DEPARTMENTS,
  DISTRICT_STATS,
  EMERGENCY_NUMBERS,
  EMPLOYMENT_SERVICES,
  GRIEVANCE_AFTER,
  GRIEVANCE_CATEGORIES,
  GRIEVANCE_FORM_FIELDS,
  HEADER_PHOTO,
  IDENTITY_SERVICES,
  LAND_NOTE,
  LAND_SERVICES,
  OFFICIAL_PORTALS,
  PANCHAYAT_SERVICES,
  POLICE_SERVICES,
  PORTALS,
  RATION_DOCUMENTS,
  RATION_PROCESS,
  RATION_SERVICES,
  SECTION_QUESTIONS,
  SERVICES_INTRO,
  SERVICE_SECTIONS,
  UTILITY_SERVICES,
} from "../data/governmentServices";
import ContentPage from "./ContentPage";

// Static class strings so Tailwind keeps every colour.
const TABS = [
  { key: "overview", icon: LayoutDashboard, idle: "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-800 hover:bg-fuchsia-100", active: "border-fuchsia-600 bg-fuchsia-600 text-white shadow-md shadow-fuchsia-600/30" },
  { key: "certificates", icon: FileBadge, idle: "border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100", active: "border-sky-700 bg-sky-700 text-white shadow-md shadow-sky-700/30" },
  { key: "identity", icon: Fingerprint, idle: "border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100", active: "border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-600/30" },
  { key: "ration", icon: ShoppingBasket, idle: "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100", active: "border-amber-700 bg-amber-700 text-white shadow-md shadow-amber-700/30" },
  { key: "panchayat", icon: Landmark, idle: "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100", active: "border-emerald-700 bg-emerald-700 text-white shadow-md shadow-emerald-700/30" },
  { key: "land", icon: LandPlot, idle: "border-lime-200 bg-lime-50 text-lime-800 hover:bg-lime-100", active: "border-lime-700 bg-lime-700 text-white shadow-md shadow-lime-700/30" },
  { key: "utility", icon: Zap, idle: "border-orange-200 bg-orange-50 text-orange-800 hover:bg-orange-100", active: "border-orange-700 bg-orange-700 text-white shadow-md shadow-orange-700/30" },
  { key: "employment", icon: BriefcaseBusiness, idle: "border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100", active: "border-teal-700 bg-teal-700 text-white shadow-md shadow-teal-700/30" },
  { key: "police", icon: ShieldCheck, idle: "border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100", active: "border-blue-700 bg-blue-700 text-white shadow-md shadow-blue-700/30" },
  { key: "grievance", icon: MessageSquareWarning, idle: "border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100", active: "border-rose-600 bg-rose-600 text-white shadow-md shadow-rose-600/30" },
  { key: "district", icon: MapPinned, idle: "border-cyan-200 bg-cyan-50 text-cyan-800 hover:bg-cyan-100", active: "border-cyan-700 bg-cyan-700 text-white shadow-md shadow-cyan-700/30" },
  { key: "portals", icon: Globe, idle: "border-violet-200 bg-violet-50 text-violet-800 hover:bg-violet-100", active: "border-violet-600 bg-violet-600 text-white shadow-md shadow-violet-600/30" },
  { key: "records", icon: FolderOpen, idle: "border-slate-300 bg-white text-slate-700 hover:bg-slate-100", active: "border-slate-700 bg-slate-700 text-white shadow-md shadow-slate-700/30" },
];

const sectionStyles = {
  certificates: { icon: FileBadge, box: "bg-sky-600", card: "border-sky-200 bg-sky-50" },
  identity: { icon: Fingerprint, box: "bg-indigo-600", card: "border-indigo-200 bg-indigo-50" },
  ration: { icon: ShoppingBasket, box: "bg-amber-600", card: "border-amber-200 bg-amber-50" },
  panchayat: { icon: Landmark, box: "bg-emerald-600", card: "border-emerald-200 bg-emerald-50" },
  land: { icon: LandPlot, box: "bg-lime-700", card: "border-lime-200 bg-lime-50" },
  utility: { icon: Zap, box: "bg-orange-600", card: "border-orange-200 bg-orange-50" },
  employment: { icon: BriefcaseBusiness, box: "bg-teal-600", card: "border-teal-200 bg-teal-50" },
  police: { icon: ShieldCheck, box: "bg-blue-700", card: "border-blue-200 bg-blue-50" },
  grievance: { icon: MessageSquareWarning, box: "bg-rose-600", card: "border-rose-200 bg-rose-50" },
  district: { icon: MapPinned, box: "bg-cyan-700", card: "border-cyan-200 bg-cyan-50" },
  portals: { icon: Globe, box: "bg-violet-600", card: "border-violet-200 bg-violet-50" },
};

const linkClass = "inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-forest-200 bg-white px-3 text-sm font-semibold text-forest-800 hover:bg-forest-50";
const askClass = "inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-violet-600 px-3 text-sm font-semibold text-white hover:bg-violet-700";
const complaintClass = "inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-rose-600 px-3 text-sm font-semibold text-white hover:bg-rose-700";

const complaintLink = ({ category, title }) =>
  `/complaints?${new URLSearchParams({ category, title }).toString()}`;

function OfficialLink({ link, compact = false }) {
  if (!link) return null;
  return (
    <a href={link.url} target="_blank" rel="noopener noreferrer" className={compact ? "inline-flex items-center gap-1 text-sm font-semibold text-forest-700 underline-offset-2 hover:underline" : linkClass}>
      <ExternalLink size={compact ? 13 : 15} aria-hidden="true" />{link.label}
    </a>
  );
}

function AskLink({ to }) {
  const { t } = useTranslation();
  if (!to) return null;
  return <Link to={to} className={askClass}><Sparkles size={15} aria-hidden="true" />{t("govServices.askAi")}</Link>;
}

function SectionTitle({ children, sub }) {
  return (
    <div>
      <h2 className="text-xl font-bold text-forest-900">{children}</h2>
      {sub && <p className="mt-1 text-sm leading-6 text-slate-600">{sub}</p>}
    </div>
  );
}

function PanelHeader({ sectionKey, children }) {
  const section = SERVICE_SECTIONS.find((entry) => entry.key === sectionKey);
  const style = sectionStyles[sectionKey];
  const Icon = style.icon;
  return (
    <div className={`flex flex-col gap-4 overflow-hidden rounded-3xl border sm:flex-row sm:items-center ${style.card}`}>
      {section.photo && (
        <img src={section.photo.src} alt={section.photo.alt} width="640" height="400" className="aspect-[16/9] w-full object-cover sm:aspect-auto sm:h-full sm:max-h-44 sm:w-64" />
      )}
      <div className={`flex-1 p-5 ${section.photo ? "sm:pl-0" : ""}`}>
        <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white ${style.box}`} aria-hidden="true"><Icon size={19} /></span>
          {section.title} – {section.telugu}
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-700">{section.summary}</p>
        {children && <div className="mt-3 flex flex-wrap gap-2">{children}</div>}
      </div>
    </div>
  );
}

function ServiceGrid({ items, render }) {
  return <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{items.map(render)}</div>;
}

function ServiceItem({ name, telugu, detail, children }) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4">
      <p className="font-bold text-slate-900">{name}</p>
      {telugu && <p className="-mt-1 text-xs font-semibold text-slate-600">{telugu}</p>}
      {detail && <p className="text-sm leading-6 text-slate-700">{detail}</p>}
      {children && <div className="mt-auto flex flex-wrap gap-2 pt-1">{children}</div>}
    </div>
  );
}

function SimpleTable({ head, rows }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200">
      <table className="w-full min-w-[32rem] border-collapse text-sm">
        <thead>
          <tr className="bg-slate-50 text-left text-slate-900">
            {head.map((cell) => <th key={cell} scope="col" className="px-4 py-3 font-bold">{cell}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className="border-t border-slate-200 bg-white align-top">
              {row.map((cell, cellIndex) => <td key={cellIndex} className="px-4 py-3 text-slate-700">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BulletList({ items, ordered = false }) {
  const List = ordered ? "ol" : "ul";
  return (
    <List className={`mt-1 space-y-1 pl-5 text-sm leading-6 text-slate-700 ${ordered ? "list-decimal" : "list-disc"}`}>
      {items.map((item) => <li key={item}>{item}</li>)}
    </List>
  );
}

/* ---------------- Overview ---------------- */

function OverviewPanel({ onOpen }) {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <Card>
        <SectionTitle sub={t("govServices.mainSectionsSub")}>{t("govServices.mainSections")}</SectionTitle>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {SERVICE_SECTIONS.map((section) => {
            const style = sectionStyles[section.key];
            const Icon = style.icon;
            return (
              <button key={section.key} type="button" onClick={() => onOpen(section.key)} className={`group flex flex-col items-start gap-2 overflow-hidden rounded-2xl border text-left transition hover:-translate-y-0.5 hover:shadow-card ${section.photo ? "pb-4" : "p-4"} ${style.card}`}>
                {section.photo ? (
                  <span className="relative block w-full">
                    <span className="block overflow-hidden">
                      <img src={section.photo.src} alt={section.photo.alt} loading="lazy" decoding="async" width="640" height="400" className="aspect-[16/9] w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    </span>
                    <span className={`absolute -bottom-5 left-4 grid h-10 w-10 place-items-center rounded-xl text-white shadow-card ring-2 ring-white ${style.box}`} aria-hidden="true"><Icon size={20} /></span>
                  </span>
                ) : (
                  <span className={`grid h-10 w-10 place-items-center rounded-xl text-white ${style.box}`} aria-hidden="true"><Icon size={20} /></span>
                )}
                <span className={`font-bold text-slate-900 ${section.photo ? "mt-5 px-4" : ""}`}>{section.title}</span>
                <span className={`text-xs font-semibold text-slate-600 ${section.photo ? "px-4" : ""}`}>{section.telugu}</span>
                <span className={`text-sm leading-6 text-slate-700 ${section.photo ? "px-4" : ""}`}>{section.summary}</span>
              </button>
            );
          })}
        </div>
      </Card>

      <Card className="border-rose-200 bg-gradient-to-br from-rose-50 to-white">
        <SectionTitle sub={t("govServices.emergencySub")}>{t("govServices.emergency")}</SectionTitle>
        <EmergencyNumbers />
      </Card>
    </div>
  );
}

function EmergencyNumbers() {
  const { t } = useTranslation();
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {EMERGENCY_NUMBERS.map((entry) => (
        <a key={entry.number} href={`tel:${entry.number}`} className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-white p-4 hover:bg-rose-50" aria-label={`${t("govServices.call")} ${entry.number} – ${entry.label}`}>
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-rose-600 text-white" aria-hidden="true"><Phone size={20} /></span>
          <span>
            <span className="block text-xl font-bold tabular-nums text-rose-700">{entry.number}</span>
            <span className="block text-sm font-semibold text-slate-800">{entry.label}</span>
            <span className="block text-xs text-slate-600">{entry.telugu}</span>
          </span>
        </a>
      ))}
    </div>
  );
}

/* ---------------- Certificates ---------------- */

function CertificateCard({ certificate }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const field = (key) => t(`govServices.fields.${key}`);
  const panelId = `certificate-${certificate.key}`;
  return (
    <div className="rounded-2xl border border-sky-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-bold text-slate-900">{certificate.name}</p>
          <p className="text-xs font-semibold text-sky-800">{certificate.telugu}</p>
        </div>
        <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls={panelId} className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-xl border border-sky-200 bg-sky-50 px-3 text-sm font-semibold text-sky-800 hover:bg-sky-100">
          {open ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
          {open ? t("govServices.hideDetails") : t("govServices.showDetails")}
        </button>
      </div>
      <p className="mt-2 text-sm leading-6 text-slate-700">{certificate.description}</p>
      {open && (
        <dl id={panelId} className="mt-3 grid gap-3 border-t border-sky-100 pt-3">
          {[
            ["eligibility", <BulletList key="e" items={certificate.eligibility} />],
            ["documents", <BulletList key="d" items={certificate.documents} />],
            ["feeTime", <p key="f" className="mt-1 text-sm leading-6 text-slate-700">{CERTIFICATE_FIELD_NOTE}</p>],
            ["process", <BulletList key="p" items={certificate.process} ordered />],
            ["website", <div key="w" className="mt-1"><OfficialLink link={certificate.website} compact /></div>],
            ["tracking", <p key="t" className="mt-1 text-sm leading-6 text-slate-700">{certificate.tracking}</p>],
          ].map(([key, content]) => (
            <div key={key}>
              <dt className="text-sm font-bold text-forest-900">{field(key)}</dt>
              <dd>{content}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

function CertificatesPanel() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <PanelHeader sectionKey="certificates">
        <OfficialLink link={PORTALS.apSeva} />
        <OfficialLink link={PORTALS.meeseva} />
        <AskLink to={SECTION_QUESTIONS.certificates} />
      </PanelHeader>
      <Card>
        <SectionTitle sub={t("govServices.certificatesSub")}>{t("govServices.certificateList")}</SectionTitle>
        <div className="mt-4">
          <SimpleTable head={[t("govServices.certificate"), t("govServices.use")]} rows={CERTIFICATES.map((item) => [<span key="n" className="font-semibold text-slate-900">{item.name}</span>, item.telugu])} />
        </div>
      </Card>
      <div className="grid gap-3 lg:grid-cols-2">
        {CERTIFICATES.map((certificate) => <CertificateCard key={certificate.key} certificate={certificate} />)}
      </div>
    </div>
  );
}

/* ---------------- Simple list panels ---------------- */

function IdentityPanel() {
  return (
    <div className="space-y-6">
      <PanelHeader sectionKey="identity"><AskLink to={SECTION_QUESTIONS.identity} /></PanelHeader>
      <ServiceGrid items={IDENTITY_SERVICES} render={(item) => (
        <ServiceItem key={item.name} name={item.name} detail={item.detail}><OfficialLink link={item.link} compact /></ServiceItem>
      )} />
    </div>
  );
}

function RationPanel() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <PanelHeader sectionKey="ration">
        <OfficialLink link={PORTALS.epds} />
        <AskLink to={SECTION_QUESTIONS.ration} />
        <Link to={complaintLink({ category: "other", title: "రేషన్ అందలేదు" })} className={complaintClass}><ClipboardList size={15} aria-hidden="true" />{t("govServices.rationComplaint")}</Link>
      </PanelHeader>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card>
          <SectionTitle>{t("govServices.availableServices")}</SectionTitle>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {RATION_SERVICES.map((item) => <li key={item} className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">{item}</li>)}
          </ul>
        </Card>
        <Card>
          <SectionTitle>{t("govServices.fields.documents")}</SectionTitle>
          <BulletList items={RATION_DOCUMENTS} />
          <p className="mt-4 flex gap-2 rounded-xl bg-amber-50 p-3 text-sm leading-6 text-amber-950"><Info size={17} className="mt-0.5 shrink-0" aria-hidden="true" />{RATION_PROCESS}</p>
        </Card>
      </div>
    </div>
  );
}

function PanchayatPanel() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <PanelHeader sectionKey="panchayat"><AskLink to={SECTION_QUESTIONS.panchayat} /></PanelHeader>
      <div className="flex gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-950">
        <MessageSquareWarning size={20} className="mt-0.5 shrink-0 text-emerald-700" aria-hidden="true" />
        <p><span className="font-bold">{t("govServices.photoComplaintTitle")}</span> {t("govServices.photoComplaintBody")}</p>
      </div>
      <ServiceGrid items={PANCHAYAT_SERVICES} render={(item) => (
        <ServiceItem key={item.name} name={item.name} telugu={item.telugu} detail={item.where && `${t("govServices.where")}: ${item.where}`}>
          {item.complaint && <Link to={complaintLink(item.complaint)} className={complaintClass}><ClipboardList size={15} aria-hidden="true" />{t("govServices.reportWithPhoto")}</Link>}
          {item.link && <OfficialLink link={item.link} compact />}
          {item.to && <Link to={item.to} className="text-sm font-semibold text-forest-700 underline-offset-2 hover:underline">{t("govServices.open")} →</Link>}
        </ServiceItem>
      )} />
    </div>
  );
}

function LandPanel() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <PanelHeader sectionKey="land">
        <OfficialLink link={PORTALS.meebhoomi} />
        <OfficialLink link={PORTALS.registration} />
        <OfficialLink link={PORTALS.meeseva} />
        <AskLink to={SECTION_QUESTIONS.land} />
      </PanelHeader>
      <Card>
        <SimpleTable
          head={[t("govServices.service"), t("govServices.use"), t("govServices.fields.website")]}
          rows={LAND_SERVICES.map((item) => [<span key="n" className="font-semibold text-slate-900">{item.name}</span>, item.use, <OfficialLink key="l" link={item.link} compact />])}
        />
        <p className="mt-4 flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-950"><Info size={17} className="mt-0.5 shrink-0" aria-hidden="true" />{LAND_NOTE}</p>
      </Card>
    </div>
  );
}

function UtilityPanel() {
  return (
    <div className="space-y-6">
      <PanelHeader sectionKey="utility">
        <OfficialLink link={PORTALS.apepdcl} />
        <OfficialLink link={PORTALS.mylpg} />
        <OfficialLink link={PORTALS.bbps} />
        <AskLink to={SECTION_QUESTIONS.utility} />
      </PanelHeader>
      <ServiceGrid items={UTILITY_SERVICES} render={(item) => (
        <ServiceItem key={item.name} name={item.name} detail={item.detail}><OfficialLink link={item.link} compact /></ServiceItem>
      )} />
    </div>
  );
}

function EmploymentPanel() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <PanelHeader sectionKey="employment">
        <OfficialLink link={PORTALS.ncs} />
        <OfficialLink link={PORTALS.apssdc} />
        <AskLink to={SECTION_QUESTIONS.employment} />
      </PanelHeader>
      <ServiceGrid items={EMPLOYMENT_SERVICES} render={(item) => (
        <ServiceItem key={item.name} name={item.name} detail={item.detail}>
          <OfficialLink link={item.link} compact />
          {item.ask && <Link to={item.ask} className={askClass}><Sparkles size={15} aria-hidden="true" />{t("govServices.askAi")}</Link>}
          {item.to && <Link to={item.to} className="text-sm font-semibold text-forest-700 underline-offset-2 hover:underline">{t("govServices.open")} →</Link>}
        </ServiceItem>
      )} />
    </div>
  );
}

function PolicePanel() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <PanelHeader sectionKey="police">
        <OfficialLink link={PORTALS.apPolice} />
        <OfficialLink link={PORTALS.cybercrime} />
        <AskLink to={SECTION_QUESTIONS.police} />
      </PanelHeader>
      <Card className="border-rose-200 bg-gradient-to-br from-rose-50 to-white">
        <SectionTitle sub={t("govServices.emergencySub")}>{t("govServices.emergency")}</SectionTitle>
        <EmergencyNumbers />
      </Card>
      <ServiceGrid items={POLICE_SERVICES} render={(item) => (
        <ServiceItem key={item.name} name={item.name} detail={item.detail}><OfficialLink link={item.link} compact /></ServiceItem>
      )} />
    </div>
  );
}

/* ---------------- Grievance ---------------- */

function GrievancePanel() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <PanelHeader sectionKey="grievance">
        <Link to="/complaints" className={complaintClass}><ClipboardList size={15} aria-hidden="true" />{t("govServices.myComplaints")}</Link>
      </PanelHeader>
      <Card>
        <SectionTitle sub={t("govServices.categoriesSub")}>{t("govServices.categories")}</SectionTitle>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {GRIEVANCE_CATEGORIES.map((item, index) => (
            <Link key={item.key} to={complaintLink({ category: item.category, title: item.telugu })} className="group flex flex-col gap-1 rounded-2xl border border-rose-200 bg-rose-50 p-4 hover:bg-rose-100">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-rose-600 text-xs font-bold text-white" aria-hidden="true">{index + 1}</span>
              <span className="font-bold text-slate-900">{item.name}</span>
              <span className="text-xs font-semibold text-rose-800">{item.telugu}</span>
              <span className="mt-1 text-sm font-semibold text-rose-700 group-hover:underline">{t("govServices.fileComplaint")} →</span>
            </Link>
          ))}
        </div>
      </Card>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle>{t("govServices.formFields")}</SectionTitle>
          <BulletList items={GRIEVANCE_FORM_FIELDS} />
        </Card>
        <Card>
          <SectionTitle>{t("govServices.afterSubmit")}</SectionTitle>
          <BulletList items={GRIEVANCE_AFTER} />
        </Card>
      </div>
      <Card>
        <SectionTitle sub={t("govServices.otherGrievanceSub")}>{t("govServices.otherGrievance")}</SectionTitle>
        <div className="mt-4 flex flex-wrap gap-2">
          <OfficialLink link={PORTALS.districtGrievance} />
          <OfficialLink link={PORTALS.pgrs} />
          <OfficialLink link={PORTALS.cpgrams} />
        </div>
      </Card>
    </div>
  );
}

/* ---------------- District ---------------- */

function DistrictPanel() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <PanelHeader sectionKey="district">
        <OfficialLink link={PORTALS.district} />
        <OfficialLink link={PORTALS.districtServices} />
      </PanelHeader>
      <Card>
        <SectionTitle>{t("govServices.districtStats")}</SectionTitle>
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {DISTRICT_STATS.items.map((item) => (
            <div key={item.label} className="rounded-2xl border border-cyan-200 bg-cyan-50 p-4">
              <dt className="text-sm font-semibold text-cyan-900">{item.label}</dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums text-cyan-800">{item.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs text-slate-600">
          {t("govServices.statsSource", { date: DISTRICT_STATS.asOf })}{" "}
          <a href={DISTRICT_STATS.source.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-forest-700 underline underline-offset-2">{DISTRICT_STATS.source.label}</a>
        </p>
      </Card>
      <Card>
        <SectionTitle sub={t("govServices.departmentsSub")}>{t("govServices.departments")}</SectionTitle>
        <div className="mt-4">
          <SimpleTable
            head={[t("govServices.department"), t("govServices.services")]}
            rows={DISTRICT_DEPARTMENTS.map((item) => [
              <span key="d" className="font-semibold text-slate-900">{item.department}</span>,
              <span key="s">{item.services}{item.to && <> · <Link to={item.to} className="font-semibold text-forest-700 underline-offset-2 hover:underline">{t("govServices.open")} →</Link></>}</span>,
            ])}
          />
        </div>
      </Card>
      <Card>
        <SectionTitle sub={t("govServices.officersSub")}>{t("govServices.officers")}</SectionTitle>
        <div className="mt-4"><OfficialLink link={PORTALS.districtOfficers} /></div>
      </Card>
    </div>
  );
}

function PortalsPanel() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <PanelHeader sectionKey="portals" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {OFFICIAL_PORTALS.map(({ portal, use }) => (
          <a key={portal.url} href={portal.url} target="_blank" rel="noopener noreferrer" className="group flex flex-col gap-2 rounded-2xl border border-violet-200 bg-white p-4 hover:bg-violet-50">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-100 text-violet-700" aria-hidden="true"><Globe size={20} /></span>
            <span className="font-bold text-slate-900">{portal.label}</span>
            <span className="text-sm leading-6 text-slate-700">{use}</span>
            <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-violet-700 group-hover:underline">{t("govServices.visit")}<ExternalLink size={13} aria-hidden="true" /></span>
          </a>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Page ---------------- */

export default function GovernmentServicesPage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get("tab") || "overview";
  const tab = TABS.some((entry) => entry.key === requested) ? requested : "overview";
  const open = (key) => {
    setSearchParams(key === "overview" ? {} : { tab: key }, { replace: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const credits = [
    HEADER_PHOTO && { label: t("govServices.headerPhoto"), credit: HEADER_PHOTO.credit },
    ...SERVICE_SECTIONS.filter((section) => section.photo).map((section) => ({ label: section.title, credit: section.photo.credit })),
  ].filter(Boolean);

  return (
    <div className="w-full space-y-6">
      <header className="grid overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-teal-700 to-sky-800 text-white shadow-soft md:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="p-5 sm:p-7">
          <div className="flex items-start gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white text-emerald-700 shadow-card"><Landmark size={30} aria-hidden="true" /></span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("govServices.title")}</h1>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-emerald-50 sm:text-base">{SERVICES_INTRO}</p>
            </div>
          </div>
        </div>
        {HEADER_PHOTO && <img src={HEADER_PHOTO.src} alt={HEADER_PHOTO.alt} width="640" height="400" className="hidden h-full w-full object-cover md:block" />}
      </header>

      <ScrollableTabs
        tabs={TABS.map((entry) => ({ ...entry, label: t(`govServices.tabs.${entry.key}`) }))}
        value={tab}
        onChange={open}
        label={t("govServices.title")}
        scrollLeftLabel={t("govServices.scrollLeft")}
        scrollRightLabel={t("govServices.scrollRight")}
      />

      <section role="tabpanel" aria-label={t(`govServices.tabs.${tab}`)}>
        {tab === "overview" && <OverviewPanel onOpen={open} />}
        {tab === "certificates" && <CertificatesPanel />}
        {tab === "identity" && <IdentityPanel />}
        {tab === "ration" && <RationPanel />}
        {tab === "panchayat" && <PanchayatPanel />}
        {tab === "land" && <LandPanel />}
        {tab === "utility" && <UtilityPanel />}
        {tab === "employment" && <EmploymentPanel />}
        {tab === "police" && <PolicePanel />}
        {tab === "grievance" && <GrievancePanel />}
        {tab === "district" && <DistrictPanel />}
        {tab === "portals" && <PortalsPanel />}
        {tab === "records" && <ContentPage resource="services" showHeader={false} />}
      </section>

      <p className="text-xs leading-5 text-slate-500">
        {t("govServices.disclaimer")}
        {credits.length > 0 && (
          <>
            {" "}{t("govServices.photoCredits")}:{" "}
            {credits.map((entry, index) => (
              <span key={entry.label}>
                {index > 0 && "; "}{entry.label} – {entry.credit.author},{" "}
                <a href={entry.credit.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{entry.credit.license}</a>
              </span>
            ))}
            {" "}(Wikimedia Commons).
          </>
        )}
      </p>
    </div>
  );
}

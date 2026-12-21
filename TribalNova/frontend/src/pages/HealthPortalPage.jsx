import {
  Activity,
  Building2,
  CalendarCheck2,
  CalendarClock,
  CalendarPlus,
  CheckCircle2,
  ClipboardList,
  Copy,
  ExternalLink,
  FileHeart,
  HeartPulse,
  Hospital,
  LayoutDashboard,
  Mail,
  MapPin,
  MessageSquareText,
  PhoneCall,
  Plus,
  Printer,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  Stethoscope,
  Trash2,
  UserRound,
  Video,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import Skeleton from "../components/ui/Skeleton";
import { useToast } from "../components/ui/ToastProvider";
import { InfoChips, RatingBadge } from "../components/health/HealthFields";
import {
  BookingModal,
  ConsultationModal,
  PatientRecordsModal,
  RecordList,
  RecordModal,
  ReviewModal,
  WalkInModal,
} from "../components/health/HealthModals";
import { ApplicationsPanel, ProviderPanel } from "../components/health/ProviderPanels";
import {
  BLOOD_GROUPS,
  GENDERS,
  VISIT_MODES,
  doctorNameOf,
  formatDate,
  formatDateTime,
  isUpcoming,
  joinList,
  mapsLink,
  splitList,
  statusVariant,
  toDateInput,
  toLocale,
  todayInIndia,
} from "../components/health/healthUtils";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { healthPortalService } from "../services/healthPortalService";
import { getApiErrorMessage } from "../utils/apiError";
import ContentPage from "./ContentPage";

const healthTips = ["water", "ors", "vaccination", "mosquito", "pregnancy", "checkup"];

function initials(name) {
  return String(name || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

/* ---------------- Overview ---------------- */

function EmergencyStrip() {
  const { t } = useTranslation();
  const numbers = [
    { number: "108", label: t("healthPortal.emergency.ambulance"), primary: true },
    { number: "104", label: t("healthPortal.emergency.helpline") },
    { number: "112", label: t("healthPortal.emergency.emergency") },
  ];
  return (
    <section className="grid gap-4 rounded-3xl border border-rose-200 bg-gradient-to-br from-rose-50 to-white p-4 sm:p-5 lg:grid-cols-[1fr_auto] lg:items-center" aria-labelledby="health-emergency-title">
      <div>
        <h2 id="health-emergency-title" className="flex items-center gap-2 font-bold text-rose-800"><Activity size={18} aria-hidden="true" />{t("healthPortal.emergency.title")}</h2>
        <p className="mt-1 text-sm leading-6 text-slate-700">{t("healthPortal.emergency.description")}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {numbers.map(({ number, label, primary }) => (
          <a key={number} href={`tel:${number}`} className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-700 focus-visible:ring-offset-2 ${primary ? "bg-rose-700 text-white hover:bg-rose-800" : "border border-rose-300 bg-white text-rose-800 hover:bg-rose-100"}`}>
            <PhoneCall size={16} aria-hidden="true" />{label} · {number}
          </a>
        ))}
      </div>
    </section>
  );
}

function StatTile({ icon: Icon, label, value, tone }) {
  return (
    <div className={`rounded-3xl border p-4 shadow-card ${tone}`}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-slate-700">{label}</p>
        <Icon size={20} aria-hidden="true" />
      </div>
      <p className="mt-3 text-3xl font-bold tabular-nums text-forest-900">{value}</p>
    </div>
  );
}

function OverviewPanel({ dashboard, locale, onNavigate, upcoming }) {
  const { t } = useTranslation();
  const { notify } = useToast();
  const next = upcoming[0];
  const patientId = dashboard.patientProfile?.patientId;
  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(patientId);
      notify(t("healthPortal.overview.copied"), { type: "success" });
    } catch {
      notify(patientId, { type: "info" });
    }
  };
  const quickActions = [
    { key: "doctors", icon: Stethoscope, tone: "bg-sky-50 text-sky-700" },
    { key: "hospitals", icon: Hospital, tone: "bg-rose-50 text-rose-700" },
    { key: "appointments", icon: CalendarCheck2, tone: "bg-amber-50 text-amber-700" },
    { key: dashboard.mode === "patient" ? "records" : "provider", icon: dashboard.mode === "patient" ? FileHeart : ShieldCheck, tone: "bg-forest-50 text-forest-700" },
  ];

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile icon={CalendarClock} label={t("healthPortal.overview.upcoming")} value={upcoming.length} tone="border-amber-200 bg-amber-50 text-amber-700" />
        <StatTile icon={FileHeart} label={t("healthPortal.overview.records")} value={dashboard.records.length} tone="border-forest-200 bg-forest-50 text-forest-700" />
        <StatTile icon={Stethoscope} label={t("healthPortal.overview.doctors")} value={dashboard.doctors.length} tone="border-sky-200 bg-sky-50 text-sky-700" />
        <StatTile icon={Hospital} label={t("healthPortal.overview.hospitals")} value={dashboard.hospitals.length} tone="border-rose-200 bg-rose-50 text-rose-700" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Card className="bg-gradient-to-br from-forest-700 to-forest-900 text-white">
          <p className="text-sm font-semibold text-forest-100">{t("healthPortal.overview.patientCard")}</p>
          <p className="mt-2 font-mono text-2xl font-bold tracking-wide">{patientId}</p>
          <p className="mt-2 text-sm leading-6 text-forest-100">{t("healthPortal.overview.patientCardHelp")}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <span className="rounded-full bg-white/15 px-3 py-1">{t("healthPortal.profile.bloodGroup")}: {dashboard.patientProfile?.bloodGroup === "unknown" ? t("healthPortal.profile.unknown") : dashboard.patientProfile?.bloodGroup}</span>
            {dashboard.patientProfile?.allergies?.length > 0 && <span className="rounded-full bg-red-500/30 px-3 py-1">{t("healthPortal.profile.allergies")}: {joinList(dashboard.patientProfile.allergies)}</span>}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={copyId}><Copy size={16} aria-hidden="true" />{t("healthPortal.overview.copyId")}</Button>
            <Button size="sm" variant="secondary" onClick={() => onNavigate("profile")}><UserRound size={16} aria-hidden="true" />{t("healthPortal.overview.editProfile")}</Button>
          </div>
        </Card>

        <Card>
          <h2 className="flex items-center gap-2 text-lg font-bold text-forest-900"><CalendarClock size={20} aria-hidden="true" />{t("healthPortal.overview.nextAppointment")}</h2>
          {next ? (
            <div className="mt-4 rounded-2xl bg-amber-50 p-4">
              <p className="text-lg font-bold text-amber-900">{formatDateTime(next.startsAt, locale)}</p>
              <p className="mt-1 text-sm text-slate-700">{t("healthPortal.common.doctorPrefix")} {doctorNameOf(next.doctorId)} · {next.doctorId?.specialization}</p>
              <p className="text-sm text-slate-700">{next.hospitalId?.name}{dashboard.mode !== "patient" && next.patientId?.name ? ` · ${next.patientId.name}` : ""}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant={statusVariant[next.status]}>{t(`healthPortal.status.${next.status}`)}</Badge>
                <Badge variant="gray">{t(`healthPortal.visitModes.${next.visitMode}`)}</Badge>
              </div>
              <Button size="sm" variant="secondary" className="mt-4" onClick={() => onNavigate("appointments")}>{t("healthPortal.overview.viewAppointments")}</Button>
            </div>
          ) : (
            <EmptyState icon={CalendarPlus} title={t("healthPortal.overview.noUpcoming")} description={t("healthPortal.overview.noUpcomingHelp")}
              action={<Button onClick={() => onNavigate("doctors")}><Stethoscope size={18} aria-hidden="true" />{t("healthPortal.doctors.findDoctor")}</Button>} />
          )}
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {quickActions.map(({ key, icon: Icon, tone }) => (
          <button key={key} type="button" onClick={() => onNavigate(key)} className="flex min-h-24 flex-col items-start gap-2 rounded-3xl border border-slate-200 bg-white p-4 text-left shadow-card transition-colors hover:border-forest-300 hover:bg-forest-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600">
            <span className={`grid h-10 w-10 place-items-center rounded-2xl ${tone}`}><Icon size={20} aria-hidden="true" /></span>
            <span className="text-sm font-bold text-forest-900">{t(`healthPortal.tabs.${key}`)}</span>
          </button>
        ))}
      </div>

      <section aria-labelledby="health-tips-title">
        <h2 id="health-tips-title" className="flex items-center gap-2 text-lg font-bold text-forest-900"><HeartPulse size={20} className="text-rose-600" aria-hidden="true" />{t("healthPortal.tips.title")}</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {healthTips.map((tip) => (
            <li key={tip} className="rounded-2xl border border-rose-100 bg-white p-4">
              <p className="font-bold text-rose-800">{t(`healthPortal.tips.${tip}.title`)}</p>
              <p className="mt-1 text-sm leading-6 text-slate-700">{t(`healthPortal.tips.${tip}.body`)}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-slate-500">{t("healthPortal.tips.disclaimer")}</p>
      </section>
    </div>
  );
}

/* ---------------- Doctors ---------------- */

function DoctorCard({ doctor, onBook, showHospitals = true }) {
  const { t } = useTranslation();
  const hospitals = (doctor.hospitalIds || []).filter((hospital) => typeof hospital === "object");
  return (
    <Card className="flex flex-col">
      <div className="flex items-start gap-3">
        {doctor.avatarUrl ? (
          <img src={doctor.avatarUrl} alt="" className="h-14 w-14 shrink-0 rounded-2xl object-cover" />
        ) : (
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-sky-100 text-lg font-bold text-sky-800" aria-hidden="true">{initials(doctor.name)}</span>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold text-forest-900">{t("healthPortal.common.doctorPrefix")} {doctor.name}</h3>
          <p className="text-sm font-semibold text-sky-800">{doctor.specialization}</p>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <RatingBadge rating={doctor.rating} noRatingLabel={t("healthPortal.common.noRatings")} />
            {doctor.experienceYears > 0 && <span>{t("healthPortal.doctors.experience", { count: doctor.experienceYears })}</span>}
          </div>
        </div>
      </div>
      {doctor.qualifications?.length > 0 && <p className="mt-3 text-sm text-slate-700">{joinList(doctor.qualifications)}</p>}
      {doctor.bio && <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{doctor.bio}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {doctor.consultationModes?.map((mode) => (
          <Badge key={mode} variant={mode === "online" ? "blue" : "cream"}>{mode === "online" ? <Video size={13} className="mr-1" aria-hidden="true" /> : <Building2 size={13} className="mr-1" aria-hidden="true" />}{t(`healthPortal.visitModes.${mode}`)}</Badge>
        ))}
      </div>
      {doctor.languages?.length > 0 && <p className="mt-2 text-xs text-slate-600">{t("healthPortal.doctors.speaks")}: {joinList(doctor.languages)}</p>}
      {showHospitals && hospitals.length > 0 && <div className="mt-3"><InfoChips items={hospitals.map((hospital) => hospital.name)} tone="sky" /></div>}
      <div className="mt-auto pt-4">
        <Button className="w-full sm:w-auto" onClick={() => onBook(doctor)} disabled={!hospitals.length}><CalendarPlus size={18} aria-hidden="true" />{t("healthPortal.doctors.book")}</Button>
      </div>
    </Card>
  );
}

function DoctorsPanel({ doctors, onBook }) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [mode, setMode] = useState("");
  const specializations = useMemo(() => [...new Set(doctors.map((doctor) => doctor.specialization))].sort(), [doctors]);
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return doctors.filter((doctor) => {
      if (specialization && doctor.specialization !== specialization) return false;
      if (mode && !doctor.consultationModes?.includes(mode)) return false;
      if (!term) return true;
      const haystack = [doctor.name, doctor.specialization, ...(doctor.languages || []), ...(doctor.qualifications || []), ...(doctor.hospitalIds || []).map((hospital) => hospital?.name)].join(" ").toLowerCase();
      return haystack.includes(term);
    });
  }, [doctors, search, specialization, mode]);

  return (
    <div className="grid gap-5">
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
        <Input label={t("healthPortal.doctors.search")} placeholder={t("healthPortal.doctors.searchPlaceholder")} value={search} onChange={(event) => setSearch(event.target.value)} maxLength={100} />
        <Select label={t("healthPortal.doctors.specialization")} value={specialization} onChange={(event) => setSpecialization(event.target.value)}>
          <option value="">{t("healthPortal.common.all")}</option>
          {specializations.map((item) => <option key={item} value={item}>{item}</option>)}
        </Select>
        <Select label={t("healthPortal.booking.visitMode")} value={mode} onChange={(event) => setMode(event.target.value)}>
          <option value="">{t("healthPortal.common.all")}</option>
          {VISIT_MODES.map((item) => <option key={item} value={item}>{t(`healthPortal.visitModes.${item}`)}</option>)}
        </Select>
      </div>
      <p className="text-sm text-slate-600" aria-live="polite">{t("healthPortal.common.showing", { count: filtered.length })}</p>
      {filtered.length === 0 ? (
        <Card><EmptyState icon={Stethoscope} title={t(doctors.length ? "healthPortal.common.noMatches" : "healthPortal.doctors.empty")} description={t("healthPortal.doctors.emptyHelp")} /></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{filtered.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} onBook={onBook} />)}</div>
      )}
    </div>
  );
}

/* ---------------- Hospitals ---------------- */

function HospitalsPanel({ hospitals, doctors, onBook }) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return hospitals;
    return hospitals.filter((hospital) => [hospital.name, hospital.description, ...(hospital.departments || []), ...(hospital.facilities || []), ...(hospital.branches || []).flatMap((branch) => [branch.name, branch.address])].join(" ").toLowerCase().includes(term));
  }, [hospitals, search]);

  return (
    <div className="grid gap-5">
      <div className="sm:max-w-md">
        <Input label={t("healthPortal.hospitals.search")} placeholder={t("healthPortal.hospitals.searchPlaceholder")} value={search} onChange={(event) => setSearch(event.target.value)} maxLength={100} />
      </div>
      {filtered.length === 0 ? (
        <Card><EmptyState icon={Hospital} title={t(hospitals.length ? "healthPortal.common.noMatches" : "healthPortal.hospitals.empty")} description={t("healthPortal.hospitals.emptyHelp")} /></Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((hospital) => {
            const hospitalDoctors = doctors.filter((doctor) => doctor.hospitalIds?.some((entry) => (entry?._id || entry) === hospital.id));
            return (
              <Card key={hospital.id} className="flex flex-col gap-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="text-xl font-bold text-forest-900">{hospital.name}</h3>
                  <RatingBadge rating={hospital.rating} noRatingLabel={t("healthPortal.common.noRatings")} />
                </div>
                {hospital.description && <p className="text-sm leading-6 text-slate-700">{hospital.description}</p>}
                <div className="flex flex-wrap gap-2">
                  {hospital.contactPhone && <a href={`tel:${hospital.contactPhone}`} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-forest-50 px-3 text-sm font-semibold text-forest-800 hover:bg-forest-100"><PhoneCall size={16} aria-hidden="true" />{hospital.contactPhone}</a>}
                  {hospital.email && <a href={`mailto:${hospital.email}`} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-slate-50 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"><Mail size={16} aria-hidden="true" />{hospital.email}</a>}
                </div>
                {hospital.openingHours && <p className="flex items-center gap-2 text-sm text-slate-700"><CalendarClock size={16} className="text-slate-500" aria-hidden="true" />{hospital.openingHours}</p>}
                {hospital.departments?.length > 0 && <div><h4 className="mb-2 text-sm font-bold text-slate-800">{t("healthPortal.hospitals.departments")}</h4><InfoChips items={hospital.departments} tone="rose" /></div>}
                {hospital.facilities?.length > 0 && <div><h4 className="mb-2 text-sm font-bold text-slate-800">{t("healthPortal.hospitals.facilities")}</h4><InfoChips items={hospital.facilities} tone="green" /></div>}
                {hospital.infrastructure?.length > 0 && <div><h4 className="mb-2 text-sm font-bold text-slate-800">{t("healthPortal.hospitals.infrastructure")}</h4><InfoChips items={hospital.infrastructure} tone="sky" /></div>}
                {hospital.branches?.length > 0 && (
                  <div>
                    <h4 className="mb-2 text-sm font-bold text-slate-800">{t("healthPortal.hospitals.branches")}</h4>
                    <ul className="space-y-2">
                      {hospital.branches.map((branch, index) => (
                        <li key={`${hospital.id}-branch-${index}`} className="rounded-xl bg-slate-50 p-3 text-sm">
                          <p className="font-semibold text-slate-900">{branch.name}</p>
                          <p className="mt-1 flex items-start gap-1.5 text-slate-700"><MapPin size={15} className="mt-0.5 shrink-0 text-rose-700" aria-hidden="true" />{branch.address}</p>
                          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                            {branch.contactPhone && <a className="font-semibold text-forest-800 underline" href={`tel:${branch.contactPhone}`}>{branch.contactPhone}</a>}
                            {branch.openingHours && <span className="text-slate-600">{branch.openingHours}</span>}
                            <a className="font-semibold text-forest-800 underline" href={mapsLink(branch.name, branch.address)} target="_blank" rel="noopener noreferrer">{t("healthPortal.hospitals.directions")}<ExternalLink size={12} className="ml-1 inline" aria-hidden="true" /></a>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div>
                  <h4 className="mb-2 text-sm font-bold text-slate-800">{t("healthPortal.hospitals.doctorsHere", { count: hospitalDoctors.length })}</h4>
                  {hospitalDoctors.length === 0 ? <p className="text-sm text-slate-500">{t("healthPortal.hospitals.noDoctors")}</p> : (
                    <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
                      {hospitalDoctors.map((doctor) => (
                        <li key={doctor.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
                          <div>
                            <p className="font-semibold text-slate-900">{t("healthPortal.common.doctorPrefix")} {doctor.name}</p>
                            <p className="text-xs text-slate-600">{doctor.specialization}</p>
                          </div>
                          <Button size="sm" onClick={() => onBook(doctor, hospital.id)}><CalendarPlus size={16} aria-hidden="true" />{t("healthPortal.doctors.book")}</Button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------------- Appointments ---------------- */

function AppointmentsPanel({ dashboard, locale, userId, onRefresh, onReschedule, onConsult, onReview, onAddRecord, onViewHistory, onWalkIn, reviewedIds }) {
  const { t } = useTranslation();
  const { notify } = useToast();
  const [filter, setFilter] = useState("upcoming");
  const [busy, setBusy] = useState("");
  const isProviderMode = dashboard.mode !== "patient";

  const list = useMemo(() => {
    const items = dashboard.appointments;
    if (filter === "upcoming") return items.filter(isUpcoming).sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
    if (filter === "past") return items.filter((item) => !isUpcoming(item));
    return items;
  }, [dashboard.appointments, filter]);

  const changeStatus = async (appointment, status) => {
    if ((status === "cancelled" || status === "rejected") && !window.confirm(t(`healthPortal.appointments.confirm.${status}`))) return;
    setBusy(`${appointment._id}:${status}`);
    try {
      await healthPortalService.updateAppointment(appointment._id, { status });
      notify(t(`healthPortal.appointments.updated.${status}`), { type: "success" });
      onRefresh();
    } catch (requestError) {
      notify(getApiErrorMessage(requestError, t("healthPortal.common.saveError")), { type: "error" });
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="grid gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2" role="tablist" aria-label={t("healthPortal.tabs.appointments")}>
          {["upcoming", "past", "all"].map((key) => (
            <button key={key} type="button" role="tab" aria-selected={filter === key} onClick={() => setFilter(key)} className={`min-h-10 rounded-xl px-4 text-sm font-semibold ${filter === key ? "bg-forest-700 text-white" : "border border-slate-200 bg-white text-slate-700 hover:bg-forest-50"}`}>
              {t(`healthPortal.appointments.filters.${key}`)}
            </button>
          ))}
        </div>
        {isProviderMode && <Button onClick={onWalkIn}><Plus size={18} aria-hidden="true" />{t("healthPortal.walkIn.title")}</Button>}
      </div>

      {list.length === 0 ? (
        <Card><EmptyState icon={CalendarCheck2} title={t("healthPortal.appointments.empty")} description={t(isProviderMode ? "healthPortal.appointments.emptyProvider" : "healthPortal.appointments.emptyPatient")} /></Card>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {list.map((appointment) => {
            const isPatient = (appointment.patientId?._id || appointment.patientId) === userId;
            const active = ["requested", "confirmed"].includes(appointment.status);
            const canConsult = appointment.visitMode === "online" && ["confirmed", "completed"].includes(appointment.status);
            const providerView = isProviderMode && !isPatient;
            const isBusy = (status) => busy === `${appointment._id}:${status}`;
            return (
              <li key={appointment._id}>
                <Card className="flex h-full flex-col gap-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-lg font-bold text-forest-900">{formatDateTime(appointment.startsAt, locale)}</p>
                      <p className="text-sm text-slate-600">{t("healthPortal.common.doctorPrefix")} {doctorNameOf(appointment.doctorId)} · {appointment.doctorId?.specialization}</p>
                      <p className="text-sm text-slate-600">{appointment.hospitalId?.name}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant={statusVariant[appointment.status]}>{t(`healthPortal.status.${appointment.status}`)}</Badge>
                      <Badge variant={appointment.visitMode === "online" ? "blue" : "cream"}>{t(`healthPortal.visitModes.${appointment.visitMode}`)}</Badge>
                      {appointment.appointmentType === "walk_in" && <Badge variant="gray">{t("healthPortal.appointments.walkIn")}</Badge>}
                    </div>
                  </div>
                  {providerView && appointment.patientId && (
                    <p className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 p-3 text-sm text-slate-800">
                      <UserRound size={16} aria-hidden="true" /><strong>{appointment.patientId.name}</strong>
                      {appointment.patientId.phone && <a className="font-semibold text-forest-800 underline" href={`tel:${appointment.patientId.phone}`}>{appointment.patientId.phone}</a>}
                    </p>
                  )}
                  {appointment.reason && <p className="text-sm leading-6 text-slate-700"><span className="font-semibold">{t("healthPortal.booking.reason")}:</span> {appointment.reason}</p>}
                  {appointment.statusNote && <p className="text-sm text-slate-600"><span className="font-semibold">{t("healthPortal.appointments.note")}:</span> {appointment.statusNote}</p>}
                  {!isPatient && appointment.hospitalId?.contactPhone && !providerView && null}
                  {isPatient && appointment.hospitalId?.contactPhone && (
                    <a href={`tel:${appointment.hospitalId.contactPhone}`} className="inline-flex items-center gap-2 text-sm font-semibold text-forest-800 underline"><PhoneCall size={15} aria-hidden="true" />{t("healthPortal.appointments.callHospital")}</a>
                  )}
                  <div className="mt-auto flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3">
                    {providerView && appointment.status === "requested" && (
                      <>
                        <Button size="sm" variant="danger" isLoading={isBusy("rejected")} disabled={Boolean(busy)} onClick={() => changeStatus(appointment, "rejected")}><XCircle size={16} aria-hidden="true" />{t("healthPortal.appointments.actions.reject")}</Button>
                        <Button size="sm" isLoading={isBusy("confirmed")} disabled={Boolean(busy)} onClick={() => changeStatus(appointment, "confirmed")}><CheckCircle2 size={16} aria-hidden="true" />{t("healthPortal.appointments.actions.confirm")}</Button>
                      </>
                    )}
                    {providerView && appointment.status === "confirmed" && (
                      <Button size="sm" isLoading={isBusy("completed")} disabled={Boolean(busy)} onClick={() => changeStatus(appointment, "completed")}><CheckCircle2 size={16} aria-hidden="true" />{t("healthPortal.appointments.actions.complete")}</Button>
                    )}
                    {dashboard.mode === "doctor" && providerView && ["confirmed", "completed"].includes(appointment.status) && (
                      <>
                        <Button size="sm" variant="secondary" onClick={() => onViewHistory(appointment.patientId)}><ClipboardList size={16} aria-hidden="true" />{t("healthPortal.appointments.actions.history")}</Button>
                        <Button size="sm" variant="secondary" onClick={() => onAddRecord(appointment)}><FileHeart size={16} aria-hidden="true" />{t("healthPortal.appointments.actions.addRecord")}</Button>
                      </>
                    )}
                    {canConsult && <Button size="sm" variant="secondary" onClick={() => onConsult(appointment)}><MessageSquareText size={16} aria-hidden="true" />{t(appointment.status === "completed" ? "healthPortal.appointments.actions.viewChat" : "healthPortal.appointments.actions.consult")}</Button>}
                    {active && new Date(appointment.startsAt) > new Date() && <Button size="sm" variant="secondary" onClick={() => onReschedule(appointment)}><CalendarClock size={16} aria-hidden="true" />{t("healthPortal.appointments.actions.reschedule")}</Button>}
                    {active && <Button size="sm" variant="ghost" isLoading={isBusy("cancelled")} disabled={Boolean(busy)} onClick={() => changeStatus(appointment, "cancelled")}><Trash2 size={16} aria-hidden="true" />{t("healthPortal.appointments.actions.cancel")}</Button>}
                    {isPatient && appointment.status === "completed" && !reviewedIds.has(appointment._id) && <Button size="sm" variant="secondary" onClick={() => onReview(appointment)}><Star size={16} aria-hidden="true" />{t("healthPortal.appointments.actions.review")}</Button>}
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ---------------- Records ---------------- */

function RecordsPanel({ records }) {
  const { t } = useTranslation();
  const [type, setType] = useState("");
  const filtered = type ? records.filter((record) => record.recordType === type) : records;
  const types = [...new Set(records.map((record) => record.recordType))];
  return (
    <div className="grid gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="sm:w-64">
          <Select label={t("healthPortal.records.type")} value={type} onChange={(event) => setType(event.target.value)}>
            <option value="">{t("healthPortal.common.all")}</option>
            {types.map((item) => <option key={item} value={item}>{t(`healthPortal.recordTypes.${item}`)}</option>)}
          </Select>
        </div>
        {records.length > 0 && <Button variant="secondary" onClick={() => window.print()}><Printer size={18} aria-hidden="true" />{t("healthPortal.records.print")}</Button>}
      </div>
      <p className="flex items-start gap-2 rounded-2xl bg-sky-50 p-3 text-sm text-sky-900"><ShieldCheck size={18} className="mt-0.5 shrink-0" aria-hidden="true" />{t("healthPortal.records.privacy")}</p>
      <Card><RecordList records={filtered} emptyTitle={t("healthPortal.records.empty")} emptyDescription={t("healthPortal.records.emptyHelp")} /></Card>
    </div>
  );
}

/* ---------------- Health profile ---------------- */

function profileValues(profile) {
  return {
    dateOfBirth: toDateInput(profile?.dateOfBirth),
    gender: profile?.gender || "prefer_not_to_say",
    bloodGroup: profile?.bloodGroup || "unknown",
    allergies: joinList(profile?.allergies),
    chronicConditions: joinList(profile?.chronicConditions),
    familyHistory: (profile?.familyHistory || []).map(({ relation, condition }) => ({ relation: relation || "", condition: condition || "" })),
    emergencyName: profile?.emergencyContact?.name || "",
    emergencyPhone: profile?.emergencyContact?.phone || "",
    emergencyRelation: profile?.emergencyContact?.relation || "",
  };
}

function ProfilePanel({ profile, onSaved }) {
  const { t } = useTranslation();
  const { notify } = useToast();
  const [values, setValues] = useState(() => profileValues(profile));
  const [saving, setSaving] = useState(false);
  useEffect(() => { setValues(profileValues(profile)); }, [profile]);
  const set = (field) => (event) => setValues((current) => ({ ...current, [field]: event.target.value }));
  const updateHistory = (index, field, value) => setValues((current) => ({ ...current, familyHistory: current.familyHistory.map((entry, position) => (position === index ? { ...entry, [field]: value } : entry)) }));

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const emergencyContact = { name: values.emergencyName.trim(), relation: values.emergencyRelation.trim() };
      if (values.emergencyPhone.trim()) emergencyContact.phone = values.emergencyPhone.trim();
      await healthPortalService.updatePatientProfile({
        dateOfBirth: values.dateOfBirth || null,
        gender: values.gender,
        bloodGroup: values.bloodGroup,
        allergies: splitList(values.allergies).slice(0, 40),
        chronicConditions: splitList(values.chronicConditions).slice(0, 40),
        familyHistory: values.familyHistory.filter((entry) => entry.condition.trim()).map((entry) => ({ relation: entry.relation.trim(), condition: entry.condition.trim() })),
        emergencyContact,
      });
      notify(t("healthPortal.profile.saved"), { type: "success" });
      onSaved();
    } catch (requestError) {
      notify(getApiErrorMessage(requestError, t("healthPortal.common.saveError")), { type: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <h2 className="flex items-center gap-2 text-lg font-bold text-forest-900"><UserRound size={20} aria-hidden="true" />{t("healthPortal.profile.title")}</h2>
      <p className="mt-1 text-sm text-slate-600">{t("healthPortal.profile.description")}</p>
      <form className="mt-5 grid gap-5" onSubmit={submit}>
        <div className="grid gap-4 sm:grid-cols-3">
          <Input type="date" label={t("healthPortal.profile.dateOfBirth")} value={values.dateOfBirth} max={todayInIndia()} onChange={set("dateOfBirth")} />
          <Select label={t("healthPortal.profile.gender")} value={values.gender} onChange={set("gender")}>
            {GENDERS.map((gender) => <option key={gender} value={gender}>{t(`healthPortal.genders.${gender}`)}</option>)}
          </Select>
          <Select label={t("healthPortal.profile.bloodGroup")} value={values.bloodGroup} onChange={set("bloodGroup")}>
            {BLOOD_GROUPS.map((group) => <option key={group} value={group}>{group === "unknown" ? t("healthPortal.profile.unknown") : group}</option>)}
          </Select>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label={t("healthPortal.profile.allergies")} helperText={t("healthPortal.common.commaHelp")} placeholder={t("healthPortal.profile.allergiesPlaceholder")} value={values.allergies} onChange={set("allergies")} />
          <Input label={t("healthPortal.profile.chronicConditions")} helperText={t("healthPortal.common.commaHelp")} placeholder={t("healthPortal.profile.chronicPlaceholder")} value={values.chronicConditions} onChange={set("chronicConditions")} />
        </div>
        <fieldset className="grid gap-3">
          <legend className="mb-1 text-sm font-semibold text-slate-800">{t("healthPortal.profile.familyHistory")}</legend>
          {values.familyHistory.map((entry, index) => (
            <div key={index} className="grid gap-3 rounded-2xl border border-slate-200 p-3 sm:grid-cols-[1fr_2fr_auto] sm:items-end">
              <Input label={t("healthPortal.profile.relation")} value={entry.relation} onChange={(event) => updateHistory(index, "relation", event.target.value)} maxLength={40} />
              <Input label={t("healthPortal.profile.condition")} value={entry.condition} onChange={(event) => updateHistory(index, "condition", event.target.value)} maxLength={180} />
              <Button variant="ghost" size="sm" aria-label={t("healthPortal.common.remove")} onClick={() => setValues((current) => ({ ...current, familyHistory: current.familyHistory.filter((_, position) => position !== index) }))}><Trash2 size={16} aria-hidden="true" /></Button>
            </div>
          ))}
          {values.familyHistory.length < 30 && <Button variant="secondary" size="sm" className="justify-self-start" onClick={() => setValues((current) => ({ ...current, familyHistory: [...current.familyHistory, { relation: "", condition: "" }] }))}><Plus size={16} aria-hidden="true" />{t("healthPortal.profile.addFamilyHistory")}</Button>}
        </fieldset>
        <fieldset className="grid gap-3">
          <legend className="mb-1 text-sm font-semibold text-slate-800">{t("healthPortal.profile.emergencyContact")}</legend>
          <div className="grid gap-4 sm:grid-cols-3">
            <Input label={t("healthPortal.profile.contactName")} value={values.emergencyName} onChange={set("emergencyName")} maxLength={100} />
            <Input type="tel" label={t("healthPortal.provider.phone")} pattern="^\+?[1-9]\d{9,14}$" helperText={t("healthPortal.provider.phoneHelp")} value={values.emergencyPhone} onChange={set("emergencyPhone")} />
            <Input label={t("healthPortal.profile.relation")} value={values.emergencyRelation} onChange={set("emergencyRelation")} maxLength={40} />
          </div>
        </fieldset>
        <div className="flex justify-end"><Button type="submit" isLoading={saving}>{t("healthPortal.common.save")}</Button></div>
      </form>
    </Card>
  );
}

/* ---------------- Page ---------------- */

export default function HealthPortalPage() {
  const { t, i18n } = useTranslation();
  const locale = toLocale(i18n.resolvedLanguage);
  const { user } = useAuth();
  const { socket, connected } = useSocket();
  const [searchParams, setSearchParams] = useSearchParams();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [booking, setBooking] = useState(null);
  const [rescheduling, setRescheduling] = useState(null);
  const [consulting, setConsulting] = useState(null);
  const [reviewing, setReviewing] = useState(null);
  const [recording, setRecording] = useState(null);
  const [history, setHistory] = useState(null);
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [reviewedIds, setReviewedIds] = useState(() => new Set());

  const load = useCallback(async ({ silent = false } = {}) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      setDashboard(await healthPortalService.dashboard());
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, t("healthPortal.loadError")));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [t]);
  const refresh = useCallback(() => load({ silent: true }), [load]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!socket) return undefined;
    socket.on("health:appointmentUpdated", refresh);
    socket.on("health:applicationUpdated", refresh);
    return () => {
      socket.off("health:appointmentUpdated", refresh);
      socket.off("health:applicationUpdated", refresh);
    };
  }, [socket, refresh]);

  const tabs = useMemo(() => {
    if (!dashboard) return [];
    const pendingCount = (dashboard.pendingApplications?.doctors?.length || 0) + (dashboard.pendingApplications?.hospitals?.length || 0);
    return [
      { key: "overview", icon: LayoutDashboard },
      { key: "doctors", icon: Stethoscope },
      { key: "hospitals", icon: Hospital },
      { key: "appointments", icon: CalendarCheck2 },
      ...(dashboard.mode === "patient" ? [{ key: "records", icon: FileHeart }] : []),
      { key: "profile", icon: UserRound },
      { key: "centres", icon: MapPin },
      { key: "provider", icon: ShieldCheck },
      ...(dashboard.pendingApplications ? [{ key: "applications", icon: ClipboardList, count: pendingCount }] : []),
    ];
  }, [dashboard]);

  const requestedTab = searchParams.get("tab") || "overview";
  const tab = tabs.some((entry) => entry.key === requestedTab) ? requestedTab : "overview";
  const goTo = (key) => {
    setSearchParams(key === "overview" ? {} : { tab: key }, { replace: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const upcoming = useMemo(
    () => (dashboard?.appointments || []).filter(isUpcoming).sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt)),
    [dashboard],
  );

  const walkInOptions = useMemo(() => {
    if (!dashboard) return { doctors: [], hospitals: [] };
    if (dashboard.mode === "doctor" && dashboard.doctorProfile) {
      return {
        doctors: [{ id: dashboard.doctorProfile.id, name: user?.name || "", specialization: dashboard.doctorProfile.specialization }],
        hospitals: (dashboard.doctorProfile.hospitalIds || []).filter((hospital) => typeof hospital === "object").map((hospital) => ({ id: hospital._id, name: hospital.name })),
      };
    }
    if (dashboard.mode === "hospital" && dashboard.hospitalProfile) {
      const linked = new Set((dashboard.hospitalProfile.doctorIds || []).map(String));
      return {
        doctors: (dashboard.linkableDoctors || []).filter((doctor) => linked.has(doctor.id)),
        hospitals: [{ id: dashboard.hospitalProfile.id, name: dashboard.hospitalProfile.name }],
      };
    }
    return { doctors: [], hospitals: [] };
  }, [dashboard, user?.name]);

  const openBooking = (doctor, hospitalId) => setBooking({ doctor, hospitalId });

  return (
    <div className="w-full space-y-6">
      <header className="overflow-hidden rounded-3xl bg-gradient-to-br from-rose-600 via-rose-500 to-orange-400 p-5 text-white shadow-soft sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white text-rose-600 shadow-card"><HeartPulse size={30} aria-hidden="true" /></span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("healthPortal.title")}</h1>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-rose-50 sm:text-base">{t("healthPortal.subtitle")}</p>
              {dashboard && dashboard.mode !== "patient" && <Badge variant="cream" className="mt-2">{t(`healthPortal.modes.${dashboard.mode}`)}</Badge>}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-50" aria-live="polite">
              <span className={`h-2 w-2 rounded-full ${connected ? "bg-emerald-300" : "bg-amber-200"}`} aria-hidden="true" />
              {t(connected ? "healthPortal.live" : "healthPortal.offline")}
            </span>
            <Button variant="secondary" size="sm" onClick={refresh} disabled={loading || refreshing}><RefreshCw size={16} className={refreshing ? "animate-spin" : ""} aria-hidden="true" />{t("healthPortal.refresh")}</Button>
          </div>
        </div>
      </header>

      <EmergencyStrip />

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          <span>{error}</span>
          <Button size="sm" variant="secondary" onClick={() => load()}>{t("healthPortal.retry")}</Button>
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-28 rounded-3xl" />)}</div>
      ) : dashboard && (
        <>
          <nav className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label={t("healthPortal.title")}>
            {tabs.map(({ key, icon: Icon, count }) => (
              <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => goTo(key)}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors ${tab === key ? "bg-forest-700 text-white" : "border border-slate-200 bg-white text-slate-700 hover:bg-forest-50"}`}>
                <Icon size={17} aria-hidden="true" />{t(`healthPortal.tabs.${key}`)}
                {count > 0 && <span className="rounded-full bg-amber-400 px-2 text-xs font-bold text-amber-950">{count}</span>}
              </button>
            ))}
          </nav>

          <section role="tabpanel" aria-label={t(`healthPortal.tabs.${tab}`)}>
            {tab === "overview" && <OverviewPanel dashboard={dashboard} locale={locale} onNavigate={goTo} upcoming={upcoming} />}
            {tab === "doctors" && <DoctorsPanel doctors={dashboard.doctors} onBook={openBooking} />}
            {tab === "hospitals" && <HospitalsPanel hospitals={dashboard.hospitals} doctors={dashboard.doctors} onBook={openBooking} />}
            {tab === "appointments" && (
              <AppointmentsPanel
                dashboard={dashboard}
                locale={locale}
                userId={user?.id}
                onRefresh={refresh}
                onReschedule={setRescheduling}
                onConsult={setConsulting}
                onReview={setReviewing}
                onAddRecord={setRecording}
                onViewHistory={setHistory}
                onWalkIn={() => setWalkInOpen(true)}
                reviewedIds={reviewedIds}
              />
            )}
            {tab === "records" && <RecordsPanel records={dashboard.records} />}
            {tab === "profile" && <ProfilePanel profile={dashboard.patientProfile} onSaved={refresh} />}
            {tab === "centres" && <ContentPage resource="health" showHeader={false} />}
            {tab === "provider" && <ProviderPanel dashboard={dashboard} onRefresh={refresh} />}
            {tab === "applications" && <ApplicationsPanel applications={dashboard.pendingApplications} onRefresh={refresh} />}
          </section>
        </>
      )}

      <BookingModal open={Boolean(booking)} onClose={() => setBooking(null)} doctor={booking?.doctor} initialHospitalId={booking?.hospitalId} onDone={() => { refresh(); goTo("appointments"); }} />
      <BookingModal open={Boolean(rescheduling)} onClose={() => setRescheduling(null)} appointment={rescheduling} onDone={refresh} />
      <ConsultationModal open={Boolean(consulting)} onClose={() => setConsulting(null)} appointment={consulting} />
      <ReviewModal open={Boolean(reviewing)} onClose={() => setReviewing(null)} appointment={reviewing} onDone={(id) => setReviewedIds((current) => new Set(current).add(id))} />
      <RecordModal open={Boolean(recording)} onClose={() => setRecording(null)} appointment={recording} onDone={refresh} />
      <PatientRecordsModal open={Boolean(history)} onClose={() => setHistory(null)} patient={history} />
      <WalkInModal open={walkInOpen} onClose={() => setWalkInOpen(false)} doctors={walkInOptions.doctors} hospitals={walkInOptions.hospitals} onDone={refresh} />
    </div>
  );
}

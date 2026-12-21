import { BadgeCheck, Building2, CalendarDays, Clock3, Hospital, Plus, ShieldCheck, Stethoscope, Trash2, UserPlus, UserMinus, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Card from "../ui/Card";
import EmptyState from "../ui/EmptyState";
import Input from "../ui/Input";
import Modal from "../ui/Modal";
import Select from "../ui/Select";
import { useToast } from "../ui/ToastProvider";
import { healthPortalService } from "../../services/healthPortalService";
import { getApiErrorMessage } from "../../utils/apiError";
import { CheckboxGroup, InfoChips, TextArea } from "./HealthFields";
import { SLOT_MINUTES, SPECIALIZATIONS, VISIT_MODES, WEEKDAYS, formatDate, joinList, splitList, statusVariant, toLocale } from "./healthUtils";

const phonePattern = "^\\+?[1-9]\\d{9,14}$";

function useSave() {
  const { t } = useTranslation();
  const { notify } = useToast();
  const [saving, setSaving] = useState(false);
  const run = async (action, successKey, onDone) => {
    setSaving(true);
    try {
      await action();
      notify(t(successKey), { type: "success" });
      onDone?.();
      return true;
    } catch (requestError) {
      notify(getApiErrorMessage(requestError, t("healthPortal.common.saveError")), { type: "error" });
      return false;
    } finally {
      setSaving(false);
    }
  };
  return { saving, run };
}

function StatusBanner({ type, profile }) {
  const { t, i18n } = useTranslation();
  const tone = {
    pending: "border-amber-200 bg-amber-50 text-amber-900",
    approved: "border-forest-200 bg-forest-50 text-forest-900",
    rejected: "border-red-200 bg-red-50 text-red-900",
  }[profile.status];
  const Icon = profile.status === "approved" ? BadgeCheck : profile.status === "rejected" ? XCircle : Clock3;
  return (
    <div className={`flex items-start gap-3 rounded-2xl border p-4 ${tone}`} role="status">
      <Icon size={22} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div>
        <p className="font-bold">{t(`healthPortal.provider.status.${type}.${profile.status}`)}</p>
        {profile.reviewNote && <p className="mt-1 text-sm">{t("healthPortal.provider.reviewNote")}: {profile.reviewNote}</p>}
        {profile.reviewedAt && <p className="mt-1 text-xs opacity-80">{formatDate(profile.reviewedAt, toLocale(i18n.resolvedLanguage))}</p>}
      </div>
    </div>
  );
}

/* ---------- Applications (any signed-in user) ---------- */

function DoctorApplicationModal({ open, onClose, hospitals, onDone }) {
  const { t } = useTranslation();
  const { saving, run } = useSave();
  const empty = { licenseNumber: "", specialization: SPECIALIZATIONS[0], qualifications: "", experienceYears: "0", bio: "", languages: "Telugu, English", consultationModes: ["in_person"], hospitalIds: [] };
  const [values, setValues] = useState(empty);
  useEffect(() => { if (open) setValues(empty); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (field) => (event) => setValues((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    const ok = await run(() => healthPortalService.applyDoctor({
      licenseNumber: values.licenseNumber.trim(),
      specialization: values.specialization.trim(),
      qualifications: splitList(values.qualifications),
      experienceYears: Number(values.experienceYears) || 0,
      bio: values.bio.trim(),
      languages: splitList(values.languages),
      consultationModes: values.consultationModes,
      hospitalIds: values.hospitalIds,
    }), "healthPortal.provider.applied", onDone);
    if (ok) onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={t("healthPortal.provider.applyDoctor")} description={t("healthPortal.provider.applyDoctorDescription")}
      footer={<div className="flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>{t("healthPortal.common.cancel")}</Button><Button type="submit" form="doctor-apply-form" isLoading={saving} disabled={!values.consultationModes.length}>{t("healthPortal.provider.submitApplication")}</Button></div>}>
      <form id="doctor-apply-form" className="grid gap-4" onSubmit={submit}>
        <Input label={t("healthPortal.provider.licenseNumber")} value={values.licenseNumber} onChange={set("licenseNumber")} required maxLength={100} />
        <Input label={t("healthPortal.provider.specialization")} list="health-specializations" value={values.specialization} onChange={set("specialization")} required maxLength={100} />
        <datalist id="health-specializations">{SPECIALIZATIONS.map((item) => <option key={item} value={item} />)}</datalist>
        <Input label={t("healthPortal.provider.qualifications")} helperText={t("healthPortal.common.commaHelp")} value={values.qualifications} onChange={set("qualifications")} placeholder="MBBS, MD" />
        <Input type="number" min="0" max="70" label={t("healthPortal.provider.experienceYears")} value={values.experienceYears} onChange={set("experienceYears")} />
        <Input label={t("healthPortal.provider.languages")} helperText={t("healthPortal.common.commaHelp")} value={values.languages} onChange={set("languages")} />
        <CheckboxGroup legend={t("healthPortal.provider.consultationModes")} options={VISIT_MODES.map((mode) => ({ value: mode, label: t(`healthPortal.visitModes.${mode}`) }))} value={values.consultationModes} onChange={(consultationModes) => setValues((current) => ({ ...current, consultationModes }))} />
        {hospitals.length > 0 && (
          <CheckboxGroup legend={t("healthPortal.provider.workAt")} options={hospitals.map((hospital) => ({ value: hospital.id, label: hospital.name }))} value={values.hospitalIds} onChange={(hospitalIds) => setValues((current) => ({ ...current, hospitalIds: hospitalIds.slice(0, 10) }))} />
        )}
        <TextArea label={t("healthPortal.provider.bio")} value={values.bio} onChange={set("bio")} maxLength={2000} />
      </form>
    </Modal>
  );
}

function BranchEditor({ branches, onChange }) {
  const { t } = useTranslation();
  const update = (index, field, value) => onChange(branches.map((branch, position) => (position === index ? { ...branch, [field]: value } : branch)));
  return (
    <fieldset className="grid gap-3">
      <legend className="mb-1 text-sm font-semibold text-slate-800">{t("healthPortal.hospitals.branches")}</legend>
      {branches.map((branch, index) => (
        <div key={index} className="grid gap-3 rounded-2xl border border-slate-200 p-3 sm:grid-cols-2">
          <Input label={t("healthPortal.provider.branchName")} value={branch.name} onChange={(event) => update(index, "name", event.target.value)} required maxLength={150} />
          <Input label={t("healthPortal.provider.phone")} type="tel" pattern={phonePattern} value={branch.contactPhone || ""} onChange={(event) => update(index, "contactPhone", event.target.value)} />
          <div className="sm:col-span-2"><Input label={t("healthPortal.provider.address")} value={branch.address} onChange={(event) => update(index, "address", event.target.value)} required maxLength={500} /></div>
          <Input label={t("healthPortal.provider.openingHours")} value={branch.openingHours || ""} onChange={(event) => update(index, "openingHours", event.target.value)} maxLength={200} />
          <div className="flex items-end justify-end">
            <Button variant="ghost" size="sm" onClick={() => onChange(branches.filter((_, position) => position !== index))}><Trash2 size={16} aria-hidden="true" />{t("healthPortal.common.remove")}</Button>
          </div>
        </div>
      ))}
      {branches.length < 20 && (
        <Button variant="secondary" size="sm" className="justify-self-start" onClick={() => onChange([...branches, { name: "", address: "", contactPhone: "", openingHours: "" }])}><Plus size={16} aria-hidden="true" />{t("healthPortal.provider.addBranch")}</Button>
      )}
    </fieldset>
  );
}

function hospitalFormValues(profile) {
  return {
    registrationNumber: profile?.registrationNumber || "",
    name: profile?.name || "",
    description: profile?.description || "",
    contactPhone: profile?.contactPhone || "",
    email: profile?.email || "",
    openingHours: profile?.openingHours || "",
    departments: joinList(profile?.departments),
    facilities: joinList(profile?.facilities),
    infrastructure: joinList(profile?.infrastructure),
    branches: (profile?.branches || []).map(({ name, address, contactPhone, openingHours }) => ({ name, address, contactPhone: contactPhone || "", openingHours: openingHours || "" })),
  };
}

function hospitalPayload(values) {
  return {
    name: values.name.trim(),
    description: values.description.trim(),
    contactPhone: values.contactPhone.trim(),
    ...(values.email.trim() ? { email: values.email.trim() } : {}),
    openingHours: values.openingHours.trim(),
    departments: splitList(values.departments),
    facilities: splitList(values.facilities),
    infrastructure: splitList(values.infrastructure),
    branches: values.branches
      .filter((branch) => branch.name.trim() && branch.address.trim())
      .map((branch) => ({ name: branch.name.trim(), address: branch.address.trim(), openingHours: branch.openingHours.trim(), ...(branch.contactPhone.trim() ? { contactPhone: branch.contactPhone.trim() } : {}) })),
  };
}

function HospitalFields({ values, setValues, includeRegistration }) {
  const { t } = useTranslation();
  const set = (field) => (event) => setValues((current) => ({ ...current, [field]: event.target.value }));
  return (
    <>
      {includeRegistration && <Input label={t("healthPortal.provider.registrationNumber")} value={values.registrationNumber} onChange={set("registrationNumber")} required maxLength={100} />}
      <Input label={t("healthPortal.provider.hospitalName")} value={values.name} onChange={set("name")} required maxLength={180} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label={t("healthPortal.provider.phone")} type="tel" pattern={phonePattern} helperText={t("healthPortal.provider.phoneHelp")} value={values.contactPhone} onChange={set("contactPhone")} required />
        <Input label={t("healthPortal.provider.email")} type="email" value={values.email} onChange={set("email")} maxLength={254} />
      </div>
      <Input label={t("healthPortal.provider.openingHours")} placeholder={t("healthPortal.provider.openingHoursPlaceholder")} value={values.openingHours} onChange={set("openingHours")} maxLength={200} />
      <TextArea label={t("healthPortal.provider.description")} value={values.description} onChange={set("description")} maxLength={3000} />
      <Input label={t("healthPortal.hospitals.departments")} helperText={t("healthPortal.common.commaHelp")} placeholder={t("healthPortal.provider.departmentsPlaceholder")} value={values.departments} onChange={set("departments")} />
      <Input label={t("healthPortal.hospitals.facilities")} helperText={t("healthPortal.common.commaHelp")} placeholder={t("healthPortal.provider.facilitiesPlaceholder")} value={values.facilities} onChange={set("facilities")} />
      <Input label={t("healthPortal.hospitals.infrastructure")} helperText={t("healthPortal.common.commaHelp")} placeholder={t("healthPortal.provider.infrastructurePlaceholder")} value={values.infrastructure} onChange={set("infrastructure")} />
      <BranchEditor branches={values.branches} onChange={(branches) => setValues((current) => ({ ...current, branches }))} />
    </>
  );
}

function HospitalApplicationModal({ open, onClose, onDone }) {
  const { t } = useTranslation();
  const { saving, run } = useSave();
  const [values, setValues] = useState(hospitalFormValues(null));
  useEffect(() => { if (open) setValues(hospitalFormValues(null)); }, [open]);
  const submit = async (event) => {
    event.preventDefault();
    const ok = await run(() => healthPortalService.applyHospital({ registrationNumber: values.registrationNumber.trim(), ...hospitalPayload(values) }), "healthPortal.provider.applied", onDone);
    if (ok) onClose();
  };
  return (
    <Modal open={open} onClose={onClose} className="max-w-2xl" title={t("healthPortal.provider.applyHospital")} description={t("healthPortal.provider.applyHospitalDescription")}
      footer={<div className="flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>{t("healthPortal.common.cancel")}</Button><Button type="submit" form="hospital-apply-form" isLoading={saving}>{t("healthPortal.provider.submitApplication")}</Button></div>}>
      <form id="hospital-apply-form" className="grid gap-4" onSubmit={submit}>
        <HospitalFields values={values} setValues={setValues} includeRegistration />
      </form>
    </Modal>
  );
}

/* ---------- Doctor profile + weekly schedule ---------- */

function AvailabilityEditor({ slots, onChange }) {
  const { t } = useTranslation();
  const update = (index, field, value) => onChange(slots.map((slot, position) => (position === index ? { ...slot, [field]: value } : slot)));
  return (
    <fieldset className="grid gap-3">
      <legend className="mb-1 flex items-center gap-2 text-sm font-semibold text-slate-800"><CalendarDays size={16} aria-hidden="true" />{t("healthPortal.provider.availability")}</legend>
      <p className="text-sm text-slate-600">{t("healthPortal.provider.availabilityHelp")}</p>
      {slots.length === 0 && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{t("healthPortal.provider.noAvailability")}</p>}
      {slots.map((slot, index) => (
        <div key={index} className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 p-3 sm:grid-cols-[1.2fr_1fr_1fr_1fr_auto] sm:items-end">
          <Select label={t("healthPortal.provider.weekday")} value={slot.weekday} onChange={(event) => update(index, "weekday", Number(event.target.value))}>
            {WEEKDAYS.map((day) => <option key={day} value={day}>{t(`healthPortal.weekdays.${day}`)}</option>)}
          </Select>
          <Input type="time" label={t("healthPortal.provider.startTime")} value={slot.startTime} onChange={(event) => update(index, "startTime", event.target.value)} required />
          <Input type="time" label={t("healthPortal.provider.endTime")} value={slot.endTime} onChange={(event) => update(index, "endTime", event.target.value)} required />
          <Select label={t("healthPortal.provider.slotMinutes")} value={slot.slotMinutes} onChange={(event) => update(index, "slotMinutes", Number(event.target.value))}>
            {SLOT_MINUTES.map((minutes) => <option key={minutes} value={minutes}>{t("healthPortal.provider.minutes", { count: minutes })}</option>)}
          </Select>
          <Button variant="ghost" size="sm" aria-label={t("healthPortal.common.remove")} onClick={() => onChange(slots.filter((_, position) => position !== index))}><Trash2 size={16} aria-hidden="true" /></Button>
        </div>
      ))}
      {slots.length < 28 && (
        <Button variant="secondary" size="sm" className="justify-self-start" onClick={() => onChange([...slots, { weekday: 1, startTime: "09:00", endTime: "13:00", slotMinutes: 30 }])}>
          <Plus size={16} aria-hidden="true" />{t("healthPortal.provider.addTimeBlock")}
        </Button>
      )}
    </fieldset>
  );
}

function DoctorProfilePanel({ profile, onDone }) {
  const { t } = useTranslation();
  const { notify } = useToast();
  const { saving, run } = useSave();
  const toValues = (source) => ({
    specialization: source.specialization || "",
    bio: source.bio || "",
    experienceYears: String(source.experienceYears ?? 0),
    qualifications: joinList(source.qualifications),
    languages: joinList(source.languages),
    consultationModes: source.consultationModes?.length ? source.consultationModes : ["in_person"],
    availability: (source.availability || []).map(({ weekday, startTime, endTime, slotMinutes }) => ({ weekday, startTime, endTime, slotMinutes })),
  });
  const [values, setValues] = useState(() => toValues(profile));
  useEffect(() => { setValues(toValues(profile)); }, [profile.updatedAt]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (field) => (event) => setValues((current) => ({ ...current, [field]: event.target.value }));

  const submit = (event) => {
    event.preventDefault();
    const invalid = values.availability.find((slot) => slot.startTime >= slot.endTime);
    if (invalid) {
      notify(t("healthPortal.provider.timeOrderError"), { type: "error" });
      return;
    }
    run(() => healthPortalService.updateDoctorProfile({
      specialization: values.specialization.trim(),
      bio: values.bio.trim(),
      experienceYears: Number(values.experienceYears) || 0,
      qualifications: splitList(values.qualifications),
      languages: splitList(values.languages),
      consultationModes: values.consultationModes,
      availability: values.availability,
    }), "healthPortal.provider.profileSaved", onDone);
  };

  const hospitals = (profile.hospitalIds || []).filter((hospital) => typeof hospital === "object");
  return (
    <Card>
      <h2 className="flex items-center gap-2 text-lg font-bold text-forest-900"><Stethoscope size={20} aria-hidden="true" />{t("healthPortal.provider.doctorProfile")}</h2>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-600">
        <span>{t("healthPortal.provider.licenseNumber")}: <strong className="text-slate-800">{profile.licenseNumber}</strong></span>
      </div>
      <div className="mt-3">
        <p className="text-sm font-semibold text-slate-800">{t("healthPortal.provider.linkedHospitals")}</p>
        {hospitals.length ? <div className="mt-2"><InfoChips items={hospitals.map((hospital) => hospital.name)} tone="sky" /></div> : <p className="mt-1 text-sm text-amber-800">{t("healthPortal.provider.noLinkedHospitals")}</p>}
      </div>
      <form className="mt-5 grid gap-4" onSubmit={submit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label={t("healthPortal.provider.specialization")} list="health-specializations-edit" value={values.specialization} onChange={set("specialization")} required maxLength={100} />
          <datalist id="health-specializations-edit">{SPECIALIZATIONS.map((item) => <option key={item} value={item} />)}</datalist>
          <Input type="number" min="0" max="70" label={t("healthPortal.provider.experienceYears")} value={values.experienceYears} onChange={set("experienceYears")} />
          <Input label={t("healthPortal.provider.qualifications")} helperText={t("healthPortal.common.commaHelp")} value={values.qualifications} onChange={set("qualifications")} />
          <Input label={t("healthPortal.provider.languages")} helperText={t("healthPortal.common.commaHelp")} value={values.languages} onChange={set("languages")} />
        </div>
        <CheckboxGroup legend={t("healthPortal.provider.consultationModes")} options={VISIT_MODES.map((mode) => ({ value: mode, label: t(`healthPortal.visitModes.${mode}`) }))} value={values.consultationModes} onChange={(consultationModes) => setValues((current) => ({ ...current, consultationModes }))} />
        <TextArea label={t("healthPortal.provider.bio")} value={values.bio} onChange={set("bio")} maxLength={2000} />
        <AvailabilityEditor slots={values.availability} onChange={(availability) => setValues((current) => ({ ...current, availability }))} />
        <div className="flex justify-end"><Button type="submit" isLoading={saving} disabled={!values.consultationModes.length}>{t("healthPortal.common.save")}</Button></div>
      </form>
    </Card>
  );
}

/* ---------- Hospital profile + doctor linking ---------- */

function HospitalProfilePanel({ profile, linkableDoctors, onDone }) {
  const { t } = useTranslation();
  const { saving, run } = useSave();
  const [values, setValues] = useState(() => hospitalFormValues(profile));
  const [linking, setLinking] = useState("");
  useEffect(() => { setValues(hospitalFormValues(profile)); }, [profile.updatedAt]); // eslint-disable-line react-hooks/exhaustive-deps
  const { notify } = useToast();

  const submit = (event) => {
    event.preventDefault();
    if (profile.status === "approved" && !window.confirm(t("healthPortal.provider.reapprovalWarning"))) return;
    run(() => healthPortalService.updateHospitalProfile(hospitalPayload(values)), "healthPortal.provider.profileSaved", onDone);
  };

  const linkedIds = new Set((profile.doctorIds || []).map((id) => id.toString()));
  const toggleDoctor = async (doctor) => {
    const action = linkedIds.has(doctor.id) ? "remove" : "add";
    setLinking(doctor.id);
    try {
      await healthPortalService.linkDoctor(doctor.id, action);
      notify(t(action === "add" ? "healthPortal.provider.doctorLinked" : "healthPortal.provider.doctorUnlinked"), { type: "success" });
      onDone();
    } catch (requestError) {
      notify(getApiErrorMessage(requestError, t("healthPortal.common.saveError")), { type: "error" });
    } finally {
      setLinking("");
    }
  };

  return (
    <div className="grid gap-6">
      {profile.status === "approved" && (
        <Card>
          <h2 className="flex items-center gap-2 text-lg font-bold text-forest-900"><UserPlus size={20} aria-hidden="true" />{t("healthPortal.provider.manageDoctors")}</h2>
          <p className="mt-1 text-sm text-slate-600">{t("healthPortal.provider.manageDoctorsHelp")}</p>
          {linkableDoctors.length === 0 ? (
            <EmptyState icon={Stethoscope} title={t("healthPortal.provider.noApprovedDoctors")} />
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {linkableDoctors.map((doctor) => {
                const linked = linkedIds.has(doctor.id);
                return (
                  <li key={doctor.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-semibold text-slate-900">{t("healthPortal.common.doctorPrefix")} {doctor.name}</p>
                      <p className="text-sm text-slate-600">{doctor.specialization} · {doctor.licenseNumber}</p>
                    </div>
                    <Button size="sm" variant={linked ? "secondary" : "primary"} isLoading={linking === doctor.id} onClick={() => toggleDoctor(doctor)}>
                      {linked ? <UserMinus size={16} aria-hidden="true" /> : <UserPlus size={16} aria-hidden="true" />}
                      {t(linked ? "healthPortal.provider.unlinkDoctor" : "healthPortal.provider.linkDoctor")}
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      )}
      <Card>
        <h2 className="flex items-center gap-2 text-lg font-bold text-forest-900"><Hospital size={20} aria-hidden="true" />{t("healthPortal.provider.hospitalProfile")}</h2>
        <p className="mt-1 text-sm text-slate-600">{t("healthPortal.provider.registrationNumber")}: <strong className="text-slate-800">{profile.registrationNumber}</strong></p>
        <form className="mt-5 grid gap-4" onSubmit={submit}>
          <HospitalFields values={values} setValues={setValues} />
          <div className="flex justify-end"><Button type="submit" isLoading={saving}>{t("healthPortal.common.save")}</Button></div>
        </form>
      </Card>
    </div>
  );
}

/* ---------- Main provider tab ---------- */

export function ProviderPanel({ dashboard, onRefresh }) {
  const { t } = useTranslation();
  const [applying, setApplying] = useState("");
  const { doctorProfile, hospitalProfile, hospitals, linkableDoctors } = dashboard;
  return (
    <div className="grid gap-6">
      {doctorProfile && <StatusBanner type="doctor" profile={doctorProfile} />}
      {hospitalProfile && <StatusBanner type="hospital" profile={hospitalProfile} />}
      {doctorProfile?.status === "approved" && <DoctorProfilePanel profile={doctorProfile} onDone={onRefresh} />}
      {hospitalProfile && hospitalProfile.status !== "rejected" && <HospitalProfilePanel profile={hospitalProfile} linkableDoctors={linkableDoctors || []} onDone={onRefresh} />}
      {(!doctorProfile || !hospitalProfile) && (
        <div className="grid gap-4 md:grid-cols-2">
          {!doctorProfile && (
            <Card className="flex flex-col">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sky-50 text-sky-700"><Stethoscope size={24} aria-hidden="true" /></span>
              <h2 className="mt-3 text-lg font-bold text-forest-900">{t("healthPortal.provider.applyDoctor")}</h2>
              <p className="mt-1 flex-1 text-sm leading-6 text-slate-600">{t("healthPortal.provider.applyDoctorDescription")}</p>
              <Button className="mt-4 self-start" onClick={() => setApplying("doctor")}>{t("healthPortal.provider.startApplication")}</Button>
            </Card>
          )}
          {!hospitalProfile && (
            <Card className="flex flex-col">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-700"><Building2 size={24} aria-hidden="true" /></span>
              <h2 className="mt-3 text-lg font-bold text-forest-900">{t("healthPortal.provider.applyHospital")}</h2>
              <p className="mt-1 flex-1 text-sm leading-6 text-slate-600">{t("healthPortal.provider.applyHospitalDescription")}</p>
              <Button className="mt-4 self-start" onClick={() => setApplying("hospital")}>{t("healthPortal.provider.startApplication")}</Button>
            </Card>
          )}
        </div>
      )}
      <p className="flex items-start gap-2 text-sm text-slate-600"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-forest-700" aria-hidden="true" />{t("healthPortal.provider.verificationNote")}</p>
      <DoctorApplicationModal open={applying === "doctor"} onClose={() => setApplying("")} hospitals={hospitals} onDone={onRefresh} />
      <HospitalApplicationModal open={applying === "hospital"} onClose={() => setApplying("")} onDone={onRefresh} />
    </div>
  );
}

/* ---------- District Admin: verify providers ---------- */

export function ApplicationsPanel({ applications, onRefresh }) {
  const { t, i18n } = useTranslation();
  const locale = toLocale(i18n.resolvedLanguage);
  const { notify } = useToast();
  const [busy, setBusy] = useState("");
  const [notes, setNotes] = useState({});

  const decide = async (type, profile, decision) => {
    setBusy(`${profile.id}:${decision}`);
    try {
      await healthPortalService.reviewApplication(type, profile.id, { decision, note: (notes[profile.id] || "").trim() });
      notify(t(decision === "approve" ? "healthPortal.applications.approved" : "healthPortal.applications.rejected"), { type: "success" });
      onRefresh();
    } catch (requestError) {
      notify(getApiErrorMessage(requestError, t("healthPortal.common.saveError")), { type: "error" });
    } finally {
      setBusy("");
    }
  };

  const entries = [
    ...(applications?.doctors || []).map((profile) => ({ type: "doctor", profile, person: profile.userId })),
    ...(applications?.hospitals || []).map((profile) => ({ type: "hospital", profile, person: profile.ownerId })),
  ];
  if (!entries.length) return <Card><EmptyState icon={ShieldCheck} title={t("healthPortal.applications.empty")} description={t("healthPortal.applications.emptyDescription")} /></Card>;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {entries.map(({ type, profile, person }) => (
        <Card key={`${type}-${profile.id}`} className="flex flex-col gap-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <Badge variant={type === "doctor" ? "blue" : "red"}>{t(`healthPortal.applications.type.${type}`)}</Badge>
              <h2 className="mt-2 text-lg font-bold text-forest-900">{type === "doctor" ? `${t("healthPortal.common.doctorPrefix")} ${person?.name || ""}` : profile.name}</h2>
            </div>
            <Badge variant={statusVariant[profile.status]}>{t(`healthPortal.status.${profile.status}`)}</Badge>
          </div>
          <dl className="grid gap-1 text-sm text-slate-700">
            {type === "doctor" ? (
              <>
                <div><dt className="inline font-semibold">{t("healthPortal.provider.licenseNumber")}: </dt><dd className="inline">{profile.licenseNumber}</dd></div>
                <div><dt className="inline font-semibold">{t("healthPortal.provider.specialization")}: </dt><dd className="inline">{profile.specialization}</dd></div>
                {profile.qualifications?.length > 0 && <div><dt className="inline font-semibold">{t("healthPortal.provider.qualifications")}: </dt><dd className="inline">{joinList(profile.qualifications)}</dd></div>}
                <div><dt className="inline font-semibold">{t("healthPortal.provider.experienceYears")}: </dt><dd className="inline">{profile.experienceYears}</dd></div>
              </>
            ) : (
              <>
                <div><dt className="inline font-semibold">{t("healthPortal.provider.registrationNumber")}: </dt><dd className="inline">{profile.registrationNumber}</dd></div>
                <div><dt className="inline font-semibold">{t("healthPortal.provider.phone")}: </dt><dd className="inline">{profile.contactPhone}</dd></div>
                {profile.departments?.length > 0 && <div><dt className="inline font-semibold">{t("healthPortal.hospitals.departments")}: </dt><dd className="inline">{joinList(profile.departments)}</dd></div>}
                {profile.branches?.length > 0 && <div><dt className="inline font-semibold">{t("healthPortal.hospitals.branches")}: </dt><dd className="inline">{profile.branches.map((branch) => `${branch.name} (${branch.address})`).join("; ")}</dd></div>}
              </>
            )}
            <div><dt className="inline font-semibold">{t("healthPortal.applications.applicant")}: </dt><dd className="inline">{[person?.name, person?.email, person?.phone].filter(Boolean).join(" · ")}</dd></div>
            <div><dt className="inline font-semibold">{t("healthPortal.applications.submitted")}: </dt><dd className="inline">{formatDate(profile.createdAt, locale)}</dd></div>
          </dl>
          <Input label={t("healthPortal.applications.note")} value={notes[profile.id] || ""} onChange={(event) => setNotes((current) => ({ ...current, [profile.id]: event.target.value }))} maxLength={1000} />
          <div className="mt-auto flex flex-wrap justify-end gap-2">
            <Button variant="danger" size="sm" isLoading={busy === `${profile.id}:reject`} disabled={Boolean(busy)} onClick={() => decide(type, profile, "reject")}>{t("healthPortal.applications.reject")}</Button>
            <Button size="sm" isLoading={busy === `${profile.id}:approve`} disabled={Boolean(busy)} onClick={() => decide(type, profile, "approve")}>{t("healthPortal.applications.approve")}</Button>
          </div>
        </Card>
      ))}
    </div>
  );
}

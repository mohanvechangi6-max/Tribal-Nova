import { CalendarClock, FileText, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import EmptyState from "../ui/EmptyState";
import Input from "../ui/Input";
import Modal from "../ui/Modal";
import Select from "../ui/Select";
import Skeleton from "../ui/Skeleton";
import { useToast } from "../ui/ToastProvider";
import { useAuth } from "../../context/AuthContext";
import { useSocket } from "../../context/SocketContext";
import { healthPortalService } from "../../services/healthPortalService";
import { getApiErrorMessage } from "../../utils/apiError";
import { StarRating, TextArea } from "./HealthFields";
import { RECORD_TYPES, doctorNameOf, formatDate, formatDateTime, formatTime, todayInIndia, toLocale, VISIT_MODES } from "./healthUtils";

function useLocale() {
  const { i18n } = useTranslation();
  return toLocale(i18n.resolvedLanguage);
}

function ModalFooter({ formId, onClose, saving, submitLabel, disabled }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <Button variant="secondary" onClick={onClose}>{t("healthPortal.common.cancel")}</Button>
      <Button type="submit" form={formId} isLoading={saving} disabled={disabled}>{submitLabel}</Button>
    </div>
  );
}

/** Date picker + live slot grid from the doctor's availability. */
export function SlotPicker({ doctorId, value, onChange }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const [date, setDate] = useState(todayInIndia());
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!doctorId || !date) return undefined;
    let active = true;
    setLoading(true);
    setError("");
    onChange("");
    healthPortalService.availability(doctorId, date)
      .then((result) => { if (active) setSlots(result.slots || []); })
      .catch((requestError) => {
        if (active) {
          setSlots([]);
          setError(getApiErrorMessage(requestError, t("healthPortal.booking.slotsError")));
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
    // onChange is intentionally excluded: callers pass inline setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doctorId, date, t]);

  return (
    <div className="grid gap-3">
      <Input type="date" label={t("healthPortal.booking.date")} value={date} min={todayInIndia()} max={todayInIndia(90)} onChange={(event) => setDate(event.target.value)} required />
      <div>
        <p className="text-sm font-semibold text-slate-800">{t("healthPortal.booking.chooseSlot")}</p>
        {loading ? (
          <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">{[0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-11" />)}</div>
        ) : error ? (
          <p className="mt-2 rounded-xl bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>
        ) : slots.length === 0 ? (
          <p className="mt-2 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">{t("healthPortal.booking.noSlots")}</p>
        ) : (
          <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4" role="radiogroup" aria-label={t("healthPortal.booking.chooseSlot")}>
            {slots.map((slot) => {
              const iso = new Date(slot.startsAt).toISOString();
              const selected = value === iso;
              return (
                <button
                  key={iso}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={!slot.available}
                  onClick={() => onChange(iso)}
                  className={`min-h-11 rounded-xl border px-2 text-sm font-semibold transition-colors ${selected ? "border-forest-700 bg-forest-700 text-white" : slot.available ? "border-forest-200 bg-white text-forest-800 hover:bg-forest-50" : "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through"}`}
                >
                  {formatTime(slot.startsAt, locale)}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/** Book a new appointment, or reschedule an existing one when `appointment` is passed. */
export function BookingModal({ open, onClose, doctor, appointment, initialHospitalId, onDone }) {
  const { t } = useTranslation();
  const { notify } = useToast();
  const isReschedule = Boolean(appointment);
  const doctorId = isReschedule ? appointment.doctorId?._id : doctor?.id;
  const doctorHospitals = (doctor?.hospitalIds || []).filter((hospital) => hospital && typeof hospital === "object");
  const [hospitalId, setHospitalId] = useState("");
  const [visitMode, setVisitMode] = useState("in_person");
  const [startsAt, setStartsAt] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setHospitalId(doctorHospitals.some((hospital) => hospital._id === initialHospitalId) ? initialHospitalId : doctorHospitals[0]?._id || "");
    setVisitMode(doctor?.consultationModes?.[0] || "in_person");
    setStartsAt("");
    setReason("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, doctor?.id, appointment?._id]);

  const submit = async (event) => {
    event.preventDefault();
    if (!startsAt) {
      notify(t("healthPortal.booking.chooseSlotFirst"), { type: "error" });
      return;
    }
    setSaving(true);
    try {
      if (isReschedule) await healthPortalService.updateAppointment(appointment._id, { startsAt });
      else await healthPortalService.createAppointment({ doctorId, hospitalId, startsAt, visitMode, reason: reason.trim() });
      notify(t(isReschedule ? "healthPortal.booking.rescheduled" : "healthPortal.booking.booked"), { type: "success" });
      onDone();
      onClose();
    } catch (requestError) {
      notify(getApiErrorMessage(requestError, t("healthPortal.booking.error")), { type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const name = isReschedule ? doctorNameOf(appointment.doctorId) : doctor?.name;
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t(isReschedule ? "healthPortal.booking.rescheduleTitle" : "healthPortal.booking.title")}
      description={`${t("healthPortal.common.doctorPrefix")} ${name || ""} · ${isReschedule ? appointment.doctorId?.specialization || "" : doctor?.specialization || ""}`}
      footer={<ModalFooter formId="health-booking-form" onClose={onClose} saving={saving} submitLabel={t(isReschedule ? "healthPortal.booking.confirmReschedule" : "healthPortal.booking.confirm")} disabled={!startsAt || (!isReschedule && !hospitalId)} />}
    >
      <form id="health-booking-form" className="grid gap-4" onSubmit={submit}>
        {!isReschedule && (
          <>
            <Select label={t("healthPortal.booking.hospital")} value={hospitalId} onChange={(event) => setHospitalId(event.target.value)} required>
              {doctorHospitals.map((hospital) => <option key={hospital._id} value={hospital._id}>{hospital.name}</option>)}
            </Select>
            <Select label={t("healthPortal.booking.visitMode")} value={visitMode} onChange={(event) => setVisitMode(event.target.value)}>
              {(doctor?.consultationModes?.length ? doctor.consultationModes : VISIT_MODES).map((mode) => <option key={mode} value={mode}>{t(`healthPortal.visitModes.${mode}`)}</option>)}
            </Select>
          </>
        )}
        {open && doctorId && <SlotPicker doctorId={doctorId} value={startsAt} onChange={setStartsAt} />}
        {!isReschedule && (
          <TextArea label={t("healthPortal.booking.reason")} placeholder={t("healthPortal.booking.reasonPlaceholder")} value={reason} onChange={(event) => setReason(event.target.value)} maxLength={1000} />
        )}
        {isReschedule && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{t("healthPortal.booking.rescheduleNote")}</p>}
      </form>
    </Modal>
  );
}

/** Provider adds a walk-in patient by their GMH patient ID. */
export function WalkInModal({ open, onClose, doctors, hospitals, onDone }) {
  const { t } = useTranslation();
  const { notify } = useToast();
  const [patientId, setPatientId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [hospitalId, setHospitalId] = useState("");
  const [visitMode, setVisitMode] = useState("in_person");
  const [startsAt, setStartsAt] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPatientId("");
    setDoctorId(doctors[0]?.id || "");
    setHospitalId(hospitals[0]?.id || "");
    setVisitMode("in_person");
    setStartsAt("");
    setReason("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await healthPortalService.createAppointment({ appointmentType: "walk_in", patientId: patientId.trim().toUpperCase(), doctorId, hospitalId, startsAt, visitMode, reason: reason.trim() });
      notify(t("healthPortal.walkIn.added"), { type: "success" });
      onDone();
      onClose();
    } catch (requestError) {
      notify(getApiErrorMessage(requestError, t("healthPortal.booking.error")), { type: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={t("healthPortal.walkIn.title")} description={t("healthPortal.walkIn.description")}
      footer={<ModalFooter formId="health-walkin-form" onClose={onClose} saving={saving} submitLabel={t("healthPortal.walkIn.submit")} disabled={!startsAt || !doctorId || !hospitalId || !patientId.trim()} />}>
      <form id="health-walkin-form" className="grid gap-4" onSubmit={submit}>
        <Input label={t("healthPortal.walkIn.patientId")} placeholder="GMH-2026-XXXXXXXX" value={patientId} onChange={(event) => setPatientId(event.target.value)} required maxLength={40} />
        <Select label={t("healthPortal.booking.doctor")} value={doctorId} onChange={(event) => setDoctorId(event.target.value)} required>
          {doctors.map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.name} · {doctor.specialization}</option>)}
        </Select>
        <Select label={t("healthPortal.booking.hospital")} value={hospitalId} onChange={(event) => setHospitalId(event.target.value)} required>
          {hospitals.map((hospital) => <option key={hospital.id} value={hospital.id}>{hospital.name}</option>)}
        </Select>
        <Select label={t("healthPortal.booking.visitMode")} value={visitMode} onChange={(event) => setVisitMode(event.target.value)}>
          {VISIT_MODES.map((mode) => <option key={mode} value={mode}>{t(`healthPortal.visitModes.${mode}`)}</option>)}
        </Select>
        {open && doctorId && <SlotPicker key={doctorId} doctorId={doctorId} value={startsAt} onChange={setStartsAt} />}
        <TextArea label={t("healthPortal.booking.reason")} value={reason} onChange={(event) => setReason(event.target.value)} maxLength={1000} />
      </form>
    </Modal>
  );
}

/** Real-time chat for a confirmed online consultation. */
export function ConsultationModal({ open, onClose, appointment }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { user } = useAuth();
  const { socket } = useSocket();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);
  const appointmentId = appointment?._id;

  useEffect(() => {
    if (!open || !appointmentId) return undefined;
    let active = true;
    setLoading(true);
    setError("");
    healthPortalService.consultationMessages(appointmentId)
      .then((result) => { if (active) setMessages(result.messages || []); })
      .catch((requestError) => { if (active) setError(getApiErrorMessage(requestError, t("healthPortal.consultation.loadError"))); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [open, appointmentId, t]);

  useEffect(() => {
    if (!open || !appointmentId || !socket) return undefined;
    const join = () => socket.emit("health:consultation:join", { appointmentId }, () => {});
    if (socket.connected) join();
    socket.on("connect", join);
    const handleMessage = (message) => {
      if (message?.appointmentId?.toString() !== appointmentId) return;
      setMessages((current) => (current.some((entry) => entry._id === message._id) ? current : [...current, message]));
    };
    socket.on("health:consultation:message", handleMessage);
    return () => {
      socket.off("connect", join);
      socket.off("health:consultation:message", handleMessage);
      socket.emit("health:consultation:leave", { appointmentId });
    };
  }, [open, appointmentId, socket]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages]);

  const send = async (event) => {
    event.preventDefault();
    const body = draft.trim();
    if (!body) return;
    setSending(true);
    try {
      const result = await healthPortalService.sendConsultationMessage(appointmentId, body);
      setMessages((current) => (current.some((entry) => entry._id === result.message._id) ? current : [...current, result.message]));
      setDraft("");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, t("healthPortal.consultation.sendError")));
    } finally {
      setSending(false);
    }
  };

  const readOnly = appointment?.status === "completed";
  return (
    <Modal open={open} onClose={onClose} className="max-w-2xl" title={t("healthPortal.consultation.title")}
      description={appointment ? `${t("healthPortal.common.doctorPrefix")} ${doctorNameOf(appointment.doctorId)} · ${appointment.patientId?.name || ""} · ${formatDateTime(appointment.startsAt, locale)}` : ""}
      footer={readOnly ? <p className="text-sm text-slate-600">{t("healthPortal.consultation.closed")}</p> : (
        <form className="flex gap-2" onSubmit={send}>
          <label className="sr-only" htmlFor="consultation-draft">{t("healthPortal.consultation.placeholder")}</label>
          <input id="consultation-draft" className="field-control flex-1" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={t("healthPortal.consultation.placeholder")} maxLength={4000} autoComplete="off" />
          <Button type="submit" isLoading={sending} disabled={!draft.trim()} aria-label={t("healthPortal.consultation.send")}><Send size={18} aria-hidden="true" /></Button>
        </form>
      )}>
      <p className="mb-3 rounded-xl bg-sky-50 p-3 text-xs leading-5 text-sky-900">{t("healthPortal.consultation.privacy")}</p>
      {error && <p className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
      <div ref={listRef} className="max-h-[45vh] space-y-3 overflow-y-auto" aria-live="polite">
        {loading ? <Skeleton className="h-24" /> : messages.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">{t("healthPortal.consultation.empty")}</p>
        ) : messages.map((message) => {
          const mine = (message.senderId?._id || message.senderId) === user?.id;
          return (
            <div key={message._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${mine ? "bg-forest-700 text-white" : "bg-slate-100 text-slate-800"}`}>
                <p className={`text-xs font-bold ${mine ? "text-forest-100" : "text-slate-600"}`}>{message.senderId?.name || ""}</p>
                <p className="mt-0.5 whitespace-pre-wrap break-words leading-6">{message.body}</p>
                <p className={`mt-1 text-[11px] ${mine ? "text-forest-100" : "text-slate-500"}`}>{formatTime(message.createdAt, locale)}</p>
              </div>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}

export function ReviewModal({ open, onClose, appointment, onDone }) {
  const { t } = useTranslation();
  const { notify } = useToast();
  const [doctorRating, setDoctorRating] = useState(5);
  const [hospitalRating, setHospitalRating] = useState(5);
  const [feedback, setFeedback] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) { setDoctorRating(5); setHospitalRating(5); setFeedback(""); }
  }, [open]);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await healthPortalService.createReview({ appointmentId: appointment._id, doctorRating, hospitalRating, feedback: feedback.trim() });
      notify(t("healthPortal.review.thanks"), { type: "success" });
      onDone(appointment._id);
      onClose();
    } catch (requestError) {
      const message = requestError?.response?.status === 409 ? t("healthPortal.review.already") : getApiErrorMessage(requestError, t("healthPortal.review.error"));
      notify(message, { type: "error" });
      if (requestError?.response?.status === 409) { onDone(appointment._id); onClose(); }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={t("healthPortal.review.title")} description={appointment ? `${t("healthPortal.common.doctorPrefix")} ${doctorNameOf(appointment.doctorId)} · ${appointment.hospitalId?.name || ""}` : ""}
      footer={<ModalFooter formId="health-review-form" onClose={onClose} saving={saving} submitLabel={t("healthPortal.review.submit")} />}>
      <form id="health-review-form" className="grid gap-4" onSubmit={submit}>
        <StarRating label={t("healthPortal.review.doctorRating")} value={doctorRating} onChange={setDoctorRating} />
        <StarRating label={t("healthPortal.review.hospitalRating")} value={hospitalRating} onChange={setHospitalRating} />
        <TextArea label={t("healthPortal.review.feedback")} value={feedback} onChange={(event) => setFeedback(event.target.value)} maxLength={2000} />
      </form>
    </Modal>
  );
}

/** Doctor adds a visit note / prescription / report for a confirmed patient. */
export function RecordModal({ open, onClose, appointment, onDone }) {
  const { t } = useTranslation();
  const { notify } = useToast();
  const [values, setValues] = useState({ recordType: "visit", title: "", notes: "", followUpAt: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) setValues({ recordType: "visit", title: "", notes: "", followUpAt: "" });
  }, [open]);
  const set = (field) => (event) => setValues((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await healthPortalService.createRecord({
        patientId: appointment.patientId?._id,
        appointmentId: appointment._id,
        recordType: values.recordType,
        title: values.title.trim(),
        notes: values.notes.trim(),
        ...(values.followUpAt ? { followUpAt: values.followUpAt } : {}),
      });
      notify(t("healthPortal.records.saved"), { type: "success" });
      onDone();
      onClose();
    } catch (requestError) {
      notify(getApiErrorMessage(requestError, t("healthPortal.records.saveError")), { type: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={t("healthPortal.records.addTitle")} description={appointment?.patientId?.name || ""}
      footer={<ModalFooter formId="health-record-form" onClose={onClose} saving={saving} submitLabel={t("healthPortal.records.save")} disabled={!values.title.trim() || !values.notes.trim()} />}>
      <form id="health-record-form" className="grid gap-4" onSubmit={submit}>
        <Select label={t("healthPortal.records.type")} value={values.recordType} onChange={set("recordType")}>
          {RECORD_TYPES.map((type) => <option key={type} value={type}>{t(`healthPortal.recordTypes.${type}`)}</option>)}
        </Select>
        <Input label={t("healthPortal.records.titleLabel")} value={values.title} onChange={set("title")} required maxLength={180} />
        <TextArea label={t("healthPortal.records.notes")} helperText={t("healthPortal.records.notesHelp")} value={values.notes} onChange={set("notes")} required maxLength={10000} rows={6} />
        <Input type="date" label={t("healthPortal.records.followUp")} value={values.followUpAt} min={todayInIndia()} onChange={set("followUpAt")} />
      </form>
    </Modal>
  );
}

export function RecordList({ records, emptyTitle, emptyDescription }) {
  const { t } = useTranslation();
  const locale = useLocale();
  if (!records.length) return <EmptyState icon={FileText} title={emptyTitle} description={emptyDescription} />;
  return (
    <ol className="space-y-3">
      {records.map((record) => (
        <li key={record._id} className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <Badge variant="blue">{t(`healthPortal.recordTypes.${record.recordType}`)}</Badge>
              <h3 className="mt-2 font-bold text-forest-900">{record.title}</h3>
            </div>
            <span className="text-xs text-slate-500">{formatDate(record.recordedAt, locale)}</span>
          </div>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{record.notes}</p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
            {doctorNameOf(record.doctorId) && <span>{t("healthPortal.common.doctorPrefix")} {doctorNameOf(record.doctorId)}</span>}
            {record.hospitalId?.name && <span>{record.hospitalId.name}</span>}
            {record.followUpAt && <span className="inline-flex items-center gap-1 font-semibold text-amber-800"><CalendarClock size={13} aria-hidden="true" />{t("healthPortal.records.followUp")}: {formatDate(record.followUpAt, locale)}</span>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Doctor reviews a confirmed patient's full history. */
export function PatientRecordsModal({ open, onClose, patient }) {
  const { t } = useTranslation();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open || !patient?._id) return undefined;
    let active = true;
    setLoading(true);
    setError("");
    healthPortalService.records(patient._id)
      .then((result) => { if (active) setRecords(result.records || []); })
      .catch((requestError) => { if (active) setError(getApiErrorMessage(requestError, t("healthPortal.records.loadError"))); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [open, patient?._id, t]);

  return (
    <Modal open={open} onClose={onClose} className="max-w-2xl" title={t("healthPortal.records.patientHistory")} description={patient?.name || ""}>
      {error && <p className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
      {loading ? <Skeleton className="h-32" /> : <RecordList records={records} emptyTitle={t("healthPortal.records.empty")} />}
    </Modal>
  );
}

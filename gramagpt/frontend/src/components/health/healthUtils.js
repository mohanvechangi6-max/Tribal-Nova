export const INDIA_TIMEZONE = "Asia/Kolkata";

export const BLOOD_GROUPS = ["unknown", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
export const GENDERS = ["female", "male", "other", "prefer_not_to_say"];
export const RECORD_TYPES = ["visit", "diagnosis", "prescription", "lab_report", "vaccination", "other"];
export const VISIT_MODES = ["in_person", "online"];
export const SLOT_MINUTES = [15, 20, 30, 45, 60];
export const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6];
export const SPECIALIZATIONS = [
  "General Medicine",
  "Pediatrics",
  "Gynecology",
  "Orthopedics",
  "Cardiology",
  "Dermatology",
  "ENT",
  "Ophthalmology",
  "Dental",
  "Psychiatry",
];

export const statusVariant = {
  requested: "amber",
  confirmed: "blue",
  completed: "green",
  cancelled: "gray",
  rejected: "red",
  pending: "amber",
  approved: "green",
};

const localeMap = { te: "te-IN", en: "en-IN", hi: "hi-IN" };
export function toLocale(language) {
  return localeMap[language] || "te-IN";
}

function format(value, locale, options) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(locale, { timeZone: INDIA_TIMEZONE, ...options }).format(date);
}

export const formatDateTime = (value, locale) => format(value, locale, { dateStyle: "medium", timeStyle: "short" });
export const formatDate = (value, locale) => format(value, locale, { dateStyle: "medium" });
export const formatTime = (value, locale) => format(value, locale, { timeStyle: "short" });

/** Today's date in India as YYYY-MM-DD (what the availability API expects). */
export function todayInIndia(offsetDays = 0) {
  const date = new Date(Date.now() + offsetDays * 86400000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: INDIA_TIMEZONE }).format(date);
}

/** Value for <input type="date"> from a stored ISO date. */
export function toDateInput(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", { timeZone: INDIA_TIMEZONE }).format(date);
}

/** "a, b\nc" -> ["a", "b", "c"] */
export function splitList(text) {
  return String(text || "")
    .split(/[,\n]/)
    .map((entry) => entry.trim())
    .filter(Boolean);
}

export const joinList = (list) => (Array.isArray(list) ? list.join(", ") : "");

export const doctorNameOf = (doctor) => doctor?.userId?.name || doctor?.name || "";

export function isUpcoming(appointment) {
  return ["requested", "confirmed"].includes(appointment.status) && new Date(appointment.endsAt || appointment.startsAt).getTime() > Date.now();
}

export function mapsLink(name, address) {
  return `https://www.openstreetmap.org/search?query=${encodeURIComponent([name, address].filter(Boolean).join(", "))}`;
}

export const textareaClass =
  "field-control min-h-24 py-3 focus:border-forest-600 focus:ring-2 focus:ring-forest-100";

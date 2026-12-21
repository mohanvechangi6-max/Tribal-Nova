// Alert types, alert settings, and the two ways an alert can reach someone outside the page:
// a phone/computer notification and a spoken alert.
import { pickVoice, splitForSpeech, voiceLanguages } from "./speech";

export const NOTIFICATION_CATEGORIES = [
  "government",
  "education",
  "agriculture",
  "health",
  "emergency",
  "application",
  "community",
  "library",
  "general",
];

const categoryByType = {
  complaint: "application",
  forum: "community",
  health: "health",
  scheme: "government",
};

export function notificationCategory(notification) {
  if (NOTIFICATION_CATEGORIES.includes(notification?.category)) return notification.category;
  return categoryByType[notification?.type] || "general";
}

export const isEmergency = (notification) => notificationCategory(notification) === "emergency";

export const notificationDestinations = {
  Complaint: "/complaints",
  Announcement: "/announcements",
  ForumPost: "/community",
  Appointment: "/health",
  MedicalRecord: "/health",
  Scheme: "/schemes",
};

/* ---------------- Settings (kept on this device) ---------------- */

const SETTINGS_KEY = "tribalnova-alert-settings";
const SETTINGS_EVENT = "tribalnova:alert-settings";
const defaultSettings = { voice: false, emergencyVoice: true, device: false };

export function getAlertSettings() {
  try {
    return { ...defaultSettings, ...JSON.parse(window.localStorage.getItem(SETTINGS_KEY) || "{}") };
  } catch {
    return { ...defaultSettings };
  }
}

export function saveAlertSettings(settings) {
  window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  window.dispatchEvent(new CustomEvent(SETTINGS_EVENT, { detail: settings }));
}

export function onAlertSettingsChange(listener) {
  const handler = (event) => listener(event.detail);
  window.addEventListener(SETTINGS_EVENT, handler);
  return () => window.removeEventListener(SETTINGS_EVENT, handler);
}

export function clearAlertSettings() {
  window.localStorage.removeItem(SETTINGS_KEY);
}

/* ---------------- Phone / computer notifications ---------------- */

export const deviceAlertsSupported = () => typeof window !== "undefined" && "Notification" in window;

export function deviceAlertPermission() {
  return deviceAlertsSupported() ? window.Notification.permission : "unsupported";
}

export async function requestDeviceAlerts() {
  if (!deviceAlertsSupported()) return "unsupported";
  try {
    return await window.Notification.requestPermission();
  } catch {
    return window.Notification.permission;
  }
}

// Shows a system notification when the page is not in front, or always for emergencies.
export async function showDeviceAlert(notification, { force = false } = {}) {
  const settings = getAlertSettings();
  if (!settings.device || deviceAlertPermission() !== "granted") return false;
  if (!force && !isEmergency(notification) && document.visibilityState === "visible") return false;
  const options = {
    body: notification.body,
    tag: notification.id,
    requireInteraction: isEmergency(notification),
    data: { url: "/notifications" },
  };
  try {
    // Android only allows notifications through the service worker.
    const registration = await navigator.serviceWorker?.getRegistration?.();
    if (registration) {
      await registration.showNotification(notification.title, options);
      return true;
    }
    const shown = new window.Notification(notification.title, options);
    shown.onclick = () => {
      window.focus();
      if (window.location.pathname !== "/notifications") window.location.assign("/notifications");
      shown.close();
    };
    return true;
  } catch {
    return false;
  }
}

/* ---------------- Announcing each alert once ---------------- */

// Ids already shown or read aloud on this device, so an alert that arrives live and is then
// fetched again on sync (or seen by two parts of the app) is announced only once.
const ANNOUNCED_KEY = "tribalnova-announced-alerts";

function announcedIds() {
  try {
    return new Set(JSON.parse(window.localStorage.getItem(ANNOUNCED_KEY) || "[]"));
  } catch {
    return new Set();
  }
}

function markAnnounced(id) {
  const ids = [...announcedIds(), id].slice(-200);
  window.localStorage.setItem(ANNOUNCED_KEY, JSON.stringify(ids));
}

export function clearAnnounced() {
  window.localStorage.removeItem(ANNOUNCED_KEY);
}

// Shows and reads aloud one alert unless it was announced before. Returns true if it was new.
export function announceAlert(notification, locale) {
  if (!notification?.id || announcedIds().has(notification.id)) return false;
  markAnnounced(notification.id);
  void showDeviceAlert(notification);
  speakAlert(notification, locale);
  return true;
}

// After a sync: announces unread emergency alerts this device has not announced yet
// (for example ones that arrived while it was offline) and returns them.
export function announceNewEmergencies(notifications, locale) {
  return notifications
    .filter((item) => !item.readAt && isEmergency(item))
    .filter((item) => announceAlert(item, locale));
}

// One toast for a batch of emergency alerts (newest first), not one per alert.
export function emergencyToastText(items, t) {
  if (!items.length) return "";
  const [newest] = items;
  const heading = items.length > 1
    ? t("notificationsPage.emergency.title", { count: items.length })
    : newest.title;
  return `${heading}: ${newest.body}`;
}

/* ---------------- Spoken alerts ---------------- */

export function notificationSpeechText(notification) {
  return [notification.title, notification.body].filter(Boolean).join(". ");
}

// Reads a new alert aloud when voice alerts are on (or it is an emergency and emergency
// voice is on). Uses the page language's voice, Telugu by default.
export function speakAlert(notification, locale = "te") {
  const settings = getAlertSettings();
  if (!(settings.voice || (settings.emergencyVoice && isEmergency(notification)))) return false;
  if (typeof window.speechSynthesis === "undefined" || typeof window.SpeechSynthesisUtterance === "undefined") {
    return false;
  }
  const lang = voiceLanguages[locale] || voiceLanguages.te;
  const voice = pickVoice(window.speechSynthesis.getVoices(), lang);
  const chunks = splitForSpeech(notificationSpeechText(notification));
  try {
    chunks.forEach((chunk) => {
      const utterance = new window.SpeechSynthesisUtterance(chunk);
      utterance.lang = lang;
      utterance.rate = 0.95;
      if (voice) utterance.voice = voice;
      window.speechSynthesis.speak(utterance);
    });
    return chunks.length > 0;
  } catch {
    return false;
  }
}

// Village Map data kept in the browser so saved mandals open without internet.
const MANDALS_KEY = "gramagpt-map-mandals";
const MANDAL_PREFIX = "gramagpt-map-offline-";
const INDEX_KEY = "gramagpt-map-offline-index";

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const readSavedMandals = () => read(MANDALS_KEY);
export const saveMandals = (data) => write(MANDALS_KEY, data);

export function savedMandalIndex() {
  return read(INDEX_KEY) || {};
}

export function readOfflineMandal(key) {
  return read(MANDAL_PREFIX + key);
}

export function saveOfflineMandal(key, data) {
  const savedAt = new Date().toISOString();
  if (!write(MANDAL_PREFIX + key, { ...data, savedAt })) return null;
  write(INDEX_KEY, { ...savedMandalIndex(), [key]: savedAt });
  return savedAt;
}

export function removeOfflineMandal(key) {
  localStorage.removeItem(MANDAL_PREFIX + key);
  const index = savedMandalIndex();
  delete index[key];
  write(INDEX_KEY, index);
}

// Keeps a viewed village profile in the offline copy of its mandal.
export function saveOfflineProfile(mandalKey, placeId, profile) {
  const saved = readOfflineMandal(mandalKey);
  if (!saved) return;
  write(MANDAL_PREFIX + mandalKey, { ...saved, profiles: { ...(saved.profiles || {}), [placeId]: profile } });
}

export function distanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (value) => (value * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function directionsLinks(destination, origin) {
  const to = `${destination.latitude},${destination.longitude}`;
  const from = origin ? `${origin.latitude},${origin.longitude}` : "";
  return {
    osm: `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${encodeURIComponent(from)}%3B${encodeURIComponent(to)}`,
    google: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(to)}${from ? `&origin=${encodeURIComponent(from)}` : ""}`,
  };
}

// Village Map data: mandal boundaries (saved file) plus villages and facilities from
// OpenStreetMap. Overpass is tried first (one query per mandal); when it is down the
// Nominatim search API is used, at most one request per second as its policy requires.
// Results are cached in MongoDB so each mandal is fetched rarely.
import { readFileSync } from "node:fs";
import MapCache from "../models/MapCache.js";
import AppError from "../utils/appError.js";

const mandalFile = JSON.parse(readFileSync(new URL("../data/alluriMandals.json", import.meta.url), "utf8"));

export const MANDALS = mandalFile.mandals;
export const MANDAL_SOURCE = { source: mandalFile.source, sourceUrl: mandalFile.sourceUrl, fetchedAt: mandalFile.fetchedAt };
export const PLACE_GROUPS = ["villages", "facilities"];
export const LAYERS = ["villages", "hospitals", "schools", "agriculture", "government"];

const userAgent = "TribalNova-village-portal/1.0";
const cacheDays = 14;
const partialCacheHours = 1;
const nominatimGapMs = 1100;
const overpassMirrors = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];
const overpassPauseMs = 15 * 60 * 1000;

export function getMandal(key) {
  return MANDALS.find((mandal) => mandal.key === key) || null;
}

/* ---------------- Geometry ---------------- */

function inRing(lat, lon, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function inPolygon(lat, lon, rings) {
  if (!rings.length || !inRing(lat, lon, rings[0])) return false;
  return !rings.slice(1).some((hole) => inRing(lat, lon, hole));
}

// GeoJSON stores [longitude, latitude].
export function pointInGeometry(lat, lon, geometry) {
  if (!geometry) return false;
  if (geometry.type === "Polygon") return inPolygon(lat, lon, geometry.coordinates);
  if (geometry.type === "MultiPolygon") return geometry.coordinates.some((polygon) => inPolygon(lat, lon, polygon));
  return false;
}

function inBounds(lat, lon, bounds) {
  return bounds && lat >= bounds.south && lat <= bounds.north && lon >= bounds.west && lon <= bounds.east;
}

export function pointInMandal(lat, lon, mandal) {
  if (!inBounds(lat, lon, mandal.bounds)) return false;
  return mandal.boundary ? pointInGeometry(lat, lon, mandal.boundary) : true;
}

export function findMandalForPoint(lat, lon) {
  return MANDALS.find((mandal) => mandal.boundary && pointInMandal(lat, lon, mandal))
    || MANDALS.find((mandal) => !mandal.boundary && pointInMandal(lat, lon, mandal))
    || null;
}

export function distanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (value) => (value * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const DISTRICT_BOUNDS = MANDALS.reduce((box, mandal) => ({
  south: Math.min(box.south, mandal.bounds.south),
  north: Math.max(box.north, mandal.bounds.north),
  west: Math.min(box.west, mandal.bounds.west),
  east: Math.max(box.east, mandal.bounds.east),
}), { south: 90, north: -90, west: 180, east: -180 });

/* ---------------- Classification ---------------- */

const VILLAGE_TYPES = new Set(["village", "hamlet", "town", "isolated_dwelling"]);
const HEALTH_NAME = /hospital|health|\bphc\b|\bchc\b|clinic|dispensary|ఆసుపత్రి|ఆరోగ్య/i;
const AGRI_NAME = /rythu|raithu|agri|horticult|coffee|market|seed|krishi|\bkvk\b|వ్యవసాయ|రైతు/i;
const TAG_LAYERS = {
  amenity: {
    hospital: "hospitals", clinic: "hospitals", doctors: "hospitals", pharmacy: "hospitals",
    school: "schools", college: "schools", university: "schools", kindergarten: "schools",
    marketplace: "agriculture",
    townhall: "government", police: "government", post_office: "government", bank: "government", courthouse: "government",
  },
  healthcare: "hospitals",
  shop: { agrarian: "agriculture", farm: "agriculture" },
  office: { government: "government" },
};

// Decides the map layer of a facility from its OpenStreetMap tag and name.
export function classifyFacility(category, type, name = "") {
  const byTag = typeof TAG_LAYERS[category] === "string" ? TAG_LAYERS[category] : TAG_LAYERS[category]?.[type];
  if (!byTag) return null;
  // Some hospitals are tagged as colleges in OpenStreetMap; the name decides.
  if (/hospital|ఆసుపత్రి/i.test(name)) return "hospitals";
  if (HEALTH_NAME.test(name) && byTag !== "schools") return "hospitals";
  if (AGRI_NAME.test(name) && ["government", "agriculture"].includes(byTag)) return "agriculture";
  return byTag;
}

function feature({ id, name, nameTe, layer, kind, latitude, longitude, phone, hours }) {
  return {
    id,
    name: name || "",
    nameTe: nameTe || "",
    layer,
    kind,
    latitude: Math.round(latitude * 100000) / 100000,
    longitude: Math.round(longitude * 100000) / 100000,
    phone: phone || "",
    hours: hours || "",
    source: "osm",
  };
}

// Turns one Nominatim search result into a map feature, or null if it does not belong on the map.
export function parseNominatimResult(item) {
  const latitude = Number(item.lat);
  const longitude = Number(item.lon);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  const name = item.namedetails?.name || item.name || "";
  const base = {
    id: `${item.osm_type}/${item.osm_id}`,
    name,
    nameTe: item.namedetails?.["name:te"] || "",
    latitude,
    longitude,
    phone: item.extratags?.phone || item.extratags?.["contact:phone"] || "",
    hours: item.extratags?.opening_hours || "",
  };
  if (item.category === "place") {
    if (!VILLAGE_TYPES.has(item.type) || !name) return null;
    return feature({ ...base, layer: "villages", kind: item.type });
  }
  const layer = classifyFacility(item.category, item.type, name);
  return layer ? feature({ ...base, layer, kind: item.type }) : null;
}

// Turns one Overpass element into a map feature.
export function parseOverpassElement(element) {
  const tags = element.tags || {};
  const latitude = element.lat ?? element.center?.lat;
  const longitude = element.lon ?? element.center?.lon;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  const base = {
    id: `${element.type}/${element.id}`,
    name: tags.name || "",
    nameTe: tags["name:te"] || "",
    latitude,
    longitude,
    phone: tags.phone || tags["contact:phone"] || "",
    hours: tags.opening_hours || "",
  };
  if (tags.place) {
    if (!VILLAGE_TYPES.has(tags.place) || !tags.name) return null;
    return feature({ ...base, layer: "villages", kind: tags.place });
  }
  for (const category of ["amenity", "healthcare", "shop", "office"]) {
    if (!tags[category]) continue;
    const layer = classifyFacility(category, tags[category], tags.name || "");
    if (layer) return feature({ ...base, layer, kind: tags[category] });
  }
  return null;
}

/* ---------------- OpenStreetMap clients ---------------- */

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let nominatimChain = Promise.resolve();
let lastNominatimAt = 0;

// All Nominatim requests from this server go through one queue, one per second.
function nominatim(params) {
  const run = nominatimChain.then(async () => {
    const wait = lastNominatimAt + nominatimGapMs - Date.now();
    if (wait > 0) await sleep(wait);
    lastNominatimAt = Date.now();
    const url = new URL("https://nominatim.openstreetmap.org/search");
    for (const [key, value] of Object.entries({ format: "jsonv2", ...params })) url.searchParams.set(key, String(value));
    const response = await fetch(url, {
      headers: { "User-Agent": userAgent, "Accept-Language": "en" },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`Nominatim responded ${response.status}`);
    return response.json();
  });
  nominatimChain = run.catch(() => {});
  return run;
}

const viewbox = (bounds) => `${bounds.west},${bounds.north},${bounds.east},${bounds.south}`;

const VILLAGE_QUERIES = [["[place=village]", 4], ["[place=hamlet]", 4], ["[place=town]", 1]];
const FACILITY_QUERIES = [
  "[amenity=hospital]", "[healthcare=hospital]", "[healthcare=centre]", "[healthcare=clinic]", "[amenity=clinic]",
  "[amenity=doctors]", "[amenity=pharmacy]",
  "[amenity=school]", "[amenity=college]", "[amenity=university]", "[amenity=kindergarten]",
  "[amenity=marketplace]", "[shop=agrarian]", "[shop=farm]",
  "[office=government]", "[amenity=townhall]", "[amenity=police]", "[amenity=post_office]", "[amenity=bank]", "[amenity=courthouse]",
].map((query) => [query, 2]);

async function fetchGroupFromNominatim(mandal, group) {
  const queries = group === "villages" ? VILLAGE_QUERIES : FACILITY_QUERIES;
  const found = new Map();
  let failures = 0;
  for (const [query, maxPages] of queries) {
    const excluded = [];
    for (let page = 0; page < maxPages; page += 1) {
      let results;
      try {
        results = await nominatim({
          q: query,
          viewbox: viewbox(mandal.bounds),
          bounded: 1,
          limit: 50,
          namedetails: 1,
          extratags: 1,
          ...(excluded.length ? { exclude_place_ids: excluded.join(",") } : {}),
        });
      } catch {
        failures += 1;
        break;
      }
      for (const item of results) {
        excluded.push(item.place_id);
        const parsed = parseNominatimResult(item);
        if (parsed && pointInMandal(parsed.latitude, parsed.longitude, mandal)) found.set(parsed.id, parsed);
      }
      if (results.length < 50) break;
    }
  }
  if (failures === queries.length) throw new Error("Nominatim could not be reached");
  return { features: [...found.values()], partial: failures > 0, source: "openstreetmap-nominatim" };
}

let overpassPausedUntil = 0;

async function fetchMandalFromOverpass(mandal) {
  if (Date.now() < overpassPausedUntil || !mandal.osm?.startsWith("relation/")) return null;
  const areaId = 3600000000 + Number(mandal.osm.split("/")[1]);
  const query = `[out:json][timeout:25];area(id:${areaId})->.m;(`
    + 'node["place"~"^(village|hamlet|town|isolated_dwelling)$"](area.m);'
    + 'nwr["amenity"~"^(hospital|clinic|doctors|pharmacy|school|college|university|kindergarten|marketplace|townhall|police|post_office|bank|courthouse)$"](area.m);'
    + 'nwr["healthcare"](area.m);nwr["office"="government"](area.m);nwr["shop"~"^(agrarian|farm)$"](area.m);'
    + ");out center tags;";
  for (const mirror of overpassMirrors) {
    try {
      const response = await fetch(mirror, {
        method: "POST",
        headers: { "User-Agent": userAgent, "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ data: query }),
        signal: AbortSignal.timeout(20000),
      });
      if (!response.ok) continue;
      const json = await response.json();
      if (!Array.isArray(json.elements) || json.remark?.includes("error")) continue;
      const features = new Map();
      for (const element of json.elements) {
        const parsed = parseOverpassElement(element);
        if (parsed) features.set(parsed.id, parsed);
      }
      const all = [...features.values()];
      return {
        villages: all.filter((item) => item.layer === "villages"),
        facilities: all.filter((item) => item.layer !== "villages"),
      };
    } catch {
      // Try the next mirror.
    }
  }
  overpassPausedUntil = Date.now() + overpassPauseMs;
  return null;
}

/* ---------------- Cached access ---------------- */

const inflight = new Map();
const cacheKey = (mandal, group) => `mandal:${mandal.key}:${group}:v1`;

async function saveCache(key, result) {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + (result.partial ? partialCacheHours * 3600000 : cacheDays * 86400000));
  await MapCache.updateOne(
    { key },
    { $set: { data: result.features, source: result.source, partial: Boolean(result.partial), fetchedAt: now, expiresAt } },
    { upsert: true },
  );
  return { features: result.features, source: result.source, partial: Boolean(result.partial), fetchedAt: now };
}

async function refreshGroup(mandal, group) {
  const overpass = await fetchMandalFromOverpass(mandal);
  if (overpass) {
    const saved = {};
    for (const name of PLACE_GROUPS) {
      saved[name] = await saveCache(cacheKey(mandal, name), { features: overpass[name], source: "openstreetmap-overpass" });
    }
    return saved[group];
  }
  return saveCache(cacheKey(mandal, group), await fetchGroupFromNominatim(mandal, group));
}

// Villages or facilities of one mandal from OpenStreetMap, served from cache when fresh.
export async function getMandalPlaces(mandal, group) {
  const key = cacheKey(mandal, group);
  const cached = await MapCache.findOne({ key }).lean();
  if (cached && cached.expiresAt > new Date()) {
    return { features: cached.data, source: cached.source, partial: cached.partial, fetchedAt: cached.fetchedAt };
  }
  if (!inflight.has(key)) {
    inflight.set(key, refreshGroup(mandal, group).finally(() => inflight.delete(key)));
  }
  try {
    return await inflight.get(key);
  } catch {
    if (cached) return { features: cached.data, source: cached.source, partial: true, fetchedAt: cached.fetchedAt, stale: true };
    throw new AppError("Map data could not be loaded from OpenStreetMap. Please try again later.", 503);
  }
}

const searchCache = new Map();
const searchCacheMs = 24 * 3600000;

// Free-text search for villages and places inside the district.
export async function searchOsmPlaces(text) {
  const queryText = text.trim().toLowerCase();
  const cached = searchCache.get(queryText);
  if (cached && cached.at > Date.now() - searchCacheMs) return cached.results;
  const results = await nominatim({
    q: text.trim(),
    viewbox: viewbox(DISTRICT_BOUNDS),
    bounded: 1,
    limit: 15,
    namedetails: 1,
  });
  const parsed = [];
  for (const item of results) {
    const place = parseNominatimResult(item);
    if (!place) continue;
    const mandal = findMandalForPoint(place.latitude, place.longitude);
    if (mandal) parsed.push({ ...place, mandalKey: mandal.key });
  }
  if (searchCache.size > 500) searchCache.delete(searchCache.keys().next().value);
  searchCache.set(queryText, { at: Date.now(), results: parsed });
  return parsed;
}

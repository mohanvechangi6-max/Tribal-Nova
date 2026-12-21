// Fetches the mandal boundaries of Alluri Sitharama Raju district from OpenStreetMap
// (Nominatim) and saves them to data/alluriMandals.json for the Village Map.
// Run rarely: node scripts/fetchMandalBoundaries.js
// Nominatim usage policy: at most one request per second, identify the application.
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const outputFile = path.join(here, "..", "data", "alluriMandals.json");
const userAgent = "TribalNova-village-portal/1.0";

// The 22 mandals of the district, with spellings OpenStreetMap may use.
const MANDALS = [
  { key: "paderu", name: "Paderu", telugu: "పాడేరు", aliases: ["Paderu"] },
  { key: "araku-valley", name: "Araku Valley", telugu: "అరకు వ్యాలీ", aliases: ["Araku Valley", "Araku"] },
  { key: "ananthagiri", name: "Ananthagiri", telugu: "అనంతగిరి", aliases: ["Ananthagiri", "Anantagiri"] },
  { key: "dumbriguda", name: "Dumbriguda", telugu: "డుంబ్రిగుడ", aliases: ["Dumbriguda"] },
  { key: "hukumpeta", name: "Hukumpeta", telugu: "హుకుంపేట", aliases: ["Hukumpeta"] },
  { key: "munchingiputtu", name: "Munchingiputtu", telugu: "ముంచింగిపుట్టు", aliases: ["Munchingiputtu", "Munchingi Puttu", "Munchingput"] },
  { key: "pedabayalu", name: "Pedabayalu", telugu: "పెదబయలు", aliases: ["Pedabayalu", "Peda Bayalu"] },
  { key: "g-madugula", name: "G. Madugula", telugu: "జి. మాడుగుల", aliases: ["G. Madugula", "G.Madugula", "Gangaraju Madugula"] },
  { key: "chintapalli", name: "Chintapalli", telugu: "చింతపల్లి", aliases: ["Chintapalle", "Chintapalli"] },
  { key: "gk-veedhi", name: "G.K. Veedhi", telugu: "జి.కె. వీధి", aliases: ["Gudem Kotha Veedhi", "G.K. Veedhi", "Gudem Kothaveedhi", "Gudem"] },
  { key: "koyyuru", name: "Koyyuru", telugu: "కొయ్యూరు", aliases: ["Koyyuru", "Koyyur"] },
  { key: "rampachodavaram", name: "Rampachodavaram", telugu: "రంపచోడవరం", aliases: ["Rampachodavaram"] },
  { key: "addateegala", name: "Addateegala", telugu: "అడ్డతీగల", aliases: ["Addateegala"] },
  { key: "devipatnam", name: "Devipatnam", telugu: "దేవీపట్నం", aliases: ["Devipatnam"] },
  { key: "gangavaram", name: "Gangavaram", telugu: "గంగవరం", aliases: ["Gangavaram"] },
  { key: "maredumilli", name: "Maredumilli", telugu: "మారేడుమిల్లి", aliases: ["Maredumilli"] },
  { key: "rajavommangi", name: "Rajavommangi", telugu: "రాజవొమ్మంగి", aliases: ["Rajavommangi"] },
  { key: "y-ramavaram", name: "Y. Ramavaram", telugu: "వై. రామవరం", aliases: ["Y. Ramavaram", "Y.Ramavaram", "Yellavaram"] },
  { key: "chintur", name: "Chintur", telugu: "చింతూరు", aliases: ["Chintur", "Chinturu"] },
  { key: "kunavaram", name: "Kunavaram", telugu: "కూనవరం", aliases: ["Kunavaram"] },
  { key: "vr-puram", name: "Vararamachandrapuram", telugu: "వర రామచంద్రాపురం", aliases: ["Vararamachandrapuram", "V.R. Puram", "Vara Ramachandrapuram"] },
  { key: "yetapaka", name: "Yetapaka", telugu: "ఎటపాక", aliases: ["Yetapaka", "Etapaka"] },
];

// Loose box around the district, including the Rampachodavaram and Chintur side, which
// OpenStreetMap now places in Polavaram district. Each mandal records the district OSM gives.
const DISTRICT_BOX = { south: 17.2, north: 18.7, west: 80.8, east: 83.4 };
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function nominatim(params) {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  for (const [key, value] of Object.entries({ format: "jsonv2", ...params })) url.searchParams.set(key, value);
  const response = await fetch(url, { headers: { "User-Agent": userAgent, "Accept-Language": "en" } });
  await sleep(1100);
  if (!response.ok) throw new Error(`Nominatim ${response.status}`);
  return response.json();
}

const inDistrict = (lat, lon) => lat >= DISTRICT_BOX.south && lat <= DISTRICT_BOX.north && lon >= DISTRICT_BOX.west && lon <= DISTRICT_BOX.east;
const round = (value) => Math.round(value * 10000) / 10000;

function roundGeometry(geometry) {
  const walk = (coords) => (typeof coords[0] === "number" ? [round(coords[0]), round(coords[1])] : coords.map(walk));
  return { type: geometry.type, coordinates: walk(geometry.coordinates) };
}

async function findBoundary(mandal) {
  for (const alias of mandal.aliases) {
    const results = await nominatim({
      q: `${alias} Mandal, Andhra Pradesh`,
      polygon_geojson: "1",
      polygon_threshold: "0.003",
      addressdetails: "1",
      limit: "5",
    });
    const match = results.find((item) => item.category === "boundary" && item.type === "administrative"
      && inDistrict(Number(item.lat), Number(item.lon)) && ["Polygon", "MultiPolygon"].includes(item.geojson?.type));
    if (match) return { match, alias };
  }
  return null;
}

// The headquarters town must lie inside the mandal's own box: several names repeat elsewhere.
async function findHeadquarters(mandal, bounds) {
  for (const alias of mandal.aliases) {
    const area = bounds ? { viewbox: `${bounds.west},${bounds.north},${bounds.east},${bounds.south}`, bounded: "1" } : {};
    const results = await nominatim({ q: bounds ? alias : `${alias}, Andhra Pradesh`, limit: "5", ...area });
    const match = results.find((item) => item.category === "place" && inDistrict(Number(item.lat), Number(item.lon)));
    if (match) return match;
  }
  return null;
}

const output = [];
for (const mandal of MANDALS) {
  const boundary = await findBoundary(mandal);
  const boundaryBox = boundary ? boundary.match.boundingbox.map(Number) : null;
  const headquarters = await findHeadquarters(mandal, boundaryBox
    ? { south: boundaryBox[0], north: boundaryBox[1], west: boundaryBox[2], east: boundaryBox[3] }
    : null);
  const entry = { key: mandal.key, name: mandal.name, telugu: mandal.telugu };
  if (headquarters) entry.headquarters = { name: headquarters.name, latitude: round(Number(headquarters.lat)), longitude: round(Number(headquarters.lon)) };
  if (boundary) {
    const [south, north, west, east] = boundary.match.boundingbox.map(Number);
    entry.bounds = { south: round(south), north: round(north), west: round(west), east: round(east) };
    entry.boundary = roundGeometry(boundary.match.geojson);
    entry.osm = `${boundary.match.osm_type}/${boundary.match.osm_id}`;
    entry.district = boundary.match.address?.state_district || "";
    if (!entry.headquarters) entry.headquarters = { name: mandal.name, latitude: round(Number(boundary.match.lat)), longitude: round(Number(boundary.match.lon)) };
  } else if (entry.headquarters) {
    // No mapped boundary: use an area of about 12 km around the headquarters town.
    const { latitude, longitude } = entry.headquarters;
    entry.bounds = { south: round(latitude - 0.11), north: round(latitude + 0.11), west: round(longitude - 0.11), east: round(longitude + 0.11) };
    entry.approximateArea = true;
  }
  console.log(`${mandal.name}: boundary=${boundary ? boundary.alias : "none"} hq=${entry.headquarters ? entry.headquarters.name : "none"}`);
  output.push(entry);
}

await mkdir(path.dirname(outputFile), { recursive: true });
await writeFile(outputFile, `${JSON.stringify({
  source: "OpenStreetMap contributors via Nominatim (ODbL)",
  sourceUrl: "https://www.openstreetmap.org/copyright",
  fetchedAt: new Date().toISOString(),
  mandals: output,
})}\n`);
console.log(`Saved ${output.length} mandals to ${outputFile}`);

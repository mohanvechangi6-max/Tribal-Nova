import MapPlace from "../models/MapPlace.js";
import Village from "../models/Village.js";
import VillageProfile, { VILLAGE_PROFILE_OPTIONS } from "../models/VillageProfile.js";
import {
  getMandal,
  getMandalPlaces,
  MANDAL_SOURCE,
  MANDALS,
  pointInMandal,
  searchOsmPlaces,
} from "../services/mapService.js";
import AppError from "../utils/appError.js";
import { ROLES } from "../utils/roles.js";

export const MAP_EDITOR_ROLES = [ROLES.VILLAGE_SECRETARY, ROLES.VILLAGE_ADMIN, ROLES.DISTRICT_ADMIN];

const canEditMap = (user) => user.roles?.some((role) => MAP_EDITOR_ROLES.includes(role));
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function requireMandal(key) {
  const mandal = getMandal(key);
  if (!mandal) throw new AppError("Mandal was not found", 404);
  return mandal;
}

function serializeMapPlace(place, user) {
  return {
    id: `place:${place._id.toString()}`,
    name: place.name,
    nameTe: "",
    layer: place.layer,
    kind: place.kind || "",
    latitude: place.latitude,
    longitude: place.longitude,
    phone: place.phone || "",
    hours: place.hours || "",
    village: place.village || "",
    notes: place.notes || "",
    source: "official",
    mandalKey: place.mandalKey,
    canManage: place.createdBy.toString() === user._id.toString() || user.roles?.includes(ROLES.DISTRICT_ADMIN),
  };
}

function serializeProfile(profile) {
  if (!profile) return null;
  return {
    placeId: profile.placeId,
    name: profile.name,
    mandalKey: profile.mandalKey,
    population: profile.population ?? null,
    households: profile.households ?? null,
    populationSource: profile.populationSource || "",
    drinkingWater: profile.drinkingWater || "",
    electricity: profile.electricity || "",
    roadConnectivity: profile.roadConnectivity || "",
    mobileNetwork: profile.mobileNetwork || "",
    notes: profile.notes || "",
    updatedAt: profile.updatedAt,
  };
}

export async function listMapMandals(request, response) {
  return response.status(200).json({
    success: true,
    data: {
      ...MANDAL_SOURCE,
      canEdit: canEditMap(request.user),
      profileOptions: VILLAGE_PROFILE_OPTIONS,
      mandals: MANDALS.map((mandal) => ({
        key: mandal.key,
        name: mandal.name,
        telugu: mandal.telugu,
        district: mandal.district || "",
        headquarters: mandal.headquarters,
        bounds: mandal.bounds,
        boundary: mandal.boundary || null,
        approximateArea: Boolean(mandal.approximateArea),
        osm: mandal.osm || "",
      })),
    },
  });
}

export async function getMandalPlaceGroup(request, response) {
  const mandal = requireMandal(request.params.mandalKey);
  const group = request.query.group || "villages";
  const osm = await getMandalPlaces(mandal, group);
  let extra = [];

  if (group === "facilities") {
    const places = await MapPlace.find({ mandalKey: mandal.key, isActive: true }).sort({ name: 1 }).limit(500).lean();
    extra = places.map((place) => serializeMapPlace(place, request.user));
  } else {
    // Villages registered in TribalNova that have coordinates inside this mandal.
    const villages = await Village.find({ isActive: true, latitude: { $ne: null }, longitude: { $ne: null } })
      .select("name latitude longitude")
      .limit(500)
      .lean();
    extra = villages
      .filter((village) => pointInMandal(village.latitude, village.longitude, mandal))
      .map((village) => ({
        id: `village:${village._id.toString()}`,
        name: village.name,
        nameTe: "",
        layer: "villages",
        kind: "village",
        latitude: village.latitude,
        longitude: village.longitude,
        phone: "",
        hours: "",
        source: "registered",
      }));
  }

  return response.status(200).json({
    success: true,
    data: {
      mandalKey: mandal.key,
      group,
      features: [...extra, ...osm.features],
      source: osm.source,
      partial: Boolean(osm.partial),
      stale: Boolean(osm.stale),
      fetchedAt: osm.fetchedAt,
    },
  });
}

export async function searchMap(request, response) {
  const text = request.query.q.trim();
  const lower = text.toLowerCase();
  const mandals = MANDALS
    .filter((mandal) => mandal.name.toLowerCase().includes(lower) || mandal.telugu.includes(text))
    .map((mandal) => ({ type: "mandal", key: mandal.key, name: mandal.name, telugu: mandal.telugu, district: mandal.district || "" }));

  const officialPlaces = await MapPlace.find({ isActive: true, name: new RegExp(escapeRegex(text), "i") }).limit(10).lean();
  let places = officialPlaces.map((place) => serializeMapPlace(place, request.user));
  let osmUnavailable = false;
  try {
    places = [...places, ...(await searchOsmPlaces(text))];
  } catch {
    osmUnavailable = true;
  }

  return response.status(200).json({ success: true, data: { mandals, places: places.slice(0, 25), osmUnavailable } });
}

const placeIdFrom = (request) => `${request.params.osmType}/${request.params.osmId}`;

export async function getVillageProfile(request, response) {
  const profile = await VillageProfile.findOne({ placeId: placeIdFrom(request) }).lean();
  return response.status(200).json({
    success: true,
    data: { profile: serializeProfile(profile), canEdit: canEditMap(request.user) },
  });
}

const profileFields = ["population", "households", "populationSource", "drinkingWater", "electricity", "roadConnectivity", "mobileNetwork", "notes"];

export async function saveVillageProfile(request, response) {
  const mandal = requireMandal(request.body.mandalKey);
  const update = { name: request.body.name, mandalKey: mandal.key, updatedBy: request.user._id };
  for (const field of profileFields) {
    if (request.body[field] !== undefined) update[field] = request.body[field];
  }
  const profile = await VillageProfile.findOneAndUpdate(
    { placeId: placeIdFrom(request) },
    { $set: update, $setOnInsert: { placeId: placeIdFrom(request) } },
    { new: true, upsert: true, runValidators: true },
  ).lean();
  return response.status(200).json({ success: true, data: { profile: serializeProfile(profile) } });
}

const placeFields = ["name", "layer", "kind", "village", "latitude", "longitude", "phone", "hours", "notes"];

export async function createMapPlace(request, response) {
  const mandal = requireMandal(request.body.mandalKey);
  const { latitude, longitude } = request.body;
  if (!pointInMandal(latitude, longitude, mandal)) {
    throw new AppError("The pinned location is outside the selected mandal", 400);
  }
  const values = Object.fromEntries(placeFields.filter((field) => request.body[field] !== undefined).map((field) => [field, request.body[field]]));
  const place = await MapPlace.create({ ...values, mandalKey: mandal.key, createdBy: request.user._id });
  return response.status(201).json({ success: true, data: { place: serializeMapPlace(place, request.user) } });
}

export async function deleteMapPlace(request, response) {
  const place = await MapPlace.findById(request.params.placeId);
  if (!place || !place.isActive) throw new AppError("Place was not found", 404);
  const allowed = place.createdBy.toString() === request.user._id.toString() || request.user.roles?.includes(ROLES.DISTRICT_ADMIN);
  if (!allowed) throw new AppError("You can only remove places you added", 403);
  place.isActive = false;
  await place.save();
  return response.status(200).json({ success: true, data: { id: `place:${place._id.toString()}` } });
}

import sharp from "sharp";
import { resolveContentVillage } from "./contentController.js";
import AgriListing from "../models/AgriListing.js";
import User from "../models/User.js";
import Village from "../models/Village.js";
import { generateCropDiagnosis } from "../services/aiService.js";
import { getCurrentWeather, getFarmForecast } from "../services/weatherService.js";
import AppError from "../utils/appError.js";
import { computeFarmAlerts } from "../utils/farmAlerts.js";
import { ROLES } from "../utils/roles.js";

const agmarknetResourceId = "9ef84268-d588-465a-a308-a864a43d0070";
const agmarknetSourceUrl = `https://www.data.gov.in/resource/${agmarknetResourceId}`;
const cacheDurationMs = 10 * 60 * 1000;
const marketCache = new Map();
const pendingMarketRequests = new Map();

export async function getAgricultureWeather(request, response) {
  const resolvedVillage = await resolveContentVillage(request, request.query.villageId);
  const village = await Village.findById(resolvedVillage._id)
    .select("name latitude longitude isSampleData")
    .lean();
  if (!Number.isFinite(village.latitude) || !Number.isFinite(village.longitude)) {
    throw new AppError("Weather coordinates have not been set for this village", 404);
  }
  const weather = await getCurrentWeather(village.latitude, village.longitude);
  return response.status(200).json({
    success: true,
    data: {
      weather,
      village: { id: village.id, name: village.name, isSampleData: village.isSampleData },
    },
  });
}

function priceValue(value) {
  if (value === undefined || value === null || value === "") return null;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}

async function requestMarketPrices(filters, apiKey) {
  const url = new URL(`https://api.data.gov.in/resource/${agmarknetResourceId}`);
  url.searchParams.set("api-key", apiKey);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", String(filters.limit));
  if (filters.state) url.searchParams.set("filters[state]", filters.state);
  if (filters.district) url.searchParams.set("filters[district]", filters.district);
  if (filters.commodity) url.searchParams.set("filters[commodity]", filters.commodity);

  let response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  } catch {
    throw new AppError("The market-price service is temporarily unreachable", 502);
  }
  if (!response.ok) {
    throw new AppError("The market-price service returned an error", 502);
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new AppError("The market-price service returned invalid data", 502);
  }
  if (!Array.isArray(payload.records)) {
    throw new AppError("The market-price service did not return price records", 502);
  }

  return {
    source: "data.gov.in Agmarknet",
    sourceUrl: agmarknetSourceUrl,
    lastUpdatedAt: new Date().toISOString(),
    prices: payload.records.map((record) => ({
      state: record.state || "",
      district: record.district || "",
      market: record.market || "",
      commodity: record.commodity || "",
      variety: record.variety || "",
      arrivalDate: record.arrival_date || "",
      minimumPrice: priceValue(record.min_price),
      maximumPrice: priceValue(record.max_price),
      modalPrice: priceValue(record.modal_price),
    })),
  };
}

export async function getMarketPrices(request, response) {
  const apiKey = process.env.DATA_GOV_IN_API_KEY?.trim();
  if (!apiKey) {
    throw new AppError("Market prices are unavailable because the data.gov.in API key is not configured", 503);
  }

  const filters = {
    state: request.query.state || "",
    district: request.query.district || "",
    commodity: request.query.commodity || "",
    limit: request.query.limit,
  };
  const cacheKey = JSON.stringify(filters);
  const cached = marketCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return response.status(200).json({ success: true, data: cached.value });
  }

  let pending = pendingMarketRequests.get(cacheKey);
  if (!pending) {
    pending = requestMarketPrices(filters, apiKey);
    pendingMarketRequests.set(cacheKey, pending);
  }
  try {
    const value = await pending;
    marketCache.set(cacheKey, { value, expiresAt: Date.now() + cacheDurationMs });
    return response.status(200).json({ success: true, data: value });
  } finally {
    pendingMarketRequests.delete(cacheKey);
  }
}

/* ---------------- Farm weather forecast ---------------- */

// Town-centre coordinates for places in Alluri Sitharama Raju district.
export const FARM_PLACES = {
  paderu: { name: "Paderu", latitude: 18.0833, longitude: 82.6667 },
  araku: { name: "Araku Valley", latitude: 18.3273, longitude: 82.8775 },
  chintapalli: { name: "Chintapalli", latitude: 17.8667, longitude: 82.35 },
  rampachodavaram: { name: "Rampachodavaram", latitude: 17.4417, longitude: 81.7806 },
  maredumilli: { name: "Maredumilli", latitude: 17.6, longitude: 81.7167 },
};

async function resolveForecastPlace(request) {
  const { latitude, longitude, place, villageId } = request.query;
  if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
    return { key: "device", name: null, latitude, longitude, source: "device" };
  }
  if (villageId) {
    const resolvedVillage = await resolveContentVillage(request, villageId);
    const village = await Village.findById(resolvedVillage._id).select("name latitude longitude").lean();
    if (Number.isFinite(village?.latitude) && Number.isFinite(village?.longitude)) {
      return { key: "village", name: village.name, latitude: village.latitude, longitude: village.longitude, source: "village" };
    }
  }
  const key = FARM_PLACES[place] ? place : "paderu";
  return { key, ...FARM_PLACES[key], source: "preset" };
}

export async function getFarmWeatherForecast(request, response) {
  const place = await resolveForecastPlace(request);
  const forecast = await getFarmForecast(place.latitude, place.longitude);
  return response.status(200).json({
    success: true,
    data: {
      place,
      forecast,
      alerts: computeFarmAlerts(forecast),
      places: Object.entries(FARM_PLACES).map(([key, value]) => ({ key, name: value.name })),
    },
  });
}

/* ---------------- Crop Doctor ---------------- */

export async function diagnoseCropPhoto(request, response) {
  if (!request.file) throw new AppError("Add a photo of the crop leaf or plant", 400);

  let image;
  try {
    // The photo is only analysed in memory; it is never stored.
    image = await sharp(request.file.buffer, { failOn: "error", limitInputPixels: 40_000_000 })
      .rotate()
      .resize({ width: 1280, height: 1280, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 82 })
      .toBuffer();
  } catch {
    throw new AppError("The uploaded image could not be decoded", 400);
  }

  const language = request.body.language || request.user.preferredLanguage || "te";
  const diagnosis = await generateCropDiagnosis({
    language,
    imageBase64: image.toString("base64"),
    mimeType: "image/jpeg",
    cropName: request.body.cropName?.trim() || "",
    symptoms: request.body.symptoms?.trim() || "",
  });

  return response.status(200).json({
    success: true,
    data: { diagnosis, analysedAt: new Date().toISOString() },
  });
}

/* ---------------- Marketplace: produce, buyers, equipment ---------------- */

const listingLifetimeMs = 60 * 24 * 60 * 60 * 1000;
const maxActiveListingsPerUser = 20;
const listingFields = ["type", "title", "item", "quantity", "unit", "price", "priceUnit", "mandal", "village", "contactName", "contactPhone", "description"];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function canManageListing(user, listing) {
  return listing.userId.toString() === user._id.toString() || user.roles?.includes(ROLES.DISTRICT_ADMIN);
}

function serializeListing(listing, user) {
  return {
    id: listing._id.toString(),
    type: listing.type,
    title: listing.title,
    item: listing.item,
    quantity: listing.quantity ?? null,
    unit: listing.unit ?? null,
    price: listing.price ?? null,
    priceUnit: listing.priceUnit ?? null,
    mandal: listing.mandal,
    village: listing.village || "",
    contactName: listing.contactName,
    contactPhone: listing.contactPhone,
    description: listing.description || "",
    status: listing.status,
    createdAt: listing.createdAt,
    expiresAt: listing.expiresAt,
    isMine: listing.userId.toString() === user._id.toString(),
    canManage: canManageListing(user, listing),
  };
}

export async function listAgriListings(request, response) {
  const filter = { status: "active", expiresAt: { $gt: new Date() } };
  if (request.query.type) filter.type = { $in: request.query.type.split(",") };
  if (request.query.mandal) filter.mandal = new RegExp(`^${escapeRegex(request.query.mandal)}$`, "i");
  if (request.query.q) {
    const matcher = new RegExp(escapeRegex(request.query.q), "i");
    filter.$or = [{ title: matcher }, { item: matcher }, { description: matcher }, { village: matcher }];
  }
  if (request.query.mine === "true") {
    filter.userId = request.user._id;
    delete filter.status;
    delete filter.expiresAt;
  }

  const listings = await AgriListing.find(filter).sort({ createdAt: -1 }).limit(60).lean();
  return response.status(200).json({
    success: true,
    data: { listings: listings.map((listing) => serializeListing(listing, request.user)) },
  });
}

export async function createAgriListing(request, response) {
  const activeCount = await AgriListing.countDocuments({
    userId: request.user._id,
    status: "active",
    expiresAt: { $gt: new Date() },
  });
  if (activeCount >= maxActiveListingsPerUser) {
    throw new AppError(`You can have at most ${maxActiveListingsPerUser} active posts. Close an old post first.`, 409);
  }

  const values = Object.fromEntries(listingFields
    .filter((field) => request.body[field] !== undefined && request.body[field] !== "")
    .map((field) => [field, request.body[field]]));
  const listing = await AgriListing.create({
    ...values,
    userId: request.user._id,
    expiresAt: new Date(Date.now() + listingLifetimeMs),
  });
  return response.status(201).json({
    success: true,
    data: { listing: serializeListing(listing, request.user) },
  });
}

async function findManageableListing(request) {
  const listing = await AgriListing.findById(request.params.listingId);
  if (!listing) throw new AppError("Post was not found", 404);
  if (!canManageListing(request.user, listing)) throw new AppError("You can only change your own posts", 403);
  return listing;
}

export async function closeAgriListing(request, response) {
  const listing = await findManageableListing(request);
  listing.status = "closed";
  await listing.save();
  return response.status(200).json({
    success: true,
    data: { listing: serializeListing(listing, request.user) },
  });
}

export async function deleteAgriListing(request, response) {
  const listing = await findManageableListing(request);
  await listing.deleteOne();
  return response.status(200).json({ success: true, data: { listingId: request.params.listingId } });
}

/* ---------------- Farmer registration ---------------- */

const farmerProfileFields = ["mandal", "village", "landAcres", "landType", "irrigation", "crops", "farmerGroup", "interests"];

function serializeFarmerProfile(profile) {
  return {
    isRegistered: Boolean(profile?.isRegistered),
    mandal: profile?.mandal || "",
    village: profile?.village || "",
    landAcres: profile?.landAcres ?? null,
    landType: profile?.landType || "",
    irrigation: profile?.irrigation || "",
    crops: profile?.crops || [],
    farmerGroup: profile?.farmerGroup || "",
    interests: profile?.interests || [],
    updatedAt: profile?.updatedAt || null,
  };
}

export async function getFarmerProfile(request, response) {
  const user = await User.findById(request.user._id).select("farmerProfile").lean();
  return response.status(200).json({
    success: true,
    data: { profile: serializeFarmerProfile(user?.farmerProfile) },
  });
}

export async function updateFarmerProfile(request, response) {
  const update = { "farmerProfile.isRegistered": true, "farmerProfile.updatedAt": new Date() };
  for (const field of farmerProfileFields) {
    if (request.body[field] !== undefined) update[`farmerProfile.${field}`] = request.body[field];
  }
  const user = await User.findByIdAndUpdate(request.user._id, { $set: update }, {
    new: true,
    runValidators: true,
  }).select("farmerProfile").lean();
  if (!user) throw new AppError("User was not found", 404);
  return response.status(200).json({
    success: true,
    data: { profile: serializeFarmerProfile(user.farmerProfile) },
  });
}

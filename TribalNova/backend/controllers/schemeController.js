import FavoriteScheme from "../models/FavoriteScheme.js";
import Scheme from "../models/Scheme.js";
import {
  emitDashboardCountersUpdatedForAllVillages,
  notifySchemePublished,
} from "../services/realtimeService.js";
import AppError from "../utils/appError.js";
import { ROLES } from "../utils/roles.js";

const schemeFields = [
  "name",
  "summary",
  "eligibility",
  "benefits",
  "requiredDocuments",
  "applicationProcedure",
  "category",
  "scope",
  "officialSourceUrl",
  "lastVerifiedAt",
  "status",
];

const isDistrictAdmin = (user) => user.roles.includes(ROLES.DISTRICT_ADMIN);
const canManageSchemes = (user) =>
  user.roles.some((role) => [ROLES.VILLAGE_ADMIN, ROLES.DISTRICT_ADMIN].includes(role));
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function getSchemeInput(body, includeVillageId = false) {
  const input = {};
  for (const field of schemeFields) {
    if (body[field] !== undefined) input[field] = body[field];
  }
  if (includeVillageId && body.villageId !== undefined) input.villageId = body.villageId;
  return input;
}

export async function listSchemes(request, response) {
  const filterParts = [];
  const districtAdmin = isDistrictAdmin(request.user);
  const villageAdmin = request.user.roles.includes(ROLES.VILLAGE_ADMIN);

  if (!districtAdmin) {
    const visibleScopes = [{ scope: { $in: ["central", "andhra-pradesh"] } }];
    if (request.user.villageId) visibleScopes.push({ villageId: request.user.villageId });
    filterParts.push({ $or: visibleScopes });
  }

  if (villageAdmin && request.user.villageId) {
    filterParts.push({
      $or: [{ status: "published" }, { villageId: request.user.villageId }],
    });
  } else if (!districtAdmin) {
    filterParts.push({ status: "published" });
  }

  if (request.query.category) filterParts.push({ category: request.query.category });
  if (request.query.status && canManageSchemes(request.user)) {
    filterParts.push({ status: request.query.status });
  }
  if (request.query.search) {
    const search = new RegExp(escapeRegex(request.query.search.trim().slice(0, 100)), "i");
    filterParts.push({ $or: [{ name: search }, { summary: search }] });
  }

  if (request.query.favoritesOnly) {
    const favorites = await FavoriteScheme.find({ userId: request.user._id }).select("schemeId").lean();
    const favoriteIds = favorites.map((favorite) => favorite.schemeId);
    if (!favoriteIds.length) {
      return response.status(200).json({
        success: true,
        data: { schemes: [], pagination: { page: request.query.page, limit: request.query.limit, total: 0 } },
      });
    }
    filterParts.push({ _id: { $in: favoriteIds } });
  }

  const filter = filterParts.length ? { $and: filterParts } : {};
  const page = request.query.page;
  const limit = request.query.limit;
  const [schemes, total, favorites] = await Promise.all([
    Scheme.find(filter)
      .sort({ lastVerifiedAt: -1, name: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Scheme.countDocuments(filter),
    FavoriteScheme.find({ userId: request.user._id }).select("schemeId").lean(),
  ]);
  const favoriteIds = new Set(favorites.map((favorite) => favorite.schemeId.toString()));

  return response.status(200).json({
    success: true,
    data: {
      schemes: schemes.map((scheme) => ({
        ...scheme,
        id: scheme._id.toString(),
        isFavorite: favoriteIds.has(scheme._id.toString()),
      })),
      pagination: { page, limit, total },
    },
  });
}

export async function getScheme(request, response) {
  const scheme = await Scheme.findById(request.params.schemeId).lean();
  if (!scheme) throw new AppError("Scheme was not found", 404);
  if (scheme.status !== "published") {
    const canViewDraft =
      isDistrictAdmin(request.user) ||
      (request.user.roles.includes(ROLES.VILLAGE_ADMIN) &&
        request.user.villageId?.toString() === scheme.villageId?.toString());
    if (!canViewDraft) throw new AppError("Scheme was not found", 404);
  }

  const favorite = await FavoriteScheme.exists({
    userId: request.user._id,
    schemeId: scheme._id,
  });

  return response.status(200).json({
    success: true,
    data: { scheme: { ...scheme, id: scheme._id.toString(), isFavorite: Boolean(favorite) } },
  });
}

export async function createScheme(request, response) {
  if (!canManageSchemes(request.user)) {
    throw new AppError("You do not have permission to manage schemes", 403);
  }
  const input = getSchemeInput(request.body, isDistrictAdmin(request.user));

  if (isDistrictAdmin(request.user)) {
    input.villageId = request.body.villageId || null;
  } else {
    if (!request.user.villageId) {
      throw new AppError("A village must be assigned before creating a village scheme", 400);
    }
    input.scope = "andhra-pradesh";
    input.villageId = request.user.villageId;
  }

  const scheme = await Scheme.create({
    ...input,
    createdBy: request.user._id,
    isSampleData: false,
  });
  await emitDashboardCountersUpdatedForAllVillages();
  if (scheme.status === "published") await notifySchemePublished(scheme, request.user._id);

  return response.status(201).json({
    success: true,
    data: { scheme: { ...scheme.toObject(), id: scheme.id, isFavorite: false } },
  });
}

async function findManageableScheme(schemeId, user) {
  const scheme = await Scheme.findById(schemeId);
  if (!scheme) throw new AppError("Scheme was not found", 404);

  if (
    !isDistrictAdmin(user) &&
    (!user.roles.includes(ROLES.VILLAGE_ADMIN) ||
      !user.villageId ||
      scheme.villageId?.toString() !== user.villageId.toString())
  ) {
    throw new AppError("You do not have permission to manage this scheme", 403);
  }
  return scheme;
}

export async function updateScheme(request, response) {
  if (!canManageSchemes(request.user)) {
    throw new AppError("You do not have permission to manage schemes", 403);
  }
  const scheme = await findManageableScheme(request.params.schemeId, request.user);
  const input = getSchemeInput(request.body, isDistrictAdmin(request.user));

  if (isDistrictAdmin(request.user)) {
    if (request.body.villageId !== undefined) input.villageId = request.body.villageId || null;
  } else {
    input.scope = "andhra-pradesh";
    input.villageId = request.user.villageId;
  }

  const wasPublished = scheme.status === "published";
  Object.assign(scheme, input);
  await scheme.save();
  await emitDashboardCountersUpdatedForAllVillages();
  if (!wasPublished && scheme.status === "published") {
    await notifySchemePublished(scheme, request.user._id);
  }

  return response.status(200).json({
    success: true,
    data: { scheme: { ...scheme.toObject(), id: scheme.id } },
  });
}

export async function archiveScheme(request, response) {
  if (!canManageSchemes(request.user)) {
    throw new AppError("You do not have permission to manage schemes", 403);
  }
  const scheme = await findManageableScheme(request.params.schemeId, request.user);
  scheme.status = "archived";
  await scheme.save();
  await emitDashboardCountersUpdatedForAllVillages();

  return response.status(200).json({
    success: true,
    message: "Scheme was archived",
    data: { schemeId: scheme.id },
  });
}

export async function addFavorite(request, response) {
  const scheme = await Scheme.findById(request.params.schemeId).select("status");
  if (!scheme || scheme.status !== "published") {
    throw new AppError("Published scheme was not found", 404);
  }

  await FavoriteScheme.findOneAndUpdate(
    { userId: request.user._id, schemeId: scheme._id },
    { $setOnInsert: { userId: request.user._id, schemeId: scheme._id } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  return response.status(200).json({ success: true, data: { isFavorite: true } });
}

export async function removeFavorite(request, response) {
  await FavoriteScheme.deleteOne({
    userId: request.user._id,
    schemeId: request.params.schemeId,
  });

  return response.status(200).json({ success: true, data: { isFavorite: false } });
}

import Announcement from "../models/Announcement.js";
import CropInfo from "../models/CropInfo.js";
import Event from "../models/Event.js";
import Facility from "../models/Facility.js";
import Project from "../models/Project.js";
import Village from "../models/Village.js";
import VillageService from "../models/VillageService.js";
import {
  emitDashboardCountersUpdated,
  emitHealthFacilitiesUpdated,
  publishAnnouncementRealtime,
} from "../services/realtimeService.js";
import AppError from "../utils/appError.js";
import { ROLES } from "../utils/roles.js";

const editorRoles = [ROLES.VILLAGE_SECRETARY, ROLES.VILLAGE_ADMIN, ROLES.DISTRICT_ADMIN];
const districtAdminRole = ROLES.DISTRICT_ADMIN;
const resourceConfigs = {
  services: {
    model: VillageService,
    fields: [
      "name",
      "description",
      "category",
      "officeName",
      "address",
      "contactPhone",
      "requiredDocuments",
      "applicationSteps",
      "officialSourceUrl",
      "lastVerifiedAt",
      "isActive",
    ],
    searchFields: ["name", "description", "category"],
    creatorField: "createdBy",
    publicFilter: { isActive: true },
    archiveField: "isActive",
  },
  announcements: {
    model: Announcement,
    fields: [
      "title",
      "body",
      "category",
      "audience",
      "officialSourceUrl",
      "lastVerifiedAt",
      "isPinned",
      "publishedAt",
      "expiresAt",
      "status",
    ],
    searchFields: ["title", "body"],
    creatorField: "createdBy",
    publicFilter: { status: "published" },
    archiveField: "status",
  },
  events: {
    model: Event,
    fields: ["title", "description", "venue", "startsAt", "endsAt", "registrationDeadline", "status"],
    searchFields: ["title", "description", "venue"],
    creatorField: "organizerId",
    publicFilter: { status: "scheduled" },
    archiveField: "status",
  },
  projects: {
    model: Project,
    fields: ["name", "description", "category", "status", "startDate", "targetDate", "budgetAmount"],
    searchFields: ["name", "description", "category"],
    creatorField: "createdBy",
    publicFilter: {},
  },
  facilities: {
    model: Facility,
    fields: ["name", "type", "address", "contactPhone", "openingHours", "services", "isActive"],
    searchFields: ["name", "address", "services", "contactPhone", "openingHours"],
    creatorField: "createdBy",
    publicFilter: { isActive: true },
    archiveField: "isActive",
  },
  crops: {
    model: CropInfo,
    fields: ["cropName", "season", "description", "recommendations", "sources", "isActive"],
    searchFields: ["cropName", "description", "season"],
    creatorField: "createdBy",
    publicFilter: { isActive: true },
    archiveField: "isActive",
  },
};

function isDistrictAdmin(user) {
  return user.roles.includes(districtAdminRole);
}

function isContentEditor(user) {
  return user.roles.some((role) => editorRoles.includes(role));
}

function assertCanEdit(request) {
  if (!isContentEditor(request.user)) {
    throw new AppError("You do not have permission to manage village content", 403);
  }
}

export async function resolveContentVillage(request, requestedVillageId, allowAll = false) {
  const districtAdmin = isDistrictAdmin(request.user);
  const assignedVillageId = request.user.villageId?.toString();
  const villageId = requestedVillageId || request.query.villageId || request.body?.villageId;

  if (!districtAdmin && !assignedVillageId && isContentEditor(request.user) && villageId) {
    throw new AppError("Staff accounts must be assigned to a village", 403);
  }
  if (assignedVillageId && !districtAdmin && villageId && villageId !== assignedVillageId) {
    throw new AppError("You can only access content for your assigned village", 403);
  }
  const resolvedId = districtAdmin ? villageId : assignedVillageId || villageId;

  if (!resolvedId) {
    if (districtAdmin && allowAll) return null;
    throw new AppError("Select a village to access village content", 400);
  }

  const village = await Village.findOne({ _id: resolvedId, isActive: true }).select("_id");
  if (!village) throw new AppError("Village was not found or is inactive", 404);
  return village;
}

function pickFields(body, fields) {
  return Object.fromEntries(fields.filter((field) => body[field] !== undefined).map((field) => [field, body[field]]));
}

function requireObjectBody(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError("Request body must be an object", 400);
  }
  return body;
}

function announcementIsLive(announcement) {
  const now = new Date();
  return (
    announcement.status === "published" &&
    announcement.publishedAt <= now &&
    (!announcement.expiresAt || announcement.expiresAt > now)
  );
}

function applySearch(filter, search, searchFields) {
  if (!search) return;
  const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").slice(0, 100);
  filter.$or = searchFields.map((field) => ({ [field]: new RegExp(escaped, "i") }));
}

function hasScope(request, item) {
  return (
    isDistrictAdmin(request.user) ||
    item.villageId?.toString() === request.user.villageId?.toString()
  );
}

function makeFilter(request, config, village) {
  const filter = {};
  if (village) filter.villageId = village._id;
  else if (!isDistrictAdmin(request.user)) throw new AppError("Village access is required", 400);

  if (!isContentEditor(request.user)) {
    Object.assign(filter, config.publicFilter);
    if (config === resourceConfigs.announcements) {
      filter.publishedAt = { $lte: new Date() };
      filter.$and = [{ $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }] }];
    }
  }
  if (request.query.category) filter.category = request.query.category;
  if (request.params.resource === "announcements" && request.query.audience) {
    filter.audience = request.query.audience;
  }
  if (request.query.type) filter.type = request.query.type;
  if (request.query.season) filter.season = request.query.season;
  if (request.query.status && isContentEditor(request.user)) filter.status = request.query.status;
  if (request.params.resource === "events" && !isContentEditor(request.user)) {
    filter.startsAt = { $gte: new Date() };
  }
  applySearch(filter, request.query.search, config.searchFields);
  return filter;
}

export async function listContent(request, response) {
  const config = resourceConfigs[request.params.resource];
  if (!config) throw new AppError("Unknown content resource", 404);
  const village = await resolveContentVillage(request, request.query.villageId, true);
  const filter = makeFilter(request, config, village);
  const page = request.query.page;
  const limit = request.query.limit;
  const [items, total] = await Promise.all([
    config.model
      .find(filter)
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    config.model.countDocuments(filter),
  ]);
  return response.status(200).json({
    success: true,
    data: { items, pagination: { page, limit, total } },
  });
}

export async function getContent(request, response) {
  const config = resourceConfigs[request.params.resource];
  if (!config) throw new AppError("Unknown content resource", 404);
  const item = await config.model.findById(request.params.itemId);
  if (!item) throw new AppError("Content record was not found", 404);
  const village = await resolveContentVillage(request, item.villageId.toString());
  if (village._id.toString() !== item.villageId.toString()) {
    throw new AppError("Content record was not found", 404);
  }
  if (!isContentEditor(request.user)) {
    const filter = makeFilter(request, config, village);
    if (!(await config.model.exists({ _id: item._id, ...filter }))) {
      throw new AppError("Content record was not found", 404);
    }
  }
  return response.status(200).json({ success: true, data: { item } });
}

export async function createContent(request, response) {
  assertCanEdit(request);
  const config = resourceConfigs[request.params.resource];
  if (!config) throw new AppError("Unknown content resource", 404);
  const body = requireObjectBody(request.body);
  const village = await resolveContentVillage(request, body.villageId);
  const input = pickFields(body, config.fields);
  input.villageId = village._id;
  input[config.creatorField] = request.user._id;
  input.isSampleData = false;
  if (
    request.params.resource === "announcements" &&
    input.status === "published" &&
    !input.publishedAt
  ) {
    input.publishedAt = new Date();
  }
  if (request.params.resource === "projects" && body.updateNote) {
    input.updates = [{
      note: body.updateNote,
      progressPercent: body.progressPercent,
      updatedBy: request.user._id,
    }];
  }
  const item = await config.model.create(input);
  if (request.params.resource === "announcements" && announcementIsLive(item)) {
    await publishAnnouncementRealtime(item, request.user._id);
  } else if (request.params.resource === "events") {
    await emitDashboardCountersUpdated(village._id);
  }
  if (request.params.resource === "facilities" && item.type === "health") {
    emitHealthFacilitiesUpdated(village._id, "created");
  }
  return response.status(201).json({ success: true, data: { item } });
}

async function findEditableContent(request) {
  const config = resourceConfigs[request.params.resource];
  if (!config) throw new AppError("Unknown content resource", 404);
  const item = await config.model.findById(request.params.itemId);
  if (!item) throw new AppError("Content record was not found", 404);
  const village = await resolveContentVillage(request, item.villageId.toString());
  if (village._id.toString() !== item.villageId.toString()) {
    throw new AppError("Content record was not found", 404);
  }
  if (!hasScope(request, item)) {
    throw new AppError("You do not have permission to manage this content record", 403);
  }
  return { config, item };
}

export async function updateContent(request, response) {
  assertCanEdit(request);
  const { config, item } = await findEditableContent(request);
  const body = requireObjectBody(request.body);
  const wasLiveAnnouncement =
    request.params.resource === "announcements" && announcementIsLive(item);
  const wasHealthFacility = request.params.resource === "facilities" && item.type === "health";
  Object.assign(item, pickFields(body, config.fields));
  if (
    request.params.resource === "announcements" &&
    item.status === "published" &&
    !item.publishedAt
  ) {
    item.publishedAt = new Date();
  }
  if (request.params.resource === "projects" && body.updateNote) {
    item.updates.push({
      note: body.updateNote,
      progressPercent: body.progressPercent,
      updatedBy: request.user._id,
    });
  }
  await item.save();
  const publishedAnnouncement =
    request.params.resource === "announcements" &&
    !wasLiveAnnouncement &&
    announcementIsLive(item);
  if (publishedAnnouncement) {
    await publishAnnouncementRealtime(item, request.user._id);
  } else if (["announcements", "events"].includes(request.params.resource)) {
    await emitDashboardCountersUpdated(item.villageId);
  }
  if (request.params.resource === "facilities" && (wasHealthFacility || item.type === "health")) {
    emitHealthFacilitiesUpdated(item.villageId, "updated");
  }
  return response.status(200).json({ success: true, data: { item } });
}

export async function deleteContent(request, response) {
  assertCanEdit(request);
  const { config, item } = await findEditableContent(request);
  if (config.archiveField === "isActive") {
    item.isActive = false;
    await item.save();
  } else if (config.archiveField === "status") {
    item.status = request.params.resource === "events" ? "cancelled" : "archived";
    await item.save();
  } else {
    await item.deleteOne();
  }
  if (request.params.resource === "facilities" && item.type === "health") {
    emitHealthFacilitiesUpdated(item.villageId, "archived");
  }
  if (["announcements", "events"].includes(request.params.resource)) {
    await emitDashboardCountersUpdated(item.villageId);
  }
  return response.status(200).json({
    success: true,
    message: "Content record was archived",
    data: { id: item.id },
  });
}

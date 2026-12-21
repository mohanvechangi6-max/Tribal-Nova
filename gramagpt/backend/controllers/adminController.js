import Announcement from "../models/Announcement.js";
import Complaint from "../models/Complaint.js";
import mongoose from "mongoose";
import Project from "../models/Project.js";
import Scheme from "../models/Scheme.js";
import User from "../models/User.js";
import Village from "../models/Village.js";
import { disconnectUserSockets } from "../socket/socketServer.js";
import { emitDashboardCountersUpdatedForAllVillages } from "../services/realtimeService.js";
import AppError from "../utils/appError.js";
import { ROLE_VALUES, ROLES } from "../utils/roles.js";

const pendingStatuses = ["submitted", "under_review", "in_progress", "in_review", "assigned"];
const staffRoles = [ROLES.VILLAGE_SECRETARY, ROLES.VILLAGE_ADMIN, ROLES.DISTRICT_ADMIN];

function isDistrictAdmin(user) {
  return user.roles.includes(ROLES.DISTRICT_ADMIN);
}

function resolveVillageScope(user, requestedVillageId) {
  if (requestedVillageId && !isDistrictAdmin(user)) {
    if (user.villageId?.toString() !== requestedVillageId) {
      throw new AppError("You can only manage your assigned village", 403);
    }
  }
  const villageId = requestedVillageId || user.villageId?.toString();
  if (!villageId && !isDistrictAdmin(user)) {
    throw new AppError("A village must be assigned to this staff account", 400);
  }
  return villageId || null;
}

function pagination(request) {
  return {
    page: Number(request.query.page) || 1,
    limit: Number(request.query.limit) || 20,
  };
}

function searchFilter(search, fields) {
  if (!search) return null;
  const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").slice(0, 100);
  return { $or: fields.map((field) => ({ [field]: new RegExp(escaped, "i") })) };
}

function applyStatus(filter, status) {
  if (status === "active") filter.isActive = true;
  if (status === "inactive") filter.isActive = false;
}

export async function listCitizens(request, response) {
  const villageId = resolveVillageScope(request.user, request.query.villageId);
  const filter = { roles: ROLES.CITIZEN };
  if (villageId) filter.villageId = villageId;
  applyStatus(filter, request.query.status);
  const search = searchFilter(request.query.search, ["name", "email", "phone"]);
  if (search) Object.assign(filter, search);

  const { page, limit } = pagination(request);
  const [users, total] = await Promise.all([
    User.find(filter)
      .select("name email phone roles villageId preferredLanguage isActive createdAt")
      .populate("villageId", "name district")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);
  return response.status(200).json({
    success: true,
    data: {
      citizens: users.map((user) => ({
        ...user,
        id: user._id.toString(),
        villageName: user.villageId?.name || "",
      })),
      pagination: { page, limit, total },
    },
  });
}

export async function updateCitizenStatus(request, response) {
  const user = await User.findOne({
    _id: request.params.userId,
    roles: ROLES.CITIZEN,
  }).select("+tokenVersion");
  if (!user) throw new AppError("Citizen was not found", 404);
  if (!isDistrictAdmin(request.user)) {
    if (!request.user.villageId || user.villageId?.toString() !== request.user.villageId.toString()) {
      throw new AppError("You can only manage citizens in your assigned village", 403);
    }
  }
  if (user._id.equals(request.user._id)) {
    throw new AppError("You cannot deactivate your own account here", 400);
  }
  user.isActive = request.body.isActive;
  user.tokenVersion += 1;
  await user.save();
  disconnectUserSockets(user._id);
  return response.status(200).json({
    success: true,
    data: { id: user.id, isActive: user.isActive },
  });
}

export async function listComplaintAssignees(request, response) {
  const villageId = resolveVillageScope(request.user, request.query.villageId);
  const filter = {
    roles: { $in: [ROLES.VILLAGE_SECRETARY, ROLES.VILLAGE_ADMIN] },
    isActive: true,
  };
  if (villageId) filter.villageId = villageId;
  const users = await User.find(filter)
    .select("name roles villageId")
    .sort({ name: 1 })
    .lean();
  return response.status(200).json({
    success: true,
    data: {
      assignees: users.map((user) => ({ ...user, id: user._id.toString() })),
    },
  });
}

export async function listAdminVillages(request, response) {
  const villageId = resolveVillageScope(request.user, request.query.villageId);
  const filter = villageId ? { _id: villageId } : {};
  if (request.query.status === "active") filter.isActive = true;
  if (request.query.status === "inactive") filter.isActive = false;
  const search = searchFilter(request.query.search, ["name", "district", "mandal", "slug"]);
  if (search) Object.assign(filter, search);

  const { page, limit } = pagination(request);
  const [villages, total] = await Promise.all([
    Village.find(filter)
      .sort({ name: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Village.countDocuments(filter),
  ]);
  return response.status(200).json({
    success: true,
    data: {
      villages: villages.map((village) => ({ ...village, id: village._id.toString() })),
      pagination: { page, limit, total },
    },
  });
}

export async function updateAdminVillage(request, response) {
  if (
    !isDistrictAdmin(request.user) &&
    request.user.villageId?.toString() !== request.params.villageId
  ) {
    throw new AppError("You can only manage your assigned village", 403);
  }
  const village = await Village.findOne({ _id: request.params.villageId, isActive: true });
  if (!village) throw new AppError("Village was not found", 404);

  const fields = [
    "name",
    "district",
    "mandal",
    "state",
    "pincode",
    "description",
    "contactPhone",
    "population",
    "households",
    "latitude",
    "longitude",
  ];
  const updates = fields.filter((field) => request.body[field] !== undefined);
  if (!updates.length) throw new AppError("Provide at least one village field to update", 400);
  for (const field of updates) {
    village[field] = request.body[field] === "" ? null : request.body[field];
  }
  await village.save();
  await emitDashboardCountersUpdatedForAllVillages();
  return response.status(200).json({
    success: true,
    data: { village: { ...village.toObject(), id: village.id } },
  });
}

export async function listAdminUsers(request, response) {
  const filter = {};
  if (request.query.villageId) filter.villageId = request.query.villageId;
  if (request.query.role) filter.roles = request.query.role;
  applyStatus(filter, request.query.status);
  const search = searchFilter(request.query.search, ["name", "email", "phone"]);
  if (search) Object.assign(filter, search);

  const { page, limit } = pagination(request);
  const [users, total] = await Promise.all([
    User.find(filter)
      .select("name email phone roles villageId preferredLanguage isActive createdAt")
      .populate("villageId", "name district")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);
  return response.status(200).json({
    success: true,
    data: {
      users: users.map((user) => ({
        ...user,
        id: user._id.toString(),
        villageName: user.villageId?.name || "",
      })),
      pagination: { page, limit, total },
    },
  });
}

export async function updateAdminUser(request, response) {
  const user = await User.findById(request.params.userId).select("+tokenVersion");
  if (!user) throw new AppError("User was not found", 404);
  if (user._id.equals(request.user._id)) {
    throw new AppError("You cannot change your own role or access here", 400);
  }

  if (request.body.villageId !== undefined) {
    if (request.body.villageId === null) {
      user.villageId = null;
    } else {
      const village = await Village.findOne({ _id: request.body.villageId, isActive: true }).select("_id");
      if (!village) throw new AppError("Choose an active village", 400);
      user.villageId = village._id;
    }
  }
  if (request.body.roles !== undefined) {
    const roles = [...new Set(request.body.roles)];
    if (roles.some((role) => !ROLE_VALUES.includes(role))) {
      throw new AppError("Choose valid roles", 400);
    }
    if (
      user.roles.includes(ROLES.DISTRICT_ADMIN) &&
      !roles.includes(ROLES.DISTRICT_ADMIN) &&
      (await User.countDocuments({ roles: ROLES.DISTRICT_ADMIN, isActive: true })) <= 1
    ) {
      throw new AppError("The last active District Admin cannot be demoted", 400);
    }
    user.roles = roles;
  }
  if (
    user.roles.some((role) => [ROLES.VILLAGE_SECRETARY, ROLES.VILLAGE_ADMIN].includes(role)) &&
    !user.villageId
  ) {
    throw new AppError("Assign a village before granting a village staff role", 400);
  }
  if (
    request.body.isActive === false &&
    user.isActive &&
    user.roles.includes(ROLES.DISTRICT_ADMIN) &&
    (await User.countDocuments({ roles: ROLES.DISTRICT_ADMIN, isActive: true })) <= 1
  ) {
    throw new AppError("The last active District Admin cannot be disabled", 400);
  }
  if (request.body.isActive !== undefined) user.isActive = request.body.isActive;
  user.tokenVersion += 1;
  await user.save();
  disconnectUserSockets(user._id);
  return response.status(200).json({
    success: true,
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        roles: user.roles,
        villageId: user.villageId?.toString() || null,
        isActive: user.isActive,
      },
    },
  });
}

export async function getAdminStatistics(request, response) {
  const villageId = resolveVillageScope(request.user, request.query.villageId);
  const villageObjectId = villageId ? new mongoose.Types.ObjectId(villageId) : null;
  const villageFilter = villageObjectId ? { villageId: villageObjectId } : {};
  const userFilter = villageObjectId ? { villageId: villageObjectId } : {};
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const [
    totalCitizens,
    totalUsers,
    pendingComplaints,
    activeSchemes,
    totalProjects,
    complaintStatuses,
    roles,
    monthlyComplaints,
  ] = await Promise.all([
    User.countDocuments({ ...userFilter, roles: ROLES.CITIZEN, isActive: true }),
    User.countDocuments(userFilter),
    Complaint.countDocuments({ ...villageFilter, status: { $in: pendingStatuses } }),
    Scheme.countDocuments({
      status: "published",
      ...(villageId
        ? { $or: [{ scope: { $in: ["central", "andhra-pradesh"] } }, { villageId: villageObjectId }] }
        : {}),
    }),
    Project.countDocuments(villageFilter),
    Complaint.aggregate([
      { $match: villageFilter },
      { $group: { _id: "$status", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    User.aggregate([
      { $match: userFilter },
      { $unwind: "$roles" },
      { $group: { _id: "$roles", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Complaint.aggregate([
      { $match: { ...villageFilter, createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          submitted: { $sum: 1 },
          resolved: { $sum: { $cond: [{ $eq: ["$status", "resolved"] }, 1, 0] } },
        },
      },
    ]),
  ]);

  const monthlyLookup = new Map(
    monthlyComplaints.map((item) => [`${item._id.year}-${item._id.month}`, item]),
  );
  const complaintTrend = Array.from({ length: 6 }, (_, index) => {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    const key = `${monthDate.getFullYear()}-${monthDate.getMonth() + 1}`;
    const item = monthlyLookup.get(key);
    return {
      month: new Intl.DateTimeFormat("en", { month: "short", year: "2-digit" }).format(monthDate),
      submitted: item?.submitted || 0,
      resolved: item?.resolved || 0,
    };
  });

  const projectFilter = villageId ? { villageId } : {};
  const [projectsByStatus, announcements] = await Promise.all([
    Project.aggregate([
      { $match: projectFilter },
      { $group: { _id: "$status", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Announcement.countDocuments({
      ...villageFilter,
      status: "published",
      publishedAt: { $lte: now },
      $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
    }),
  ]);

  return response.status(200).json({
    success: true,
    data: {
      scope: { villageId, isPlatformWide: !villageId },
      summary: {
        totalCitizens,
        totalUsers,
        pendingComplaints,
        activeSchemes,
        totalProjects,
        publishedAnnouncements: announcements,
      },
      charts: {
        complaintsByStatus: complaintStatuses.map(({ _id, count }) => ({ status: _id, count })),
        usersByRole: roles.map(({ _id, count }) => ({ role: _id, count })),
        complaintTrend,
        projectsByStatus: projectsByStatus.map(({ _id, count }) => ({ status: _id, count })),
      },
    },
  });
}

import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import Complaint from "../models/Complaint.js";
import Counter from "../models/Counter.js";
import User from "../models/User.js";
import Village from "../models/Village.js";
import {
  emitDashboardCountersUpdated,
  notifyComplaintStatusChange,
  createNotification,
} from "../services/realtimeService.js";
import AppError from "../utils/appError.js";
import { ROLES } from "../utils/roles.js";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const uploadRoot = path.resolve(process.env.UPLOADS_DIR || path.resolve(currentDirectory, "../uploads"));
const uploadDirectory = path.join(uploadRoot, "complaints");
const validStatusUpdates = ["under_review", "in_progress", "resolved", "rejected"];
const pendingStatuses = ["submitted", "under_review", "in_progress", "in_review", "assigned"];

function isDistrictAdmin(user) {
  return user.roles.includes(ROLES.DISTRICT_ADMIN);
}

function isVillageStaff(user) {
  return user.roles.some((role) =>
    [ROLES.VILLAGE_SECRETARY, ROLES.VILLAGE_ADMIN].includes(role),
  );
}

function imageType(file) {
  const buffer = file.buffer;
  if (
    file.mimetype === "image/jpeg" &&
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "jpg";
  }
  if (
    file.mimetype === "image/png" &&
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return "png";
  }
  if (
    file.mimetype === "image/webp" &&
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

function villageForRequest(user, requestedVillageId) {
  if (user.villageId) {
    if (requestedVillageId && requestedVillageId !== user.villageId.toString()) {
      throw new AppError("You can only submit complaints to your assigned village", 403);
    }
    return user.villageId;
  }
  if (!requestedVillageId) {
    throw new AppError("Select a village before submitting a complaint", 400);
  }
  return requestedVillageId;
}

function canManageComplaint(user, complaint) {
  if (isDistrictAdmin(user)) return true;
  return isVillageStaff(user) && user.villageId?.toString() === complaint.villageId.toString();
}

function canViewComplaint(user, complaint) {
  return (
    complaint.createdBy._id?.toString?.() === user._id.toString() ||
    complaint.createdBy?.toString?.() === user._id.toString() ||
    canManageComplaint(user, complaint)
  );
}

function populateComplaint(query) {
  return query
    .populate("createdBy", "name email")
    .populate("assignedTo", "name")
    .populate("statusHistory.changedBy", "name");
}

export async function listComplaints(request, response) {
  const filter = {};
  if (!isDistrictAdmin(request.user)) {
    if (isVillageStaff(request.user) && request.user.villageId) {
      filter.villageId = request.user.villageId;
    } else {
      filter.createdBy = request.user._id;
    }
  } else if (request.query.villageId) {
    filter.villageId = request.query.villageId;
  }
  if (request.query.status) filter.status = request.query.status;
  if (request.query.category) filter.category = request.query.category;
  if (request.query.search) {
    filter.ticketNumber = new RegExp(
      request.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&").slice(0, 100),
      "i",
    );
  }

  const page = request.query.page;
  const limit = request.query.limit;
  const [complaints, total] = await Promise.all([
    populateComplaint(Complaint.find(filter))
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Complaint.countDocuments(filter),
  ]);

  return response.status(200).json({
    success: true,
    data: {
      complaints,
      pagination: { page, limit, total },
    },
  });
}

export async function getComplaint(request, response) {
  const complaint = await populateComplaint(Complaint.findById(request.params.complaintId));
  if (!complaint) throw new AppError("Complaint was not found", 404);
  if (!canViewComplaint(request.user, complaint)) {
    throw new AppError("Complaint was not found", 404);
  }

  return response.status(200).json({ success: true, data: { complaint } });
}

export async function createComplaint(request, response) {
  const villageId = villageForRequest(request.user, request.body.villageId);
  const village = await Village.findOne({ _id: villageId, isActive: true }).select("_id");
  if (!village) throw new AppError("Village was not found or is inactive", 400);

  const counterYear = new Date().getFullYear();
  const counter = await Counter.findOneAndUpdate(
    { _id: `complaint-${counterYear}` },
    { $inc: { value: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );
  const ticketNumber = `GM-${counterYear}-${String(counter.value).padStart(6, "0")}`;

  let storedImagePath = null;
  let attachmentUrl = null;
  if (request.file) {
    const extension = imageType(request.file);
    if (!extension) {
      throw new AppError("The uploaded file is not a valid JPEG, PNG, or WebP image", 400);
    }
    let compressedImage;
    try {
      compressedImage = await sharp(request.file.buffer, { failOn: "error", limitInputPixels: 40_000_000 })
        .rotate()
        .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 80, effort: 4 })
        .toBuffer();
    } catch {
      throw new AppError("The uploaded image could not be decoded", 400);
    }
    await mkdir(uploadDirectory, { recursive: true });
    const filename = `${randomUUID()}.webp`;
    storedImagePath = path.join(uploadDirectory, filename);
    attachmentUrl = `/uploads/complaints/${filename}`;
    await writeFile(storedImagePath, compressedImage, { flag: "wx" });
  }

  const complaint = new Complaint({
    ticketNumber,
    title: request.body.title,
    description: request.body.description,
    category: request.body.category,
    locationDescription: request.body.locationDescription || "",
    villageId: village._id,
    createdBy: request.user._id,
    status: "submitted",
    statusHistory: [
      {
        status: "submitted",
        note: "Complaint submitted",
        changedBy: request.user._id,
      },
    ],
    attachmentUrls: attachmentUrl ? [attachmentUrl] : [],
    isSampleData: false,
  });

  try {
    await complaint.save();
  } catch (error) {
    if (storedImagePath) {
      try {
        await unlink(storedImagePath);
      } catch (cleanupError) {
        if (cleanupError.code !== "ENOENT") {
          console.error("Could not remove an orphaned complaint image", cleanupError);
        }
      }
    }
    throw error;
  }

  await emitDashboardCountersUpdated(village._id);
  const populatedComplaint = await populateComplaint(Complaint.findById(complaint._id));
  return response.status(201).json({ success: true, data: { complaint: populatedComplaint } });
}

export async function updateComplaintStatus(request, response) {
  const complaint = await Complaint.findById(request.params.complaintId);
  if (!complaint) throw new AppError("Complaint was not found", 404);
  if (!canManageComplaint(request.user, complaint)) {
    throw new AppError("You do not have permission to manage this complaint", 403);
  }
  if (!validStatusUpdates.includes(request.body.status)) {
    throw new AppError("Choose a valid complaint status", 400);
  }
  if (complaint.status === request.body.status) {
    throw new AppError("Choose a different complaint status", 400);
  }

  complaint.status = request.body.status;
  complaint.statusHistory.push({
    status: request.body.status,
    note: request.body.statusNote,
    changedBy: request.user._id,
  });
  await complaint.save();
  await notifyComplaintStatusChange(complaint, request.user.name);
  await emitDashboardCountersUpdated(complaint.villageId);
  const populatedComplaint = await populateComplaint(Complaint.findById(complaint._id));

  return response.status(200).json({ success: true, data: { complaint: populatedComplaint } });
}

export async function assignComplaint(request, response) {
  const complaint = await Complaint.findById(request.params.complaintId);
  if (!complaint) throw new AppError("Complaint was not found", 404);
  if (!canManageComplaint(request.user, complaint)) {
    throw new AppError("You do not have permission to assign this complaint", 403);
  }

  const assigneeId = request.body.assignedTo || null;
  let assignee = null;
  if (assigneeId) {
    assignee = await User.findOne({
      _id: assigneeId,
      isActive: true,
      villageId: complaint.villageId,
      roles: { $in: [ROLES.VILLAGE_SECRETARY, ROLES.VILLAGE_ADMIN] },
    }).select("_id name settings.notificationPreferences");
    if (!assignee) throw new AppError("Choose active village staff from this complaint's village", 400);
  }

  complaint.assignedTo = assignee?._id || null;
  await complaint.save();
  if (assignee && assignee.settings?.notificationPreferences?.inApp !== false) {
    await createNotification({
      recipientId: assignee._id,
      type: "complaint",
      title: "Complaint assigned to you",
      body: `${complaint.ticketNumber}: ${complaint.title}`,
      relatedModel: "Complaint",
      relatedId: complaint._id,
    });
  }
  const populatedComplaint = await populateComplaint(Complaint.findById(complaint._id));
  return response.status(200).json({
    success: true,
    data: { complaint: populatedComplaint },
  });
}

export const complaintQueryStatuses = [...pendingStatuses, "resolved", "rejected"];

import mongoose from "mongoose";
import Announcement from "../models/Announcement.js";
import CropInfo from "../models/CropInfo.js";
import Facility from "../models/Facility.js";
import Scheme from "../models/Scheme.js";
import Village from "../models/Village.js";
import VillageService from "../models/VillageService.js";
import { getCurrentWeather } from "../services/weatherService.js";
import AppError from "../utils/appError.js";

export async function getPublicHome(request, response) {
  const now = new Date();
  const districtFilter = {
    isActive: true,
    district: { $regex: /Alluri\s+Sitharama Raju/i },
  };
  const villages = await Village.find(districtFilter)
    .select("name mandal district latitude longitude isSampleData")
    .sort({ district: 1, mandal: 1, name: 1 })
    .lean();
  const villageIds = villages.map((village) => village._id);
  const [announcements, activeSchemes, activeServices, cropInfo] = await Promise.all([
    Announcement.find({
      villageId: { $in: villageIds },
      audience: "everyone",
      status: "published",
      isSampleData: { $ne: true },
      officialSourceUrl: /^https:\/\//i,
      lastVerifiedAt: { $lte: now },
      publishedAt: { $lte: now },
      $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
    })
      .select("title body villageId publishedAt isPinned isSampleData officialSourceUrl lastVerifiedAt")
      .populate("villageId", "name mandal")
      .sort({ isPinned: -1, publishedAt: -1 })
      .limit(6)
      .lean(),
    Scheme.countDocuments({
      status: "published",
      $or: [
        { scope: { $in: ["central", "andhra-pradesh"] } },
        { villageId: { $in: villageIds } },
      ],
    }),
    VillageService.countDocuments({ villageId: { $in: villageIds }, isActive: true }),
    CropInfo.findOne({
      villageId: { $in: villageIds },
      isActive: true,
      sources: { $elemMatch: { url: /^https:\/\//i, lastVerifiedAt: { $lte: now } } },
    })
      .select("cropName season description recommendations sources isSampleData updatedAt")
      .sort({ updatedAt: -1 })
      .lean(),
  ]);
  const verifiedCropInfo = cropInfo
    ? {
        ...cropInfo,
        sources: cropInfo.sources.filter((source) => new Date(source.lastVerifiedAt) <= now),
      }
    : null;

  return response.status(200).json({
    success: true,
    data: {
      villages: villages.map(({ _id, ...village }) => ({
        ...village,
        id: _id.toString(),
      })),
      announcements: announcements.map(({ _id, villageId, ...announcement }) => ({
        ...announcement,
        id: _id.toString(),
        village: villageId,
      })),
      statistics: {
        villageRecords: villages.length,
        mandalRecords: new Set(villages.map((village) => village.mandal.toLocaleLowerCase())).size,
        activeSchemes,
        activeServices,
      },
      cropInfo: verifiedCropInfo?.sources.length ? verifiedCropInfo : null,
    },
  });
}

async function findActiveVillage(villageId) {
  if (!mongoose.isValidObjectId(villageId)) {
    throw new AppError("Village was not found", 404);
  }
  const village = await Village.findOne({
    _id: villageId,
    isActive: true,
    district: { $regex: /Alluri\s+Sitharama Raju/i },
  })
    .select("latitude longitude")
    .lean();
  if (!village) throw new AppError("Village was not found or is inactive", 404);
  return village;
}

export async function getPublicVillageWeather(request, response) {
  const village = await findActiveVillage(request.params.villageId);
  if (!Number.isFinite(village.latitude) || !Number.isFinite(village.longitude)) {
    return response.status(200).json({
      success: true,
      data: {
        weather: null,
        unavailableReason: "Weather coordinates have not been set for this village",
      },
    });
  }

  try {
    const weather = await getCurrentWeather(village.latitude, village.longitude);
    return response.status(200).json({
      success: true,
      data: { weather, unavailableReason: weather ? null : "Weather is not available right now" },
    });
  } catch (error) {
    if (error.statusCode !== 502) throw error;
    return response.status(200).json({
      success: true,
      data: { weather: null, unavailableReason: error.message },
    });
  }
}

export async function getPublicVillageFacilities(request, response) {
  await findActiveVillage(request.params.villageId);
  const facilities = await Facility.find({
    villageId: request.params.villageId,
    isActive: true,
  })
    .select("name type address contactPhone openingHours services isSampleData")
    .sort({ type: 1, name: 1 })
    .limit(100)
    .lean();

  return response.status(200).json({
    success: true,
    data: facilities.map(({ _id, ...facility }) => ({
      ...facility,
      id: _id.toString(),
    })),
  });
}

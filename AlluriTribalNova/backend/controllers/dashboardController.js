import Announcement from "../models/Announcement.js";
import Complaint from "../models/Complaint.js";
import Event from "../models/Event.js";
import Facility from "../models/Facility.js";
import Scheme from "../models/Scheme.js";
import Village from "../models/Village.js";
import VillageService from "../models/VillageService.js";
import { getCurrentWeather } from "../services/weatherService.js";
import AppError from "../utils/appError.js";
import { ROLES } from "../utils/roles.js";

const pendingStatuses = ["submitted", "under_review", "in_progress", "in_review", "assigned"];

export async function getDashboard(request, response) {
  const requestedVillageId = request.query.villageId;
  const userVillageId = request.user.villageId?.toString();
  const isDistrictAdmin = request.user.roles.includes(ROLES.DISTRICT_ADMIN);
  const villageId = requestedVillageId || userVillageId;

  if (!villageId) {
    throw new AppError("Select a village to view its dashboard", 400);
  }
  if (userVillageId && villageId !== userVillageId && !isDistrictAdmin) {
    throw new AppError("You can only view your assigned village", 403);
  }

  const village = await Village.findOne({ _id: villageId, isActive: true })
    .select("name district mandal population households latitude longitude isSampleData")
    .lean();
  if (!village) throw new AppError("Village was not found or is inactive", 404);

  const now = new Date();
  const announcementFilter = {
    villageId: village._id,
    status: "published",
    publishedAt: { $lte: now },
    $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
  };
  const eventFilter = {
    villageId: village._id,
    status: "scheduled",
    startsAt: { $gte: now },
  };

  const [activeSchemes, pendingComplaints, upcomingEvents, upcomingEventItems, announcementCount, announcements, activeServices, healthFacilities, recentSchemes, recentFacilities, recentServices] =
    await Promise.all([
      Scheme.countDocuments({
        status: "published",
        $or: [{ scope: { $in: ["central", "andhra-pradesh"] } }, { villageId: village._id }],
      }),
      Complaint.countDocuments({ villageId: village._id, status: { $in: pendingStatuses } }),
      Event.countDocuments(eventFilter),
      Event.find(eventFilter)
        .select("title description venue startsAt endsAt isSampleData updatedAt")
        .sort({ startsAt: 1 })
        .limit(5)
        .lean(),
      Announcement.countDocuments(announcementFilter),
      Announcement.find(announcementFilter)
        .select("title body publishedAt isPinned isSampleData updatedAt")
        .sort({ isPinned: -1, publishedAt: -1 })
        .limit(5)
        .lean(),
      VillageService.countDocuments({ villageId: village._id, isActive: true }),
      Facility.countDocuments({ villageId: village._id, type: "health", isActive: true }),
      Scheme.find({
        status: "published",
        lastVerifiedAt: { $lte: now },
        $or: [{ scope: { $in: ["central", "andhra-pradesh"] } }, { villageId: village._id }],
      })
        .select("name category updatedAt isSampleData")
        .sort({ updatedAt: -1 })
        .limit(3)
        .lean(),
      Facility.find({ villageId: village._id, type: "health", isActive: true })
        .select("name updatedAt")
        .sort({ updatedAt: -1 })
        .limit(3)
        .lean(),
      VillageService.find({ villageId: village._id, isActive: true })
        .select("name updatedAt")
        .sort({ updatedAt: -1 })
        .limit(3)
        .lean(),
    ]);

  const recentActivity = [
    ...announcements.map((item) => ({
      id: `announcement-${item._id}`,
      type: "announcement",
      title: item.title,
      updatedAt: item.updatedAt || item.publishedAt,
      path: "/announcements",
      isSampleData: item.isSampleData,
    })),
    ...upcomingEventItems.map((item) => ({
      id: `event-${item._id}`,
      type: "event",
      title: item.title,
      updatedAt: item.updatedAt || item.startsAt,
      path: "/events",
      isSampleData: item.isSampleData,
    })),
    ...recentSchemes.map((item) => ({
      id: `scheme-${item._id}`,
      type: "scheme",
      title: item.name,
      updatedAt: item.updatedAt,
      path: "/schemes",
      isSampleData: item.isSampleData,
    })),
    ...recentFacilities.map((item) => ({
      id: `health-${item._id}`,
      type: "health",
      title: item.name,
      updatedAt: item.updatedAt,
      path: "/health",
    })),
    ...recentServices.map((item) => ({
      id: `service-${item._id}`,
      type: "service",
      title: item.name,
      updatedAt: item.updatedAt,
      path: "/services",
    })),
  ]
    .sort((first, second) => new Date(second.updatedAt) - new Date(first.updatedAt))
    .slice(0, 6);

  let weather = null;
  let weatherUnavailableReason = null;
  if (Number.isFinite(village.latitude) && Number.isFinite(village.longitude)) {
    try {
      weather = await getCurrentWeather(village.latitude, village.longitude);
    } catch (error) {
      if (error.statusCode !== 502) throw error;
      weatherUnavailableReason = error.message;
    }
  } else {
    weatherUnavailableReason = "Weather coordinates have not been set for this village";
  }

  return response.status(200).json({
    success: true,
    data: {
      village: { ...village, id: village._id.toString() },
      statistics: {
        population: village.population,
        households: village.households,
        activeSchemes,
        activeServices,
        healthFacilities,
        pendingComplaints,
        upcomingEvents,
        announcements: announcementCount,
      },
      weather,
      weatherUnavailableReason,
      upcomingEvents: upcomingEventItems,
      announcements,
      recentActivity,
    },
  });
}

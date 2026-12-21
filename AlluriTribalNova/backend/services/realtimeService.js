import Announcement from "../models/Announcement.js";
import Complaint from "../models/Complaint.js";
import Event from "../models/Event.js";
import Notification, { categoryForType } from "../models/Notification.js";
import Scheme from "../models/Scheme.js";
import User from "../models/User.js";
import Village from "../models/Village.js";
import { getSocketServer, userRoom, villageRoom } from "../socket/socketServer.js";
import { ROLES } from "../utils/roles.js";

const pendingStatuses = ["submitted", "under_review", "in_progress", "in_review", "assigned"];
const staffRoles = [ROLES.VILLAGE_SECRETARY, ROLES.VILLAGE_ADMIN, ROLES.DISTRICT_ADMIN];

const statusNames = {
  en: {
    submitted: "Submitted",
    under_review: "Under review",
    in_review: "Under review",
    in_progress: "In progress",
    assigned: "Assigned",
    resolved: "Resolved",
    rejected: "Rejected",
  },
  te: {
    submitted: "సమర్పించబడింది",
    under_review: "పరిశీలనలో ఉంది",
    in_review: "పరిశీలనలో ఉంది",
    in_progress: "పనిలో ఉంది",
    assigned: "కేటాయించబడింది",
    resolved: "పరిష్కరించబడింది",
    rejected: "తిరస్కరించబడింది",
  },
  hi: {
    submitted: "जमा की गई",
    under_review: "समीक्षाधीन",
    in_review: "समीक्षाधीन",
    in_progress: "कार्य प्रगति पर",
    assigned: "सौंपा गया",
    resolved: "हल की गई",
    rejected: "अस्वीकृत",
  },
};

const announcementTitles = {
  en: "New village announcement",
  te: "గ్రామంలో కొత్త ప్రకటన",
  hi: "गांव की नई घोषणा",
};

const announcementTitlesByCategory = {
  government: { en: "Government update", te: "ప్రభుత్వ సమాచారం", hi: "सरकारी सूचना" },
  education: { en: "Education update", te: "విద్యా సమాచారం", hi: "शिक्षा सूचना" },
  agriculture: { en: "Agriculture alert", te: "వ్యవసాయ హెచ్చరిక", hi: "कृषि चेतावनी" },
  health: { en: "Health update", te: "ఆరోగ్య సమాచారం", hi: "स्वास्थ्य सूचना" },
  emergency: { en: "Emergency alert", te: "అత్యవసర హెచ్చరిక", hi: "आपातकालीन चेतावनी" },
};

const schemeTitles = {
  en: "New government scheme",
  te: "కొత్త ప్రభుత్వ పథకం",
  hi: "नई सरकारी योजना",
};

function notificationView(notification) {
  return {
    id: notification._id.toString(),
    type: notification.type,
    category: notification.category || categoryForType(notification.type),
    title: notification.title,
    body: notification.body,
    relatedModel: notification.relatedModel,
    relatedId: notification.relatedId?.toString() || null,
    readAt: notification.readAt,
    createdAt: notification.createdAt,
  };
}

function emitNotification(notification) {
  getSocketServer()
    ?.to(userRoom(notification.recipientId))
    .emit("notification:new", notificationView(notification));
}

export async function createNotification(values) {
  const notification = await Notification.create({
    ...values,
    isSampleData: false,
  });
  emitNotification(notification);
  return notification;
}

export function emitNotificationUpdated(notification) {
  getSocketServer()
    ?.to(userRoom(notification.recipientId))
    .emit("notification:updated", notificationView(notification));
}

export function emitHealthFacilitiesUpdated(villageId, action) {
  const villageIdString = villageId.toString();
  getSocketServer()
    ?.to(villageRoom(villageIdString))
    .emit("health:facilitiesUpdated", {
      villageId: villageIdString,
      action,
      updatedAt: new Date().toISOString(),
    });
}

export async function emitDashboardCountersUpdated(villageId) {
  const villageIdString = villageId.toString();
  const now = new Date();
  const [village, activeSchemes, pendingComplaints, upcomingEvents, announcements] = await Promise.all([
    Village.findById(villageId).select("population households").lean(),
    Scheme.countDocuments({
      status: "published",
      $or: [{ scope: { $in: ["central", "andhra-pradesh"] } }, { villageId }],
    }),
    Complaint.countDocuments({
      villageId,
      status: { $in: pendingStatuses },
    }),
    Event.countDocuments({
      villageId,
      status: "scheduled",
      startsAt: { $gte: now },
    }),
    Announcement.countDocuments({
      villageId,
      status: "published",
      publishedAt: { $lte: now },
      $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
    }),
  ]);

  getSocketServer()
    ?.to(villageRoom(villageIdString))
    .emit("dashboard:countersUpdated", {
      villageId: villageIdString,
      statistics: {
        population: village?.population ?? null,
        households: village?.households ?? null,
        activeSchemes,
        pendingComplaints,
        upcomingEvents,
        announcements,
      },
    });
}

export async function emitDashboardCountersUpdatedForAllVillages() {
  const villages = await Village.find({ isActive: true }).select("_id").lean();
  await Promise.all(villages.map((village) => emitDashboardCountersUpdated(village._id)));
}

export async function notifyComplaintStatusChange(complaint, changedByName) {
  const statusHistory = complaint.statusHistory[complaint.statusHistory.length - 1];
  const notificationRecipient = await User.findOne({
    _id: complaint.createdBy,
    isActive: true,
    "settings.notificationPreferences.inApp": { $ne: false },
  }).select("_id preferredLanguage");

  if (notificationRecipient) {
    const language = notificationRecipient.preferredLanguage || "te";
    const localizedStatus = statusNames[language]?.[complaint.status] || statusNames.te[complaint.status];
    const title = {
      en: "Complaint status updated",
      te: "ఫిర్యాదు స్థితి నవీకరించబడింది",
      hi: "शिकायत की स्थिति अपडेट हुई",
    };
    const body = {
      en: `${complaint.ticketNumber}: ${localizedStatus}`,
      te: `${complaint.ticketNumber}: ${localizedStatus}`,
      hi: `${complaint.ticketNumber}: ${localizedStatus}`,
    };
    await createNotification({
      recipientId: notificationRecipient._id,
      type: "complaint",
      title: title[language] || title.te,
      body: body[language] || body.te,
      relatedModel: "Complaint",
      relatedId: complaint._id,
    });
  }

  getSocketServer()
    ?.to(userRoom(complaint.createdBy))
    .emit("complaint:statusChanged", {
      complaintId: complaint._id.toString(),
      ticketNumber: complaint.ticketNumber,
      status: complaint.status,
      updatedAt: complaint.updatedAt,
      statusHistory: {
        status: statusHistory.status,
        note: statusHistory.note,
        changedAt: statusHistory.changedAt,
        changedBy: { name: changedByName },
      },
    });
}

export async function publishAnnouncementRealtime(announcement, authorId) {
  const audienceFilter = announcement.audience === "staff"
    ? { roles: { $in: staffRoles } }
    : announcement.audience === "citizens" || announcement.audience === "farmers"
      ? { roles: ROLES.CITIZEN }
      : {};
  const audienceUsers = await User.find({
    villageId: announcement.villageId,
    isActive: true,
    _id: { $ne: authorId },
    ...audienceFilter,
  }).select("_id preferredLanguage settings.notificationPreferences.inApp").lean();
  const recipients = audienceUsers.filter(
    (recipient) => recipient.settings?.notificationPreferences?.inApp !== false,
  );

  const category = announcement.category || "general";
  const titles = announcementTitlesByCategory[category] || announcementTitles;
  const notificationRecords = recipients.map((recipient) => {
    const language = recipient.preferredLanguage || "te";
    return {
      recipientId: recipient._id,
      type: "announcement",
      category,
      title: titles[language] || titles.te,
      body: announcement.title,
      relatedModel: "Announcement",
      relatedId: announcement._id,
      isSampleData: false,
    };
  });
  const notifications = notificationRecords.length
    ? await Notification.insertMany(notificationRecords)
    : [];
  notifications.forEach(emitNotification);

  const payload = {
    id: announcement._id.toString(),
    villageId: announcement.villageId.toString(),
    category,
    title: announcement.title,
    body: announcement.body,
    audience: announcement.audience,
    publishedAt: announcement.publishedAt,
    createdBy: authorId.toString(),
  };
  const io = getSocketServer();
  if (announcement.audience === "everyone") {
    io?.to(villageRoom(announcement.villageId)).emit("announcement:new", payload);
  } else {
    audienceUsers.forEach((recipient) => {
      io?.to(userRoom(recipient._id)).emit("announcement:new", payload);
    });
  }

  await emitDashboardCountersUpdated(announcement.villageId);
}

// Tells people that a scheme is now published: everyone in its village, or every active
// user when it is a state or central scheme. People who turned off in-app alerts are skipped.
export async function notifySchemePublished(scheme, authorId) {
  const recipients = await User.find({
    isActive: true,
    _id: { $ne: authorId },
    "settings.notificationPreferences.inApp": { $ne: false },
    ...(scheme.villageId ? { villageId: scheme.villageId } : {}),
  }).select("_id preferredLanguage").lean();
  if (!recipients.length) return;

  const notifications = await Notification.insertMany(recipients.map((recipient) => {
    const language = recipient.preferredLanguage || "te";
    return {
      recipientId: recipient._id,
      type: "scheme",
      category: "government",
      title: schemeTitles[language] || schemeTitles.te,
      body: scheme.summary ? `${scheme.name}: ${scheme.summary}`.slice(0, 2000) : scheme.name,
      relatedModel: "Scheme",
      relatedId: scheme._id,
      isSampleData: false,
    };
  }));
  notifications.forEach(emitNotification);
}

export async function emitForumPostCreated(post, authorName) {
  getSocketServer()
    ?.to(villageRoom(post.villageId))
    .emit("forum:postCreated", {
      postId: post._id.toString(),
      villageId: post.villageId.toString(),
      title: post.title,
      category: post.category,
      authorId: post.authorId.toString(),
      authorName,
      createdAt: post.createdAt,
    });
}

export async function emitForumCommentCreated(post, comment, author) {
  getSocketServer()
    ?.to(villageRoom(post.villageId))
    .emit("forum:commentCreated", {
      postId: post._id.toString(),
      villageId: post.villageId.toString(),
      postTitle: post.title,
      postAuthorId: post.authorId.toString(),
      comment: {
        id: comment._id.toString(),
        body: comment.body,
        authorId: author._id.toString(),
        authorName: author.name,
        createdAt: comment.createdAt,
      },
    });

  if (post.authorId.toString() === author._id.toString()) return;

  const recipient = await User.findOne({
    _id: post.authorId,
    isActive: true,
    "settings.notificationPreferences.inApp": { $ne: false },
  }).select("_id preferredLanguage");
  if (!recipient) return;

  const titles = {
    en: "New comment on your forum post",
    te: "మీ చర్చా పోస్ట్‌పై కొత్త వ్యాఖ్య",
    hi: "आपकी चर्चा पोस्ट पर नई टिप्पणी",
  };
  const language = recipient.preferredLanguage || "te";
  await createNotification({
    recipientId: recipient._id,
    type: "forum",
    title: titles[language] || titles.te,
    body: post.title,
    relatedModel: "ForumPost",
    relatedId: post._id,
  });
}

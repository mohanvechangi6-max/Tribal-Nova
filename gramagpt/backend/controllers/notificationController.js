import Notification, { categoryForType } from "../models/Notification.js";
import AppError from "../utils/appError.js";
import { emitNotificationUpdated } from "../services/realtimeService.js";
import { getSocketServer, userRoom } from "../socket/socketServer.js";

function serializeNotification(notification) {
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

export async function listNotifications(request, response) {
  const limit = Math.min(Number(request.query.limit) || 20, 100);
  const filter = { recipientId: request.user._id, isSampleData: false };
  const [notifications, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).limit(limit).lean(),
    Notification.countDocuments({ ...filter, readAt: null }),
  ]);
  return response.status(200).json({
    success: true,
    data: {
      notifications: notifications.map(serializeNotification),
      unreadCount,
    },
  });
}

export async function markNotificationRead(request, response) {
  const notification = await Notification.findOne({
    _id: request.params.notificationId,
    recipientId: request.user._id,
    isSampleData: false,
  });
  if (!notification) throw new AppError("Notification was not found", 404);

  if (!notification.readAt) {
    notification.readAt = new Date();
    await notification.save();
    emitNotificationUpdated(notification);
  }
  return response.status(200).json({
    success: true,
    data: { notification: serializeNotification(notification) },
  });
}

export async function markAllNotificationsRead(request, response) {
  const result = await Notification.updateMany(
    { recipientId: request.user._id, isSampleData: false, readAt: null },
    { $set: { readAt: new Date() } },
  );
  if (result.modifiedCount) {
    getSocketServer()
      ?.to(userRoom(request.user._id))
      .emit("notification:readAll", { readAt: new Date() });
  }
  return response.status(200).json({
    success: true,
    data: { updatedCount: result.modifiedCount },
  });
}

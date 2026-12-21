import { api } from "./api";
import {
  clearPending,
  queueRead,
  queueReadAll,
  readCache,
  readPending,
  saveCache,
  updateCache,
} from "../utils/notificationStore";

const LIST_LIMIT = 50;

// A request that never reached the server (no network), as opposed to a server error.
const isNetworkError = (error) => !error?.response;

let flushing = null;

export const notificationService = {
  // Fetches the latest notifications and saves them on the device.
  async list() {
    const response = await api.get("/notifications", { params: { limit: LIST_LIMIT } });
    const data = response.data.data;
    await saveCache(data);
    return { ...data, syncedAt: new Date().toISOString() };
  },

  // The saved copy, for when the server cannot be reached.
  readSaved() {
    return readCache();
  },

  async markRead(notificationId) {
    try {
      const response = await api.patch(`/notifications/${notificationId}/read`);
      const notification = response.data.data.notification;
      await updateCache((items) => items.map((item) => (item.id === notification.id ? notification : item)));
      return notification;
    } catch (error) {
      if (!isNetworkError(error)) throw error;
      const readAt = new Date().toISOString();
      await queueRead(notificationId);
      let updated = null;
      await updateCache((items) => items.map((item) => {
        if (item.id !== notificationId) return item;
        updated = { ...item, readAt: item.readAt || readAt };
        return updated;
      }));
      return { ...(updated || { id: notificationId }), readAt: updated?.readAt || readAt, pendingSync: true };
    }
  },

  async markAllRead() {
    const readAt = new Date().toISOString();
    try {
      const response = await api.patch("/notifications/read-all");
      await updateCache((items) => items.map((item) => ({ ...item, readAt: item.readAt || readAt })));
      return response.data.data;
    } catch (error) {
      if (!isNetworkError(error)) throw error;
      await queueReadAll();
      await updateCache((items) => items.map((item) => ({ ...item, readAt: item.readAt || readAt })));
      return { updatedCount: 0, pendingSync: true };
    }
  },

  // Sends "mark as read" actions that were made offline. Returns how many were sent.
  flushPending() {
    if (flushing) return flushing;
    flushing = (async () => {
      const pending = await readPending();
      if (!pending || (!pending.readAll && !pending.readIds.length)) return 0;
      if (pending.readAll) {
        await api.patch("/notifications/read-all");
      } else {
        for (const id of pending.readIds) {
          try {
            await api.patch(`/notifications/${id}/read`);
          } catch (error) {
            // A notification that was removed on the server no longer needs marking.
            if (isNetworkError(error)) throw error;
          }
        }
      }
      await clearPending();
      return pending.readAll ? 1 : pending.readIds.length;
    })().finally(() => { flushing = null; });
    return flushing;
  },
};

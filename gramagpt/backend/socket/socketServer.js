import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { Server } from "socket.io";
import User from "../models/User.js";
import Village from "../models/Village.js";
import { ensureAppointmentAccess } from "../services/healthAccess.js";
import {
  canShareLiveLocation,
  normalizeLiveLocation,
  toPublicLiveLocation,
} from "../utils/liveLocation.js";
import { ROLES } from "../utils/roles.js";

let socketServer;
const liveLocationRoom = "location:shared";
const liveLocations = new Map();
const liveLocationExpiryMs = 45000;

function removeLiveLocation(userId, socketId) {
  const location = liveLocations.get(userId);
  if (!location || location.socketId !== socketId) return;
  liveLocations.delete(userId);
  socketServer?.to(liveLocationRoom).emit("location:stopped", { id: location.id });
}

function expireStaleLiveLocations() {
  const cutoff = Date.now() - liveLocationExpiryMs;
  for (const [userId, location] of liveLocations) {
    if (Date.parse(location.updatedAt) < cutoff) {
      removeLiveLocation(userId, location.socketId);
    }
  }
}

export function userRoom(userId) {
  return `user:${userId}`;
}

export function villageRoom(villageId) {
  return `village:${villageId}`;
}

export function initializeSocketServer(server, origin) {
  socketServer = new Server(server, {
    cors: {
      origin,
      methods: ["GET", "POST"],
    },
  });
  const expiryTimer = setInterval(expireStaleLiveLocations, 15000);
  expiryTimer.unref();

  socketServer.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (typeof token !== "string" || !token) {
      return next(new Error("Authentication required"));
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return next(new Error("Invalid authentication credentials"));
    }

    if (!payload || typeof payload !== "object" || typeof payload.sub !== "string") {
      return next(new Error("Invalid authentication credentials"));
    }

    let user;
    try {
      user = await User.findById(payload.sub).select("+tokenVersion");
    } catch (error) {
      return next(error);
    }
    if (!user || !user.isActive || payload.tokenVersion !== user.tokenVersion) {
      return next(new Error("Invalid authentication credentials"));
    }

    socket.data.userId = user._id.toString();
    socket.data.villageId = user.villageId?.toString() || null;
    socket.data.roles = user.roles;
    socket.data.userName = user.name;
    return next();
  });

  socketServer.on("connection", (socket) => {
    socket.join(userRoom(socket.data.userId));
    if (socket.data.villageId) socket.join(villageRoom(socket.data.villageId));

    socket.on("location:subscribe", async (acknowledge) => {
      try {
        await socket.join(liveLocationRoom);
        socket.emit("location:snapshot", {
          locations: [...liveLocations.values()].map(toPublicLiveLocation),
        });
        acknowledge?.({ success: true });
      } catch (error) {
        console.error("Could not subscribe to live locations", error);
        acknowledge?.({ success: false, code: "subscription_failed" });
      }
    });

    socket.on("location:unsubscribe", () => {
      void socket.leave(liveLocationRoom);
    });

    socket.on("location:share", (payload, acknowledge) => {
      if (!canShareLiveLocation(socket.data.roles)) {
        acknowledge?.({ success: false, code: "sharing_not_allowed" });
        return;
      }

      const now = Date.now();
      if (now - (socket.data.lastLiveLocationAt || 0) < 5000) {
        acknowledge?.({ success: false, code: "rate_limited" });
        return;
      }

      const existing = liveLocations.get(socket.data.userId);
      const location = normalizeLiveLocation(payload, {
        id: existing?.id || randomUUID(),
        name: socket.data.userName,
        roles: socket.data.roles,
        updatedAt: new Date(now).toISOString(),
      });
      if (!location) {
        acknowledge?.({ success: false, code: "invalid_location" });
        return;
      }

      socket.data.lastLiveLocationAt = now;
      liveLocations.set(socket.data.userId, {
        ...location,
        socketId: socket.id,
        userId: socket.data.userId,
      });
      socketServer.to(liveLocationRoom).emit("location:update", toPublicLiveLocation(location));
      acknowledge?.({ success: true });
    });

    socket.on("location:stop", (acknowledge) => {
      removeLiveLocation(socket.data.userId, socket.id);
      socket.data.lastLiveLocationAt = 0;
      acknowledge?.({ success: true });
    });

    socket.on("disconnect", () => {
      removeLiveLocation(socket.data.userId, socket.id);
    });

    socket.on("village:join", async (request, acknowledge) => {
      if (typeof acknowledge !== "function") return;
      const villageId = request?.villageId;
      if (typeof villageId !== "string" || !mongoose.isValidObjectId(villageId)) {
        return acknowledge({ success: false, message: "A valid village is required" });
      }

      const canChooseVillage =
        socket.data.roles.includes(ROLES.DISTRICT_ADMIN) || !socket.data.villageId;
      if (!canChooseVillage && socket.data.villageId !== villageId) {
        return acknowledge({ success: false, message: "You cannot join this village room" });
      }

      try {
        const village = await Village.findOne({ _id: villageId, isActive: true }).select("_id");
        if (!village) {
          return acknowledge({ success: false, message: "Village was not found or is inactive" });
        }
        for (const room of socket.rooms) {
          if (room.startsWith("village:") && room !== villageRoom(villageId)) {
            await socket.leave(room);
          }
        }
        await socket.join(villageRoom(villageId));
        socket.data.villageId = villageId;
        return acknowledge({ success: true, villageId });
      } catch (error) {
        console.error("Could not join the requested village room", error);
        return acknowledge({ success: false, message: "Unable to join the village room" });
      }
    });

    socket.on("health:consultation:join", async (request, acknowledge) => {
      if (typeof acknowledge !== "function") return;
      const appointmentId = request?.appointmentId;
      if (typeof appointmentId !== "string" || !mongoose.isValidObjectId(appointmentId)) {
        return acknowledge({ success: false, message: "A valid appointment is required" });
      }
      try {
        await ensureAppointmentAccess(socket.data.userId, appointmentId);
        await socket.join(`health:consultation:${appointmentId}`);
        return acknowledge({ success: true });
      } catch (error) {
        return acknowledge({ success: false, message: error.statusCode === 404 ? "Appointment was not found" : error.message });
      }
    });

    socket.on("health:consultation:leave", (request) => {
      if (typeof request?.appointmentId === "string") {
        void socket.leave(`health:consultation:${request.appointmentId}`);
      }
    });
    socket.emit("connected", {
      userId: socket.data.userId,
      villageId: socket.data.villageId,
    });
  });

  return socketServer;
}

export function getSocketServer() {
  return socketServer;
}

export function disconnectUserSockets(userId) {
  socketServer?.in(userRoom(userId)).disconnectSockets(true);
}

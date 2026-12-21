import { createHash, randomBytes } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import jwt from "jsonwebtoken";
import path from "node:path";
import { fileURLToPath } from "node:url";
import User from "../models/User.js";
import { assertMailConfigured, sendPasswordResetEmail } from "../services/emailService.js";
import { disconnectUserSockets } from "../socket/socketServer.js";
import AppError from "../utils/appError.js";
import { processProfileAvatar } from "../utils/profileAvatar.js";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const uploadRoot = path.resolve(process.env.UPLOADS_DIR || path.resolve(currentDirectory, "../uploads"));
const avatarDirectory = path.join(uploadRoot, "avatars");

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  avatarUrl: user.avatarUrl,
  roles: user.roles,
  villageId: user.villageId,
  preferredLanguage: user.preferredLanguage,
  settings: user.settings,
});

function createAccessToken(user) {
  return jwt.sign(
    { tokenVersion: user.tokenVersion },
    process.env.JWT_SECRET,
    {
      subject: user.id,
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    },
  );
}

function passwordResetHash(token) {
  return createHash("sha256").update(token).digest("hex");
}

export async function register(request, response) {
  const user = await User.create({
    name: request.body.name,
    email: request.body.email,
    phone: request.body.phone,
    passwordHash: request.body.password,
    villageId: request.body.villageId || null,
    preferredLanguage: request.body.preferredLanguage || "te",
    roles: ["Citizen"],
  });

  const token = createAccessToken(user);
  return response.status(201).json({
    success: true,
    data: { user: publicUser(user), token },
  });
}

export async function login(request, response) {
  const user = await User.findOne({ email: request.body.email }).select(
    "+passwordHash +tokenVersion",
  );

  if (!user || !user.isActive || !(await user.comparePassword(request.body.password))) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = createAccessToken(user);
  return response.status(200).json({
    success: true,
    data: { user: publicUser(user), token },
  });
}

export async function logout(request, response) {
  request.user.tokenVersion += 1;
  await request.user.save();
  disconnectUserSockets(request.user._id);

  return response.status(200).json({
    success: true,
    message: "Logged out. All access tokens for this account have been revoked.",
  });
}

export async function getCurrentUser(request, response) {
  return response.status(200).json({
    success: true,
    data: { user: publicUser(request.user) },
  });
}

export async function updateAvatar(request, response) {
  const image = await processProfileAvatar(request.file);
  await mkdir(avatarDirectory, { recursive: true });

  const filename = `${randomBytes(16).toString("hex")}.webp`;
  const storedPath = path.join(avatarDirectory, filename);
  const oldAvatarMatch = /^\/uploads\/avatars\/([a-f0-9]{32}\.webp)$/i.exec(request.user.avatarUrl || "");

  await writeFile(storedPath, image, { flag: "wx" });
  request.user.avatarUrl = `/uploads/avatars/${filename}`;

  try {
    await request.user.save();
  } catch (error) {
    try {
      await unlink(storedPath);
    } catch (cleanupError) {
      if (cleanupError.code !== "ENOENT") {
        console.error("Could not remove an unsaved profile photo", cleanupError);
      }
    }
    throw error;
  }

  if (oldAvatarMatch) {
    try {
      await unlink(path.join(avatarDirectory, oldAvatarMatch[1]));
    } catch (error) {
      if (error.code !== "ENOENT") {
        console.error("Could not remove the replaced profile photo", error);
      }
    }
  }

  return response.status(200).json({
    success: true,
    data: { user: publicUser(request.user) },
  });
}

export async function updateProfile(request, response) {
  const profileFields = ["name", "email", "phone", "preferredLanguage"];
  const updates = profileFields.filter((field) => request.body[field] !== undefined);

  if (updates.length === 0) {
    throw new AppError("Provide at least one profile field to update", 400);
  }

  for (const field of updates) {
    request.user[field] = request.body[field];
  }

  await request.user.save();
  return response.status(200).json({
    success: true,
    data: { user: publicUser(request.user) },
  });
}

export async function changePassword(request, response) {
  const user = await User.findById(request.user._id).select("+passwordHash +tokenVersion");

  if (!user || !(await user.comparePassword(request.body.currentPassword))) {
    throw new AppError("Current password is incorrect", 400);
  }

  user.passwordHash = request.body.newPassword;
  user.tokenVersion += 1;
  await user.save();
  disconnectUserSockets(user._id);

  return response.status(200).json({
    success: true,
    message: "Password changed. Please sign in again.",
  });
}

export async function updateSettings(request, response) {
  const { preferredLanguage, settings = {} } = request.body;
  const settingFields = ["theme", "textSize", "notificationPreferences"];
  const changedSettings = settingFields.filter((field) => settings[field] !== undefined);

  if (preferredLanguage === undefined && changedSettings.length === 0) {
    throw new AppError("Provide at least one preference to update", 400);
  }

  if (preferredLanguage !== undefined) {
    request.user.preferredLanguage = preferredLanguage;
  }

  for (const field of changedSettings) {
    request.user.settings[field] = settings[field];
  }

  await request.user.save();
  return response.status(200).json({
    success: true,
    data: { user: publicUser(request.user) },
  });
}

export async function forgotPassword(request, response) {
  const { email } = request.body;
  assertMailConfigured();
  const user = await User.findOne({ email }).select("+passwordResetTokenHash +passwordResetExpires");

  if (user && user.isActive) {
    const resetToken = randomBytes(32).toString("hex");
    const frontendUrl = process.env.FRONTEND_URL || process.env.CLIENT_URL;

    if (!frontendUrl) {
      throw new AppError("FRONTEND_URL is not configured", 503);
    }

    const resetUrl = new URL("/reset-password", frontendUrl);
    resetUrl.searchParams.set("token", resetToken);

    user.passwordResetTokenHash = passwordResetHash(resetToken);
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    try {
      await sendPasswordResetEmail({ email: user.email, name: user.name, resetUrl: resetUrl.href });
    } catch (error) {
      user.passwordResetTokenHash = undefined;
      user.passwordResetExpires = undefined;
      await user.save();
      console.error("Password reset email delivery failed", error);
    }
  }

  return response.status(202).json({
    success: true,
    message:
      "If an active account matches that email, instructions may be sent. For privacy, this response does not confirm whether the address is registered or email delivery succeeded.",
  });
}

export async function resetPassword(request, response) {
  const user = await User.findOne({
    passwordResetTokenHash: passwordResetHash(request.body.token),
    passwordResetExpires: { $gt: new Date() },
    isActive: true,
  }).select("+passwordResetTokenHash +passwordResetExpires +tokenVersion");

  if (!user) {
    throw new AppError("Password-reset token is invalid or expired", 400);
  }

  user.passwordHash = request.body.password;
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpires = undefined;
  user.tokenVersion += 1;
  await user.save();
  disconnectUserSockets(user._id);

  return response.status(200).json({
    success: true,
    message: "Password has been reset. Please log in with the new password.",
  });
}


import jwt from "jsonwebtoken";
import User from "../models/User.js";
import AppError from "../utils/appError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const requireAuth = asyncHandler(async (request, response, next) => {
  const authorization = request.get("authorization");
  const [scheme, token] = authorization?.split(" ") || [];

  if (scheme !== "Bearer" || !token) {
    throw new AppError("Authentication token is required", 401);
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new AppError("Authentication token is invalid or expired", 401);
  }

  if (!payload || typeof payload !== "object" || typeof payload.sub !== "string") {
    throw new AppError("Authentication token is invalid", 401);
  }

  const user = await User.findById(payload.sub).select("+tokenVersion");

  if (!user || !user.isActive || payload.tokenVersion !== user.tokenVersion) {
    throw new AppError("Authentication token is invalid or has been revoked", 401);
  }

  request.user = user;
  return next();
});


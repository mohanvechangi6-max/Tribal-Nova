import { validationResult } from "express-validator";
import AppError from "../utils/appError.js";

export default function validateRequest(request, response, next) {
  const result = validationResult(request);

  if (!result.isEmpty()) {
    const details = result.array().map(({ path, msg, location }) => ({
      field: path,
      message: msg,
      location,
    }));

    return next(new AppError("Request validation failed", 400, details));
  }

  return next();
}


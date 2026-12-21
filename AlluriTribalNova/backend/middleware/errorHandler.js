import AppError from "../utils/appError.js";

export function notFoundHandler(request, response, next) {
  next(new AppError(`Route not found: ${request.method} ${request.originalUrl}`, 404));
}

export function errorHandler(error, request, response, next) {
  if (response.headersSent) return next(error);

  if (error?.name === "MulterError") {
    const statusCode = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    return response.status(statusCode).json({
      success: false,
      message:
        error.code === "LIMIT_FILE_SIZE"
          ? "Images must be no larger than 5 MB"
          : "Only one image can be uploaded",
    });
  }

  if (error?.name === "ValidationError" || error?.name === "CastError") {
    return response.status(400).json({
      success: false,
      message: error.name === "ValidationError" ? "Request data is invalid" : "Invalid resource identifier",
    });
  }

  if (error?.code === 11000) {
    const fields = Object.keys(error.keyPattern || {});
    return response.status(409).json({
      success: false,
      message: `A record already exists for: ${fields.join(", ") || "a unique field"}`,
    });
  }

  const statusCode = Number.isInteger(error.statusCode)
    ? error.statusCode
    : Number.isInteger(error.status)
      ? error.status
      : 500;
  const message =
    statusCode >= 500 && process.env.NODE_ENV === "production"
      ? "Internal server error"
      : error.message || "Internal server error";

  if (statusCode >= 500) {
    console.error(error);
  }

  return response.status(statusCode).json({
    success: false,
    message,
    ...(error.details ? { errors: error.details } : {}),
  });
}


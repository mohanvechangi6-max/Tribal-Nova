import AppError from "../utils/appError.js";

export function allowRoles(...allowedRoles) {
  return function roleGuard(request, response, next) {
    if (!request.user) {
      return next(new AppError("Authentication is required", 401));
    }

    const isAllowed = request.user.roles.some((role) => allowedRoles.includes(role));
    if (!isAllowed) {
      return next(new AppError("You do not have permission to access this resource", 403));
    }

    return next();
  };
}


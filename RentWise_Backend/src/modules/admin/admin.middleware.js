import { AppError } from "../../utils/errors.js";

export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return next(new AppError("Admin privileges required", 403, "FORBIDDEN"));
  }
  next();
};

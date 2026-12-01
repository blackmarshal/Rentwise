import express from "express";
import { uploadMiddleware } from "../../middlewares/upload.middleware.js";
import { optionalAuth, protect } from "../../middlewares/auth.middleware.js";
import { uploadRateLimiter } from "../../middlewares/rateLimit.middleware.js";
import { AppError } from "../../utils/errors.js";
import { uploadMultipleMedia, uploadSingleMedia } from "./media.controller.js";

const mediaRouter = express.Router();

const requireAuthForNonProfileUpload = (req, res, next) => {
  const folder = String(req.query.folder || "properties");
  if (folder !== "profile" && !req.user) {
    return next(
      new AppError("Authentication required for non-profile uploads", 401, "UNAUTHORIZED")
    );
  }
  next();
};

mediaRouter.post(
  "/upload",
  uploadRateLimiter,
  optionalAuth,
  requireAuthForNonProfileUpload,
  uploadMiddleware.single("file"),
  uploadSingleMedia
);

mediaRouter.post(
  "/upload-multiple",
  uploadRateLimiter,
  protect,
  uploadMiddleware.array("files", 10),
  uploadMultipleMedia
);

export default mediaRouter;

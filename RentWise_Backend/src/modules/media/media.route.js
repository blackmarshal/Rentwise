import express from "express";
import { uploadMiddleware } from "../../middlewares/upload.middleware.js";
import { optionalAuth } from "../../middlewares/auth.middleware.js";
import { uploadMultipleMedia, uploadSingleMedia } from "./media.controller.js";

const mediaRouter = express.Router();

mediaRouter.post(
  "/upload",
  optionalAuth,
  uploadMiddleware.single("file"),
  uploadSingleMedia
);

mediaRouter.post(
  "/upload-multiple",
  optionalAuth,
  uploadMiddleware.array("files", 10),
  uploadMultipleMedia
);

export default mediaRouter;

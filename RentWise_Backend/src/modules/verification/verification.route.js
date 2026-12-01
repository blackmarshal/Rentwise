import express from "express";
import { protect } from "../../middlewares/auth.middleware.js";
import { requireAdmin } from "../admin/admin.middleware.js";
import {
  getVerificationStatus,
  listVerificationQueue,
  reviewVerification,
  submitVerification,
} from "./verification.controller.js";

const verificationRouter = express.Router();

verificationRouter.post("/submit", protect, submitVerification);
verificationRouter.get("/status/:targetType/:targetId", protect, getVerificationStatus);
verificationRouter.get("/queue", protect, requireAdmin, listVerificationQueue);
verificationRouter.post("/:id/review", protect, requireAdmin, reviewVerification);

export default verificationRouter;

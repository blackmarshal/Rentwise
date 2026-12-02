import express from "express";
import { ENV } from "../config/env.js";
import { getDbMode, isMongoConnected, pingDb } from "../database/mongo.js";
import { authRateLimiter } from "../middlewares/rateLimit.middleware.js";
import authRoutes from "../modules/auth/auth.route.js";
import userRouter from "../modules/users/user.route.js";
import propertyRouter from "../modules/properties/property.route.js";
import mediaRouter from "../modules/media/media.route.js";
import bookmarkRouter from "../modules/bookmarks/bookmark.route.js";
import bookingRouter from "../modules/booking/booking.route.js";
import chatRouter from "../modules/chat/chat.route.js";
import roommateRouter from "../modules/roommate/roommate.route.js";
import notificationRouter from "../modules/notifications/notification.route.js";
import tenantRouter from "../modules/tenants/tenant.route.js";
import agreementRouter from "../modules/agreements/agreement.route.js";
import analyticsRouter from "../modules/analytics/analytics.route.js";
import adminRouter from "../modules/admin/admin.route.js";
import rentScoreRouter from "../modules/rent-score/rentScore.route.js";
import reviewRouter from "../modules/reviews/review.route.js";
import reportRouter from "../modules/reports/report.route.js";
import searchRouter from "../modules/search/search.route.js";
import verificationRouter from "../modules/verification/verification.route.js";
import complaintRouter from "../modules/complaints/complaint.route.js";
import appConfigRouter from "../modules/app-config/appConfig.route.js";

const router = express.Router();

router.get("/health", async (req, res) => {
  if (ENV.MAINTENANCE_MODE) {
    return res.status(503).json({
      success: false,
      code: "MAINTENANCE_MODE",
      status: "maintenance",
      message: "RentWise is undergoing scheduled maintenance.",
      timestamp: new Date().toISOString(),
    });
  }

  const dbHealthy = await pingDb();
  if (!dbHealthy) {
    return res.status(503).json({
      success: false,
      code: "DB_UNAVAILABLE",
      status: "degraded",
      dbMode: getDbMode(),
      dbConnected: isMongoConnected(),
      message: "Database connection is currently unavailable.",
      timestamp: new Date().toISOString(),
    });
  }

  return res.json({
    success: true,
    status: "ok",
    maintenance: false,
    environment: ENV.NODE_ENV,
    dbMode: getDbMode(),
    dbConnected: isMongoConnected(),
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

router.get("/health/ready", async (req, res) => {
  const dbHealthy = await pingDb();
  if (ENV.MAINTENANCE_MODE || !dbHealthy) {
    return res.status(503).json({
      success: false,
      ready: false,
      maintenance: ENV.MAINTENANCE_MODE,
      dbConnected: isMongoConnected(),
    });
  }
  return res.json({
    success: true,
    ready: true,
    dbMode: getDbMode(),
  });
});

router.use((req, res, next) => {
  if (ENV.MAINTENANCE_MODE) {
    return res.status(503).json({
      success: false,
      code: "MAINTENANCE_MODE",
      message: "RentWise is undergoing scheduled maintenance. Please try again shortly.",
    });
  }
  next();
});

router.use("/auth", authRateLimiter, authRoutes);
router.use("/users", userRouter);
router.use("/properties", propertyRouter);
router.use("/media", mediaRouter);
router.use("/bookmarks", bookmarkRouter);
router.use("/bookings", bookingRouter);
router.use("/chats", chatRouter);
router.use("/roommates", roommateRouter);
router.use("/notifications", notificationRouter);
router.use("/tenants", tenantRouter);
router.use("/agreements", agreementRouter);
router.use("/analytics", analyticsRouter);
router.use("/admin", adminRouter);
router.use("/rent-score", rentScoreRouter);
router.use("/reviews", reviewRouter);
router.use("/reports", reportRouter);
router.use("/search", searchRouter);
router.use("/verification", verificationRouter);
router.use("/complaints", complaintRouter);
router.use("/app-config", appConfigRouter);

export default router;

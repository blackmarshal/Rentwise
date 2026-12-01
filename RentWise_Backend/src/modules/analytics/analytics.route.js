import express from "express";
import { protect } from "../../middlewares/auth.middleware.js";
import {
  getLandlordAnalytics,
  getPlatformOverview,
  trackPropertyEvent,
} from "./analytics.controller.js";

const analyticsRouter = express.Router();

analyticsRouter.get("/landlord", protect, getLandlordAnalytics);
analyticsRouter.get("/overview", getPlatformOverview);
analyticsRouter.post("/track", trackPropertyEvent);

export default analyticsRouter;

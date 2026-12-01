import express from "express";
import { protect } from "../../middlewares/auth.middleware.js";
import { requireAdmin } from "../admin/admin.middleware.js";
import {
  getPropertyRentScore,
  recalculateAllScores,
  simulateRentScore,
} from "./rentScore.controller.js";

const rentScoreRouter = express.Router();

rentScoreRouter.post("/simulate", simulateRentScore);
rentScoreRouter.get("/property/:propertyId", getPropertyRentScore);
rentScoreRouter.post("/recalculate", protect, requireAdmin, recalculateAllScores);

export default rentScoreRouter;

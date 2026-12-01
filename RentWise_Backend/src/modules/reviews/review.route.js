import express from "express";
import { protect } from "../../middlewares/auth.middleware.js";
import {
  createReview,
  deleteReview,
  getPropertyReviews,
  markReviewHelpful,
} from "./review.controller.js";

const reviewRouter = express.Router();

reviewRouter.get("/property/:propertyId", getPropertyReviews);
reviewRouter.post("/", protect, createReview);
reviewRouter.post("/:id/helpful", protect, markReviewHelpful);
reviewRouter.delete("/:id", protect, deleteReview);

export default reviewRouter;

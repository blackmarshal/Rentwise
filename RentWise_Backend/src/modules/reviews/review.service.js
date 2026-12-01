import Review from "./review.model.js";
import { createRepository } from "../../database/repository.js";
import { AppError } from "../../utils/errors.js";
import { propertyRepo } from "../properties/property.service.js";
import { userRepo } from "../auth/auth.service.js";
import { calculateRentScore } from "../rent-score/rentScore.engine.js";

export const reviewRepo = createRepository(Review, "reviews");

const syncPropertyReviews = async (property) => {
  const standalone = await reviewRepo.find({
    propertyId: property.id,
    isDeleted: false,
  });
  const merged = [
    ...standalone,
    ...(property.reviews || []).filter(
      (r) => !standalone.some((s) => String(s.id) === String(r.id))
    ),
  ];
  const avg = merged.length
    ? Number(
        (merged.reduce((sum, r) => sum + Number(r.rating || 5), 0) / merged.length).toFixed(1)
      )
    : property.rating || 4.5;

  const scoreResult = calculateRentScore({ ...property, reviews: merged, rating: avg });
  await propertyRepo.updateById(property.id, {
    reviews: merged,
    rating: avg,
    rentScore: scoreResult.rentScore,
    scoreBreakdown: scoreResult.scoreBreakdown,
  });
};

const listByProperty = async (propertyId) => {
  const property = await propertyRepo.findById(propertyId);
  if (!property || property.isDeleted) {
    throw new AppError("Property not found", 404, "PROPERTY_NOT_FOUND");
  }
  const standalone = await reviewRepo.find(
    { propertyId: property.id, isDeleted: false },
    { sort: { createdAt: -1 } }
  );
  const combined = [
    ...standalone,
    ...(property.reviews || []).filter(
      (r) => !standalone.some((s) => String(s.id) === String(r.id))
    ),
  ];
  return { reviews: combined, averageRating: property.rating };
};

const createReview = async (userId, body) => {
  const { propertyId, rating, comment } = body;
  if (!propertyId) throw new AppError("propertyId is required", 400, "VALIDATION_ERROR");
  if (!comment || !String(comment).trim()) {
    throw new AppError("Review comment is required", 400, "VALIDATION_ERROR");
  }
  const property = await propertyRepo.findById(propertyId);
  if (!property || property.isDeleted) {
    throw new AppError("Property not found", 404, "PROPERTY_NOT_FOUND");
  }
  const user = await userRepo.findById(userId);
  const safeRating = Math.max(1, Math.min(5, Number(rating) || 5));

  const created = await reviewRepo.create({
    id: `rev-${Date.now()}`,
    propertyId: property.id,
    userId: String(userId),
    tenantName: user?.name || body.tenantName || "Verified Resident",
    rating: safeRating,
    comment: String(comment).trim(),
    verifiedStay: true,
    helpfulCount: 0,
    date: "Just now",
    isDeleted: false,
  });

  await syncPropertyReviews(property);
  return created;
};

const markHelpful = async (reviewId) => {
  const existing = await reviewRepo.findById(reviewId);
  if (!existing || existing.isDeleted) {
    throw new AppError("Review not found", 404, "REVIEW_NOT_FOUND");
  }
  return reviewRepo.updateById(existing.id, {
    helpfulCount: Number(existing.helpfulCount || 0) + 1,
  });
};

const deleteReview = async (reviewId, userId, role) => {
  const existing = await reviewRepo.findById(reviewId);
  if (!existing || existing.isDeleted) {
    throw new AppError("Review not found", 404, "REVIEW_NOT_FOUND");
  }
  if (String(existing.userId) !== String(userId) && role !== "admin") {
    throw new AppError("Not authorized to delete this review", 403, "FORBIDDEN");
  }
  const deleted = await reviewRepo.updateById(existing.id, { isDeleted: true });
  const property = await propertyRepo.findById(existing.propertyId);
  if (property) await syncPropertyReviews(property);
  return deleted;
};

export default {
  listByProperty,
  createReview,
  markHelpful,
  deleteReview,
};

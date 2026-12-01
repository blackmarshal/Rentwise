import reviewService from "./review.service.js";
import { successResponse } from "../../utils/response.js";

export const getPropertyReviews = async (req, res, next) => {
  try {
    const data = await reviewService.listByProperty(req.params.propertyId);
    return successResponse(res, "Reviews fetched", data);
  } catch (error) {
    next(error);
  }
};

export const createReview = async (req, res, next) => {
  try {
    const data = await reviewService.createReview(req.user.id, req.body);
    return successResponse(res, "Review submitted", data, 201);
  } catch (error) {
    next(error);
  }
};

export const markReviewHelpful = async (req, res, next) => {
  try {
    const data = await reviewService.markHelpful(req.params.id);
    return successResponse(res, "Review marked helpful", data);
  } catch (error) {
    next(error);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    const data = await reviewService.deleteReview(req.params.id, req.user.id, req.user.role);
    return successResponse(res, "Review deleted", data);
  } catch (error) {
    next(error);
  }
};

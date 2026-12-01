import rentScoreService from "./rentScore.service.js";
import { successResponse } from "../../utils/response.js";

export const getPropertyRentScore = async (req, res, next) => {
  try {
    const data = await rentScoreService.evaluateProperty(req.params.propertyId);
    return successResponse(res, "Rent score calculated", data);
  } catch (error) {
    next(error);
  }
};

export const simulateRentScore = (req, res, next) => {
  try {
    const data = rentScoreService.simulateScore(req.body);
    return successResponse(res, "Simulated rent score calculated", data);
  } catch (error) {
    next(error);
  }
};

export const recalculateAllScores = async (req, res, next) => {
  try {
    const data = await rentScoreService.recalculateAll();
    return successResponse(res, "All property rent scores recalculated", data);
  } catch (error) {
    next(error);
  }
};

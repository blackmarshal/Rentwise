import analyticsService from "./analytics.service.js";
import { successResponse } from "../../utils/response.js";

export const getLandlordAnalytics = async (req, res, next) => {
  try {
    const data = await analyticsService.getLandlordAnalytics(req.user.id);
    return successResponse(res, "Landlord analytics fetched", data);
  } catch (error) {
    next(error);
  }
};

export const getPlatformOverview = async (req, res, next) => {
  try {
    const data = await analyticsService.getPlatformOverview();
    return successResponse(res, "Platform overview fetched", data);
  } catch (error) {
    next(error);
  }
};

export const trackPropertyEvent = async (req, res, next) => {
  try {
    const data = await analyticsService.trackEvent(req.body.propertyId, req.body.eventType);
    return successResponse(res, "Analytics event recorded", data);
  } catch (error) {
    next(error);
  }
};

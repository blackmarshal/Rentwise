import verificationService from "./verification.service.js";
import { successResponse } from "../../utils/response.js";

export const submitVerification = async (req, res, next) => {
  try {
    const data = await verificationService.submitVerification(req.user.id, req.body);
    return successResponse(res, "Verification submitted", data, 201);
  } catch (error) {
    next(error);
  }
};

export const getVerificationStatus = async (req, res, next) => {
  try {
    const data = await verificationService.getStatus(req.params.targetType, req.params.targetId);
    return successResponse(res, "Verification status fetched", data);
  } catch (error) {
    next(error);
  }
};

export const listVerificationQueue = async (req, res, next) => {
  try {
    const data = await verificationService.listQueue();
    return successResponse(res, "Verification queue fetched", data);
  } catch (error) {
    next(error);
  }
};

export const reviewVerification = async (req, res, next) => {
  try {
    const data = await verificationService.reviewVerification(
      req.params.id,
      req.user.id,
      req.body
    );
    return successResponse(res, "Verification reviewed", data);
  } catch (error) {
    next(error);
  }
};

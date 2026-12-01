import Verification from "./verification.model.js";
import { createRepository } from "../../database/repository.js";
import { AppError } from "../../utils/errors.js";
import { propertyRepo } from "../properties/property.service.js";
import { userRepo } from "../auth/auth.service.js";
import { analyzeListingRisk, analyzeUserVerification } from "./fraudDetection.js";

export const verificationRepo = createRepository(Verification, "verifications");

const submitVerification = async (userId, body) => {
  const { targetType, targetId, documentUrls = [], videoWalkthroughUrl = "" } = body;
  if (!["property", "user"].includes(targetType)) {
    throw new AppError("targetType must be 'property' or 'user'", 400, "VALIDATION_ERROR");
  }
  if (!targetId) {
    throw new AppError("targetId is required", 400, "VALIDATION_ERROR");
  }

  let analysis;
  if (targetType === "property") {
    const property = await propertyRepo.findById(targetId);
    if (!property) throw new AppError("Property not found", 404, "PROPERTY_NOT_FOUND");
    analysis = analyzeListingRisk(property);
  } else {
    const user = await userRepo.findById(targetId);
    if (!user) throw new AppError("User not found", 404, "USER_NOT_FOUND");
    analysis = analyzeUserVerification(user, documentUrls);
  }

  return verificationRepo.create({
    id: `ver-${Date.now()}`,
    targetType,
    targetId: String(targetId),
    submittedBy: String(userId),
    documentUrls,
    videoWalkthroughUrl,
    riskScore: analysis.riskScore,
    flags: analysis.flags,
    status: "pending",
  });
};

const getStatus = async (targetType, targetId) => {
  const records = await verificationRepo.find(
    { targetType, targetId: String(targetId) },
    { sort: { createdAt: -1 }, limit: 1 }
  );
  return records[0] || { targetType, targetId, status: "unsubmitted", riskScore: 0, flags: [] };
};

const listQueue = async () => {
  const items = await verificationRepo.find({}, { sort: { createdAt: -1 } });
  return { verifications: items };
};

const reviewVerification = async (id, reviewerId, body) => {
  const record = await verificationRepo.findById(id);
  if (!record) throw new AppError("Verification request not found", 404, "NOT_FOUND");

  const status = body.decision === "rejected" ? "rejected" : "approved";
  const updated = await verificationRepo.updateById(record.id, {
    status,
    reviewerNote: body.note || "",
    reviewedBy: String(reviewerId),
    reviewedAt: new Date().toISOString(),
  });

  if (record.targetType === "property") {
    await propertyRepo.updateById(record.targetId, {
      verified: status === "approved",
      videoWalkthrough: Boolean(record.videoWalkthroughUrl) || status === "approved",
    });
  } else if (record.targetType === "user") {
    await userRepo.updateById(record.targetId, { verified: status === "approved" });
  }

  return updated;
};

export default {
  submitVerification,
  getStatus,
  listQueue,
  reviewVerification,
};

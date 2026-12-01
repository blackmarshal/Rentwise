import { comparePassword, hashPassword } from "../../utils/bcrypt.js";
import { successResponse } from "../../utils/response.js";
import { AppError } from "../../utils/errors.js";
import { sanitizeUser, userRepo } from "../auth/auth.service.js";

const pickDefined = (obj, keys) => {
  const out = {};
  keys.forEach((k) => {
    if (obj[k] !== undefined) out[k] = obj[k];
  });
  return out;
};

export const getProfile = async (req, res, next) => {
  try {
    const user = await userRepo.findById(req.user.id);
    if (!user) throw new AppError("User not found", 404, "USER_NOT_FOUND");
    return successResponse(res, "Profile fetched", sanitizeUser(user));
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const allowed = pickDefined(req.body, [
      "name",
      "bio",
      "age",
      "gender",
      "city",
      "profession",
      "profilePhoto",
      "roommateVisible",
      "roommateVerifiedOnly",
      "landlordMode",
      "language",
      "notificationsEnabled",
      "recentSearches",
      "isProfileCompleted",
    ]);

    if (req.body.role) {
      const roleLower = String(req.body.role).toLowerCase() === "owner" ? "owner" : "tenant";
      allowed.role = roleLower;
      if (allowed.landlordMode === undefined) {
        allowed.landlordMode = roleLower === "owner";
      }
    }

    const updatedUser = await userRepo.updateById(req.user.id, allowed);
    if (!updatedUser) throw new AppError("User not found", 404, "USER_NOT_FOUND");

    return successResponse(res, "Profile updated successfully", sanitizeUser(updatedUser));
  } catch (error) {
    next(error);
  }
};

export const updatePreferences = async (req, res, next) => {
  try {
    const existing = await userRepo.findById(req.user.id);
    if (!existing) throw new AppError("User not found", 404, "USER_NOT_FOUND");

    const nextPrefs = {
      ...(existing.preferences || {}),
      ...pickDefined(req.body, [
        "targetArea",
        "commuteRadiusKm",
        "budgetMin",
        "budgetMax",
        "roomTypes",
        "sleepSchedule",
        "diet",
        "workMode",
        "cleanliness",
        "socialStyle",
        "locationPermission",
        "notificationPermission",
      ]),
    };

    const updatedUser = await userRepo.updateById(req.user.id, {
      preferences: nextPrefs,
      isProfileCompleted: true,
    });

    return successResponse(
      res,
      "Preferences updated successfully",
      sanitizeUser(updatedUser)
    );
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const user = await userRepo.findById(req.user.id);
    if (!user) throw new AppError("User not found", 404, "USER_NOT_FOUND");

    const isMatched = await comparePassword(req.body.currentPassword || "", user.password);
    if (!isMatched) {
      throw new AppError("Current password incorrect", 400, "INVALID_PASSWORD");
    }

    const hashedPassword = await hashPassword(req.body.newPassword);
    await userRepo.updateById(req.user.id, { password: hashedPassword });
    return successResponse(res, "Password updated successfully");
  } catch (error) {
    next(error);
  }
};

export const updateDeviceToken = async (req, res, next) => {
  try {
    const user = await userRepo.findById(req.user.id);
    if (!user) throw new AppError("User not found", 404, "USER_NOT_FOUND");
    const token = req.body.deviceToken;
    const tokens = Array.from(new Set([...(user.deviceTokens || []), token].filter(Boolean)));
    await userRepo.updateById(req.user.id, { deviceTokens: tokens });
    return successResponse(res, "Device token updated");
  } catch (error) {
    next(error);
  }
};

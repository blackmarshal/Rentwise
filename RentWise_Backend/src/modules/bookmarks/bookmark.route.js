import express from "express";
import { protect } from "../../middlewares/auth.middleware.js";
import { successResponse } from "../../utils/response.js";
import { AppError } from "../../utils/errors.js";
import { userRepo } from "../auth/auth.service.js";
import { propertyRepo } from "../properties/property.service.js";

const bookmarkRouter = express.Router();

bookmarkRouter.get("/", protect, async (req, res, next) => {
  try {
    const user = await userRepo.findById(req.user.id);
    if (!user) throw new AppError("User not found", 404, "USER_NOT_FOUND");
    return successResponse(res, "Saved & compare lists fetched", {
      savedIds: user.savedIds || [],
      compareIds: user.compareIds || [],
    });
  } catch (error) {
    next(error);
  }
});

bookmarkRouter.post("/toggle", protect, async (req, res, next) => {
  try {
    const { propertyId } = req.body;
    if (!propertyId) throw new AppError("propertyId required", 400, "VALIDATION_ERROR");

    const user = await userRepo.findById(req.user.id);
    if (!user) throw new AppError("User not found", 404, "USER_NOT_FOUND");

    const current = user.savedIds || [];
    const exists = current.includes(propertyId);
    const savedIds = exists ? current.filter((id) => id !== propertyId) : [...current, propertyId];
    await userRepo.updateById(user.id, { savedIds });

    const prop = await propertyRepo.findById(propertyId);
    if (prop) {
      await propertyRepo.updateById(prop.id, {
        bookmarksCount: Math.max(0, Number(prop.bookmarksCount || 0) + (exists ? -1 : 1)),
      });
    }

    return successResponse(res, exists ? "Removed from saved" : "Added to saved", {
      savedIds,
      isSaved: !exists,
    });
  } catch (error) {
    next(error);
  }
});

bookmarkRouter.post("/compare/toggle", protect, async (req, res, next) => {
  try {
    const { propertyId } = req.body;
    if (!propertyId) throw new AppError("propertyId required", 400, "VALIDATION_ERROR");

    const user = await userRepo.findById(req.user.id);
    if (!user) throw new AppError("User not found", 404, "USER_NOT_FOUND");

    const current = user.compareIds || [];
    const exists = current.includes(propertyId);
    let compareIds;
    if (exists) {
      compareIds = current.filter((id) => id !== propertyId);
    } else if (current.length >= 3) {
      compareIds = [...current.slice(1), propertyId];
    } else {
      compareIds = [...current, propertyId];
    }

    await userRepo.updateById(user.id, { compareIds });
    if (!exists) {
      const prop = await propertyRepo.findById(propertyId);
      if (prop) {
        await propertyRepo.updateById(prop.id, {
          comparesCount: Number(prop.comparesCount || 0) + 1,
        });
      }
    }

    return successResponse(res, "Compare list updated", { compareIds });
  } catch (error) {
    next(error);
  }
});

bookmarkRouter.delete("/compare", protect, async (req, res, next) => {
  try {
    await userRepo.updateById(req.user.id, { compareIds: [] });
    return successResponse(res, "Compare list cleared", { compareIds: [] });
  } catch (error) {
    next(error);
  }
});

export default bookmarkRouter;

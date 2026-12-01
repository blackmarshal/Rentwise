import express from "express";
import { protect } from "../../middlewares/auth.middleware.js";
import { AppError } from "../../utils/errors.js";
import { successResponse } from "../../utils/response.js";
import { notificationRepo } from "./notification.service.js";

const notificationRouter = express.Router();

notificationRouter.get("/", protect, async (req, res, next) => {
  try {
    const uid = String(req.user.id);
    const items = await notificationRepo.find(
      { $or: [{ userId: "global" }, { userId: uid }, { userId: { $exists: false } }] },
      { sort: { createdAt: -1 }, limit: 100 }
    );
    return successResponse(res, "Notifications fetched", { notifications: items });
  } catch (error) {
    next(error);
  }
});

notificationRouter.post("/:id/read", protect, async (req, res, next) => {
  try {
    const existing = await notificationRepo.findById(req.params.id);
    if (!existing) {
      throw new AppError("Notification not found", 404, "NOT_FOUND");
    }
    if (
      existing.userId &&
      existing.userId !== "global" &&
      String(existing.userId) !== String(req.user.id)
    ) {
      throw new AppError("Access denied", 403, "FORBIDDEN");
    }
    const updated = await notificationRepo.updateById(existing.id, { unread: false });
    return successResponse(res, "Notification marked as read", updated);
  } catch (error) {
    next(error);
  }
});

notificationRouter.post("/read-all", protect, async (req, res, next) => {
  try {
    const uid = String(req.user.id);
    await notificationRepo.updateMany(
      {
        unread: true,
        $or: [{ userId: "global" }, { userId: uid }, { userId: { $exists: false } }],
      },
      { unread: false }
    );
    return successResponse(res, "All notifications marked as read");
  } catch (error) {
    next(error);
  }
});

export default notificationRouter;

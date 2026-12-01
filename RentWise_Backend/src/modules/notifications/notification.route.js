import express from "express";
import { protect } from "../../middlewares/auth.middleware.js";
import { successResponse } from "../../utils/response.js";
import { notificationRepo } from "./notification.service.js";

const notificationRouter = express.Router();

notificationRouter.get("/", protect, async (req, res, next) => {
  try {
    const all = await notificationRepo.find({}, { sort: { createdAt: -1 } });
    const items = all.filter(
      (n) => !n.userId || n.userId === "global" || String(n.userId) === String(req.user.id)
    );
    return successResponse(res, "Notifications fetched", { notifications: items });
  } catch (error) {
    next(error);
  }
});

notificationRouter.post("/:id/read", protect, async (req, res, next) => {
  try {
    const updated = await notificationRepo.updateById(req.params.id, { unread: false });
    return successResponse(res, "Notification marked as read", updated);
  } catch (error) {
    next(error);
  }
});

notificationRouter.post("/read-all", protect, async (req, res, next) => {
  try {
    const all = await notificationRepo.find({});
    for (const item of all) {
      if (!item.userId || item.userId === "global" || String(item.userId) === String(req.user.id)) {
        if (item.unread) {
          await notificationRepo.updateById(item.id, { unread: false });
        }
      }
    }
    return successResponse(res, "All notifications marked as read");
  } catch (error) {
    next(error);
  }
});

export default notificationRouter;

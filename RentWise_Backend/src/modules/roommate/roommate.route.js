import express from "express";
import Roommate from "./roommate.model.js";
import { createRepository } from "../../database/repository.js";
import { protect } from "../../middlewares/auth.middleware.js";
import { successResponse } from "../../utils/response.js";
import { AppError } from "../../utils/errors.js";
import { userRepo } from "../auth/auth.service.js";
import { notificationRepo } from "../notifications/notification.service.js";

export const roommateRepo = createRepository(Roommate, "roommates");

const scoreCompatibility = (rm, prefs = {}) => {
  let score = 60;
  if (prefs.sleepSchedule && rm.sleepSchedule === prefs.sleepSchedule) score += 10;
  if (prefs.diet && rm.diet === prefs.diet) score += 10;
  if (prefs.workMode && rm.workMode === prefs.workMode) score += 8;
  if (prefs.cleanliness && rm.cleanliness === prefs.cleanliness) score += 8;
  if (
    prefs.targetArea &&
    rm.targetArea.toLowerCase().includes(prefs.targetArea.split(",")[0].toLowerCase())
  ) {
    score += 4;
  }
  return Math.min(98, Math.max(rm.compatibility || 70, score));
};

const roommateRouter = express.Router();

roommateRouter.get("/", protect, async (req, res, next) => {
  try {
    const user = await userRepo.findById(req.user.id);
    const all = await roommateRepo.find({}, { sort: { compatibility: -1 } });
    const minMatch = Number(req.query.minMatch) || 0;

    const roommates = all
      .map((rm) => {
        const connected = Array.isArray(rm.connectedUserIds)
          ? rm.connectedUserIds.includes(String(req.user.id))
          : Boolean(rm.connected);
        return {
          ...rm,
          compatibility: scoreCompatibility(rm, user?.preferences),
          connected,
        };
      })
      .filter((rm) => rm.compatibility >= minMatch)
      .sort((a, b) => b.compatibility - a.compatibility);

    return successResponse(res, "Roommate matches fetched", { roommates });
  } catch (error) {
    next(error);
  }
});

roommateRouter.post("/:id/connect", protect, async (req, res, next) => {
  try {
    const rm = await roommateRepo.findById(req.params.id);
    if (!rm) throw new AppError("Roommate profile not found", 404, "ROOMMATE_NOT_FOUND");

    const uid = String(req.user.id);
    const current = Array.isArray(rm.connectedUserIds) ? rm.connectedUserIds : [];
    const exists = current.includes(uid);
    const connectedUserIds = exists ? current.filter((id) => id !== uid) : [...current, uid];

    const updated = await roommateRepo.updateById(rm.id, { connectedUserIds });

    if (!exists) {
      await notificationRepo.create({
        id: `notif-${Date.now()}`,
        userId: uid,
        category: "Matches",
        title: `Connected with ${rm.name}`,
        body: `You and ${rm.name} can now message directly about flatshares in ${rm.targetArea}.`,
        timeAgo: "Just now",
        unread: true,
        targetScreen: "RoommateMatching",
      });
    }

    return successResponse(res, exists ? "Connection removed" : "Connected with roommate", {
      ...updated,
      connected: !exists,
    });
  } catch (error) {
    next(error);
  }
});

export default roommateRouter;

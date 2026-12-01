import express from "express";
import TenantRecord from "./tenant.model.js";
import { ENV } from "../../config/env.js";
import { createRepository } from "../../database/repository.js";
import { protect } from "../../middlewares/auth.middleware.js";
import { successResponse } from "../../utils/response.js";
import { AppError } from "../../utils/errors.js";
import { notificationRepo } from "../notifications/notification.service.js";

export const tenantRepo = createRepository(TenantRecord, "tenants");

const tenantRouter = express.Router();

const canAccessTenant = (tenant, user) => {
  if (user.role === "admin") return true;
  if (String(tenant.ownerId) === String(user.id)) return true;
  if (ENV.ALLOW_DEMO_DATA && tenant.ownerId === "global") return true;
  return false;
};

tenantRouter.get("/", protect, async (req, res, next) => {
  try {
    const all = await tenantRepo.find({}, { sort: { createdAt: -1 } });
    const tenants = all.filter((t) => canAccessTenant(t, req.user));
    return successResponse(res, "Tenants fetched", { tenants });
  } catch (error) {
    next(error);
  }
});

tenantRouter.post("/:id/remind", protect, async (req, res, next) => {
  try {
    const tenant = await tenantRepo.findById(req.params.id);
    if (!tenant) throw new AppError("Tenant record not found", 404, "TENANT_NOT_FOUND");
    if (!canAccessTenant(tenant, req.user)) {
      throw new AppError("Access denied", 403, "FORBIDDEN");
    }

    const updated = await tenantRepo.updateById(tenant.id, { reminderSent: true });

    await notificationRepo.create({
      id: `notif-${Date.now()}`,
      userId: String(req.user.id),
      category: "Bookings",
      title: `Rent reminder sent to ${tenant.name}`,
      body: `Automated WhatsApp & SMS rent reminder queued for ${tenant.propertyTitle} (${tenant.roomLabel}).`,
      timeAgo: "Just now",
      unread: true,
      targetScreen: "ListingDetail",
    });

    return successResponse(res, "Rent reminder sent", updated);
  } catch (error) {
    next(error);
  }
});

tenantRouter.post("/:id/flag", protect, async (req, res, next) => {
  try {
    const tenant = await tenantRepo.findById(req.params.id);
    if (!tenant) throw new AppError("Tenant record not found", 404, "TENANT_NOT_FOUND");
    if (!canAccessTenant(tenant, req.user)) {
      throw new AppError("Access denied", 403, "FORBIDDEN");
    }

    const flag = {
      id: `flag-${Date.now()}`,
      reason: req.body.reason || "Late rent payment or maintenance issue",
      createdAt: new Date().toISOString(),
    };
    const nextScore = Math.max(50, Number(tenant.reputationScore || 90) - 3);
    const updated = await tenantRepo.updateById(tenant.id, {
      reputationScore: nextScore,
      flags: [...(tenant.flags || []), flag],
    });

    return successResponse(res, "Issue flagged for moderation", updated);
  } catch (error) {
    next(error);
  }
});

export default tenantRouter;

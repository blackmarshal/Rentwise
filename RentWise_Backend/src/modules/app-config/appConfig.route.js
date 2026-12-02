import express from "express";
import { protect } from "../../middlewares/auth.middleware.js";
import { requireAdmin } from "../admin/admin.middleware.js";
import {
  checkUpdate,
  getAppConfig,
  listAppConfigs,
  patchAppConfig,
  putAppConfig,
} from "./appConfig.controller.js";

const appConfigRouter = express.Router();

// Public endpoint used by the mobile app on startup / foreground resume
appConfigRouter.get("/check", checkUpdate);

// Admin-protected configuration endpoints backed by the `app_configs` database table
appConfigRouter.get("/", protect, requireAdmin, listAppConfigs);
appConfigRouter.get("/:platform", protect, requireAdmin, getAppConfig);
appConfigRouter.put("/:platform", protect, requireAdmin, putAppConfig);
appConfigRouter.patch("/:platform", protect, requireAdmin, patchAppConfig);

export default appConfigRouter;

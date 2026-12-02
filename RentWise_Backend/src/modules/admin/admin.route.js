import express from "express";
import { protect } from "../../middlewares/auth.middleware.js";
import { requireAdmin } from "./admin.middleware.js";
import {
  getComplaints,
  getDashboard,
  getProperties,
  getReports,
  getUsers,
  resolveReport,
  verifyProperty,
  verifyUser,
} from "./admin.controller.js";
import {
  getAppConfig,
  listAppConfigs,
  patchAppConfig,
  putAppConfig,
} from "../app-config/appConfig.controller.js";

const adminRouter = express.Router();

adminRouter.use(protect, requireAdmin);

adminRouter.get("/dashboard", getDashboard);
adminRouter.get("/users", getUsers);
adminRouter.patch("/users/:id/verify", verifyUser);
adminRouter.get("/properties", getProperties);
adminRouter.patch("/properties/:id/verify", verifyProperty);
adminRouter.get("/complaints", getComplaints);
adminRouter.get("/reports", getReports);
adminRouter.patch("/reports/:id/resolve", resolveReport);
adminRouter.get("/app-config", listAppConfigs);
adminRouter.get("/app-config/:platform", getAppConfig);
adminRouter.put("/app-config/:platform", putAppConfig);
adminRouter.patch("/app-config/:platform", patchAppConfig);

export default adminRouter;

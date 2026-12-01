import express from "express";
import {
  changePassword,
  getProfile,
  updateDeviceToken,
  updatePreferences,
  updateProfile,
} from "./user.controller.js";
import { protect } from "../../middlewares/auth.middleware.js";

const userRouter = express.Router();

userRouter.get("/profile", protect, getProfile);
userRouter.post("/profile", protect, getProfile);
userRouter.put("/profile", protect, updateProfile);
userRouter.post("/update-profile", protect, updateProfile);
userRouter.put("/preferences", protect, updatePreferences);
userRouter.post("/update-preferences", protect, updatePreferences);
userRouter.post("/update-lifestyle", protect, updatePreferences);
userRouter.post("/change-password", protect, changePassword);
userRouter.post("/update-device-token", protect, updateDeviceToken);

export default userRouter;

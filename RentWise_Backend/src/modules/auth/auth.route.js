import express from "express";
import {
  getMe,
  googleLogin,
  login,
  refresh,
  register,
  sendOtp,
  verifyOtp,
} from "./auth.controller.js";
import { protect } from "../../middlewares/auth.middleware.js";

const authRoutes = express.Router();

authRoutes.post("/send-otp", sendOtp);
authRoutes.post("/verify-otp", verifyOtp);
authRoutes.post("/register", register);
authRoutes.post("/login", login);
authRoutes.post("/google", googleLogin);
authRoutes.post("/refresh", refresh);
authRoutes.get("/me", protect, getMe);

export default authRoutes;

import authService from "./auth.service.js";
import { successResponse } from "../../utils/response.js";

export const sendOtp = async (req, res, next) => {
  try {
    const data = await authService.sendOtp(req.body);
    return successResponse(res, "OTP sent successfully", data);
  } catch (error) {
    next(error);
  }
};

export const verifyOtp = async (req, res, next) => {
  try {
    const data = await authService.verifyOtp(req.body);
    return successResponse(res, "OTP verified successfully", data);
  } catch (error) {
    next(error);
  }
};

export const register = async (req, res, next) => {
  try {
    const data = await authService.register(req.body);
    return successResponse(res, "User registered successfully", data, 201);
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const data = await authService.login(req.body);
    return successResponse(res, "Login successful", data);
  } catch (error) {
    next(error);
  }
};

export const googleLogin = async (req, res, next) => {
  try {
    const data = await authService.googleSignIn(req.body);
    return successResponse(res, "Google login successful", data);
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const data = await authService.refreshSession(req.body.refreshToken);
    return successResponse(res, "Token refreshed", data);
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const data = await authService.getCurrentUser(req.user.id);
    return successResponse(res, "Session valid", data);
  } catch (error) {
    next(error);
  }
};

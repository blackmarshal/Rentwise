import rateLimit from "express-rate-limit";
import { ENV } from "../config/env.js";

const buildHandler = (message, code) => (req, res) => {
  res.status(429).json({
    success: false,
    code,
    message,
  });
};

const skipHealthAndTests = (req) =>
  ENV.NODE_ENV === "test" || req.path === "/health" || req.path === "/health/ready";

export const apiRateLimiter = rateLimit({
  windowMs: ENV.RATE_LIMIT_WINDOW_MS,
  limit: ENV.RATE_LIMIT_MAX,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skip: skipHealthAndTests,
  handler: buildHandler(
    "Too many requests from this IP. Please try again shortly.",
    "RATE_LIMIT_EXCEEDED"
  ),
});

export const authRateLimiter = rateLimit({
  windowMs: ENV.RATE_LIMIT_WINDOW_MS,
  limit: ENV.AUTH_RATE_LIMIT_MAX,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skip: (req) => ENV.NODE_ENV === "test" || req.path === "/me",
  handler: buildHandler(
    "Too many authentication attempts. Please wait a few minutes and try again.",
    "AUTH_RATE_LIMIT_EXCEEDED"
  ),
});

export const uploadRateLimiter = rateLimit({
  windowMs: ENV.RATE_LIMIT_WINDOW_MS,
  limit: ENV.UPLOAD_RATE_LIMIT_MAX,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skip: () => ENV.NODE_ENV === "test",
  handler: buildHandler(
    "Too many file uploads from this IP. Please try again shortly.",
    "UPLOAD_RATE_LIMIT_EXCEEDED"
  ),
});

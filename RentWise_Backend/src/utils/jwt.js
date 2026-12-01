import jwt from "jsonwebtoken";
import { ENV } from "../config/env.js";

export const generateToken = (payload) =>
  jwt.sign(payload, ENV.JWT_SECRET, { expiresIn: "7d" });

export const generateRefreshToken = (payload) =>
  jwt.sign(payload, ENV.JWT_REFRESH_SECRET, { expiresIn: "30d" });

export const verifyToken = (token) => jwt.verify(token, ENV.JWT_SECRET);

export const verifyRefreshToken = (token) =>
  jwt.verify(token, ENV.JWT_REFRESH_SECRET);

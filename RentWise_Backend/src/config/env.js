import dotenv from "dotenv";

dotenv.config();

const parseBoolean = (value, defaultValue = false) => {
  if (value === undefined || value === null || value === "") return defaultValue;
  return String(value).trim().toLowerCase() === "true";
};

const parseNumber = (value, defaultValue) => {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? num : defaultValue;
};

const parseTrustProxy = (value, isProduction) => {
  if (value === undefined || value === null || value === "") {
    return isProduction ? 1 : false;
  }
  const normalized = String(value).trim().toLowerCase();
  // Avoid boolean `true` because express-rate-limit v8 rejects permissive trust proxy
  if (normalized === "true") return 1;
  if (normalized === "false") return false;
  const numeric = Number(normalized);
  return Number.isFinite(numeric) ? numeric : value;
};

const parseOrigins = (value) =>
  String(value || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

const NODE_ENV = process.env.NODE_ENV || "development";
const isProduction = NODE_ENV === "production";

const requiredEnvVariables = ["JWT_SECRET"];
requiredEnvVariables.forEach((key) => {
  if (!process.env[key]) {
    throw new Error(`Missing environment variable: ${key}`);
  }
});

const ALLOW_LOCAL_DB_FALLBACK = parseBoolean(
  process.env.ALLOW_LOCAL_DB_FALLBACK,
  !isProduction
);

if (isProduction) {
  if (
    process.env.JWT_SECRET === "rentwise_secret_key" ||
    process.env.JWT_SECRET.length < 32
  ) {
    throw new Error(
      "Production JWT_SECRET must be a strong secret of at least 32 characters (not the default dev secret)."
    );
  }

  if (!process.env.MONGO_URI && !ALLOW_LOCAL_DB_FALLBACK) {
    throw new Error(
      "Missing environment variable: MONGO_URI (required in production unless ALLOW_LOCAL_DB_FALLBACK=true)."
    );
  }
}

export const ENV = {
  PORT: parseNumber(process.env.PORT, 5000),
  NODE_ENV,
  IS_PRODUCTION: isProduction,
  MONGO_URI: process.env.MONGO_URI || "",
  ALLOW_LOCAL_DB_FALLBACK,
  SEED_ON_START: parseBoolean(process.env.SEED_ON_START, !isProduction),
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_REFRESH_SECRET:
    process.env.JWT_REFRESH_SECRET || `${process.env.JWT_SECRET}_refresh`,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || "30d",
  BASE_URL: (
    process.env.BASE_URL ||
    process.env.RENDER_EXTERNAL_URL ||
    "http://localhost:5000"
  ).replace(/\/+$/, ""),
  CORS_ORIGINS: parseOrigins(process.env.CORS_ORIGINS),
  TRUST_PROXY: parseTrustProxy(process.env.TRUST_PROXY, isProduction),
  RATE_LIMIT_WINDOW_MS: parseNumber(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  RATE_LIMIT_MAX: parseNumber(process.env.RATE_LIMIT_MAX, 300),
  AUTH_RATE_LIMIT_MAX: parseNumber(process.env.AUTH_RATE_LIMIT_MAX, 25),
  UPLOAD_RATE_LIMIT_MAX: parseNumber(process.env.UPLOAD_RATE_LIMIT_MAX, 40),
  MAINTENANCE_MODE: parseBoolean(process.env.MAINTENANCE_MODE, false),
  LOG_LEVEL: process.env.LOG_LEVEL || (isProduction ? "info" : "debug"),
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || "",
  ALLOW_UNVERIFIED_GOOGLE_AUTH: parseBoolean(
    process.env.ALLOW_UNVERIFIED_GOOGLE_AUTH,
    !isProduction
  ),
  ALLOW_DEMO_OTP: parseBoolean(process.env.ALLOW_DEMO_OTP, !isProduction),
  ALLOW_DEMO_DATA: parseBoolean(process.env.ALLOW_DEMO_DATA, !isProduction),
  SMS_WEBHOOK_URL: process.env.SMS_WEBHOOK_URL || "",
  TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID || "",
  TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN || "",
  TWILIO_FROM_NUMBER: process.env.TWILIO_FROM_NUMBER || "",
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || "",
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || "",
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || "",
};

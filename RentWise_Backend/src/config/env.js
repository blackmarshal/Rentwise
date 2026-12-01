import dotenv from "dotenv";

dotenv.config();

const requiredEnvVariables = ["JWT_SECRET"];

requiredEnvVariables.forEach((key) => {
  if (!process.env[key]) {
    throw new Error(`Missing environment variable: ${key}`);
  }
});

export const ENV = {
  PORT: Number(process.env.PORT) || 5000,
  NODE_ENV: process.env.NODE_ENV || "development",
  MONGO_URI: process.env.MONGO_URI || "",
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || `${process.env.JWT_SECRET}_refresh`,
  BASE_URL: process.env.BASE_URL || "http://localhost:5000",
  MAINTENANCE_MODE: process.env.MAINTENANCE_MODE === "true",
};

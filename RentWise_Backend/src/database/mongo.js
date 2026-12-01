import mongoose from "mongoose";
import { ENV } from "../config/env.js";
import { logger } from "../utils/logger.js";

let mongoConnected = false;
let listenersRegistered = false;

export const isMongoConnected = () =>
  mongoConnected && mongoose.connection.readyState === 1;

export const getDbMode = () => (isMongoConnected() ? "mongodb" : "local-json");

const registerConnectionListeners = () => {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on("connected", () => {
    mongoConnected = true;
    logger.info("[DB] MongoDB connected");
  });

  mongoose.connection.on("disconnected", () => {
    mongoConnected = false;
    logger.warn("[DB] MongoDB disconnected");
  });

  mongoose.connection.on("error", (err) => {
    logger.error("[DB] MongoDB connection error", { error: err.message });
  });
};

const connectDB = async () => {
  registerConnectionListeners();

  if (!ENV.MONGO_URI) {
    if (!ENV.ALLOW_LOCAL_DB_FALLBACK) {
      throw new Error(
        "[DB] MONGO_URI is required when ALLOW_LOCAL_DB_FALLBACK is disabled."
      );
    }
    logger.warn("[DB] MONGO_URI not set — using local persistent JSON store");
    mongoConnected = false;
    return false;
  }

  try {
    let timeoutId;
    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(
        () => reject(new Error("MongoDB connection timed out")),
        12000
      );
    });
    await Promise.race([
      mongoose.connect(ENV.MONGO_URI, {
        serverSelectionTimeoutMS: 12000,
        maxPoolSize: 20,
        minPoolSize: 2,
        socketTimeoutMS: 45000,
      }),
      timeoutPromise,
    ]);
    clearTimeout(timeoutId);
    mongoConnected = true;
    logger.info("[DB] MongoDB connection established");
    return true;
  } catch (error) {
    mongoConnected = false;
    await mongoose.disconnect().catch(() => {});

    if (!ENV.ALLOW_LOCAL_DB_FALLBACK) {
      throw new Error(
        `[DB] Failed to connect to MongoDB in strict mode: ${error.message}`
      );
    }

    logger.warn(
      `[DB] MongoDB unavailable (${error.message}). Falling back to local persistent JSON store.`
    );
    return false;
  }
};

export const pingDb = async () => {
  if (!isMongoConnected()) {
    return ENV.ALLOW_LOCAL_DB_FALLBACK;
  }
  try {
    await mongoose.connection.db.admin().ping();
    return true;
  } catch {
    return false;
  }
};

export const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  mongoConnected = false;
};

export default connectDB;

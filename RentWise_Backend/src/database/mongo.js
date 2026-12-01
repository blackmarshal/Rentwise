import mongoose from "mongoose";
import { ENV } from "../config/env.js";

let mongoConnected = false;

export const isMongoConnected = () => mongoConnected;

export const getDbMode = () => (mongoConnected ? "mongodb" : "local-json");

const connectDB = async () => {
  if (!ENV.MONGO_URI) {
    console.warn("[DB] MONGO_URI not set — using local persistent JSON store");
    mongoConnected = false;
    return false;
  }

  try {
    let timeoutId;
    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(() => reject(new Error("MongoDB connection timed out")), 12000);
    });
    await Promise.race([
      mongoose.connect(ENV.MONGO_URI, { serverSelectionTimeoutMS: 12000 }),
      timeoutPromise,
    ]);
    clearTimeout(timeoutId);
    mongoConnected = true;
    console.log("[DB] MongoDB Connected");
    return true;
  } catch (error) {
    mongoConnected = false;
    mongoose.disconnect().catch(() => {});
    console.warn(
      `[DB] MongoDB unavailable (${error.message}). Falling back to local persistent JSON store.`
    );
    return false;
  }
};

export default connectDB;

import mongoose from "mongoose";

const appConfigSchema = new mongoose.Schema(
  {
    id: { type: String, index: true },
    platform: {
      type: String,
      enum: ["android", "ios", "all"],
      required: true,
      unique: true,
      index: true,
    },
    isActive: { type: Boolean, default: true },
    latestVersion: { type: String, required: true, trim: true, default: "1.0.0" },
    latestBuildNumber: { type: Number, default: 1, min: 1 },
    minSupportedVersion: { type: String, required: true, trim: true, default: "1.0.0" },
    minSupportedBuildNumber: { type: Number, default: 1, min: 1 },
    forceUpdate: { type: Boolean, default: false },
    title: { type: String, trim: true, default: "New Update Available" },
    message: {
      type: String,
      trim: true,
      default:
        "A newer version of RentWise is available with performance improvements and bug fixes.",
    },
    releaseNotes: { type: [String], default: [] },
    updateUrl: { type: String, trim: true, default: "" },
    updateButtonLabel: { type: String, trim: true, default: "Update Now" },
    laterButtonLabel: { type: String, trim: true, default: "Later" },
    remindIntervalHours: { type: Number, default: 24, min: 0 },
    updatedBy: { type: String, default: "system" },
  },
  {
    collection: "app_configs",
    timestamps: true,
  }
);

const AppConfig = mongoose.model("AppConfig", appConfigSchema);
export default AppConfig;

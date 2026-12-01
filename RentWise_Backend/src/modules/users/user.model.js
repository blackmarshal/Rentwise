import mongoose from "mongoose";
import { USER_ROLES } from "../../constants/roles.js";

const userSchema = new mongoose.Schema(
  {
    id: { type: String, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    phone: { type: String, unique: true, sparse: true, trim: true },
    password: { type: String, default: "" },
    role: { type: String, enum: Object.values(USER_ROLES), default: USER_ROLES.TENANT },
    profilePhoto: { type: String, default: "" },
    bio: { type: String, default: "" },
    age: { type: String, default: "24" },
    gender: { type: String, default: "Other" },
    city: { type: String, default: "Pune" },
    profession: { type: String, default: "Software Engineer" },
    verified: { type: Boolean, default: true },
    reputationScore: { type: Number, default: 92 },
    roommateVisible: { type: Boolean, default: true },
    roommateVerifiedOnly: { type: Boolean, default: true },
    landlordMode: { type: Boolean, default: false },
    language: { type: String, enum: ["English", "Hindi"], default: "English" },
    notificationsEnabled: {
      priceDrops: { type: Boolean, default: true },
      newListings: { type: Boolean, default: true },
      bookings: { type: Boolean, default: true },
      messages: { type: Boolean, default: true },
      roommates: { type: Boolean, default: true },
    },
    preferences: {
      targetArea: { type: String, default: "Baner, Pune" },
      commuteRadiusKm: { type: Number, default: 2 },
      budgetMin: { type: Number, default: 8000 },
      budgetMax: { type: Number, default: 12000 },
      roomTypes: { type: [String], default: ["Single", "PG"] },
      sleepSchedule: { type: String, default: "Night Owl" },
      diet: { type: String, default: "Veg" },
      workMode: { type: String, default: "Hybrid" },
      cleanliness: { type: String, default: "Very Neat" },
      socialStyle: { type: String, default: "Balanced" },
      locationPermission: { type: Boolean, default: true },
      notificationPermission: { type: Boolean, default: true },
    },
    savedIds: { type: [String], default: [] },
    compareIds: { type: [String], default: [] },
    recentSearches: {
      type: [String],
      default: ["Baner, Pune", "Within 1km of Infosys BTP", "Balewadi High Street"],
    },
    isEmailVerified: { type: Boolean, default: false },
    isPhoneVerified: { type: Boolean, default: false },
    isProfileCompleted: { type: Boolean, default: false },
    deviceTokens: [{ type: String }],
  },
  { timestamps: true }
);

const User = mongoose.model("UserMaster", userSchema);
export default User;

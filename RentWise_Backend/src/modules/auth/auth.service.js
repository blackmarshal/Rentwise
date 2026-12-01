import User from "../users/user.model.js";
import OtpModel from "./otp.model.js";
import { createRepository } from "../../database/repository.js";
import { hashPassword, comparePassword } from "../../utils/bcrypt.js";
import {
  generateRefreshToken,
  generateToken,
  verifyRefreshToken,
} from "../../utils/jwt.js";
import { AppError } from "../../utils/errors.js";
import { ENV } from "../../config/env.js";

export const userRepo = createRepository(User, "users");
export const otpRepo = createRepository(OtpModel, "otps");

export const normalizePhone = (rawPhone = "") => {
  const digits = String(rawPhone).replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
};

export const sanitizeUser = (user) => {
  if (!user) return null;
  const { password, ...rest } = user;
  return {
    ...rest,
    id: String(rest.id || rest._id),
    roleLabel: rest.role === "owner" || rest.landlordMode ? "Owner" : "Tenant",
  };
};

const issueTokens = (user) => {
  const payload = { id: String(user.id || user._id), role: user.role };
  return {
    token: generateToken(payload),
    refreshToken: generateRefreshToken(payload),
  };
};

const defaultPreferences = () => ({
  targetArea: "Baner, Pune",
  commuteRadiusKm: 2,
  budgetMin: 8000,
  budgetMax: 12000,
  roomTypes: ["Single", "PG"],
  sleepSchedule: "Night Owl",
  diet: "Veg",
  workMode: "Hybrid",
  cleanliness: "Very Neat",
  socialStyle: "Balanced",
  locationPermission: true,
  notificationPermission: true,
});

const defaultNotificationsEnabled = () => ({
  priceDrops: true,
  newListings: true,
  bookings: true,
  messages: true,
  roommates: true,
});

const sendOtp = async ({ phone, purpose = "login" }) => {
  const cleanPhone = normalizePhone(phone);
  if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
    throw new AppError("Please enter a valid 10-digit Indian mobile number", 400, "INVALID_PHONE");
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

  await otpRepo.create({
    phone: cleanPhone,
    code,
    purpose,
    expiresAt,
    verified: false,
  });

  if (ENV.NODE_ENV !== "production") {
    console.log(`[OTP] Phone: +91 ${cleanPhone} -> Code: ${code} (or dev bypass 374912)`);
  }

  return {
    phone: cleanPhone,
    expiresInSeconds: 300,
    ...(ENV.NODE_ENV !== "production" ? { devOtp: code } : {}),
  };
};

const verifyOtp = async (body) => {
  const cleanPhone = normalizePhone(body.phone);
  const code = String(body.otp || "").trim();

  if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
    throw new AppError("Invalid phone number", 400, "INVALID_PHONE");
  }
  if (!/^\d{6}$/.test(code)) {
    throw new AppError("Please enter a valid 6-digit OTP", 400, "INVALID_OTP");
  }

  const latestOtps = await otpRepo.find(
    { phone: cleanPhone, verified: false },
    { sort: { createdAt: -1 }, limit: 1 }
  );
  const latest = latestOtps[0];
  const isDevBypass = ENV.NODE_ENV !== "production" && code === "374912";

  if (!isDevBypass) {
    if (!latest) {
      throw new AppError("OTP expired or not requested. Please resend OTP.", 400, "OTP_NOT_FOUND");
    }
    if (new Date(latest.expiresAt).getTime() < Date.now()) {
      throw new AppError("OTP has expired. Please request a new one.", 400, "OTP_EXPIRED");
    }
    if (latest.code !== code) {
      throw new AppError("Incorrect OTP. Please try again.", 400, "OTP_MISMATCH");
    }
    await otpRepo.updateById(latest.id, { verified: true });
  } else if (latest) {
    await otpRepo.updateById(latest.id, { verified: true });
  }

  let user = await userRepo.findOne({ phone: cleanPhone });
  let isNewUser = false;

  if (!user) {
    isNewUser = true;
    const roleLower = String(body.role || "tenant").toLowerCase() === "owner" ? "owner" : "tenant";
    const desiredEmail = body.email
      ? String(body.email).trim().toLowerCase()
      : `user_${cleanPhone}@rentwise.in`;
    const emailConflict = await userRepo.findOne({ email: desiredEmail });
    const safeEmail = emailConflict ? `user_${cleanPhone}_${Date.now()}@rentwise.in` : desiredEmail;
    user = await userRepo.create({
      name: (body.name || "RentWise Member").trim(),
      phone: cleanPhone,
      email: safeEmail,
      password: await hashPassword(`rw_${cleanPhone}_${Date.now()}`),
      role: roleLower,
      landlordMode: roleLower === "owner",
      age: String(body.age || "24"),
      gender: body.gender || "Other",
      city: body.city || "Pune",
      profession: body.profession || "Software Engineer",
      bio: body.bio || "",
      profilePhoto: body.profilePhoto || "",
      verified: true,
      isPhoneVerified: true,
      reputationScore: 92,
      roommateVisible: true,
      roommateVerifiedOnly: true,
      language: "English",
      notificationsEnabled: defaultNotificationsEnabled(),
      preferences: defaultPreferences(),
      savedIds: ["prop-1", "prop-2"],
      compareIds: ["prop-1", "prop-2"],
      recentSearches: ["Baner, Pune", "Within 1km of Infosys BTP", "Balewadi High Street"],
    });
  } else {
    const patch = { isPhoneVerified: true, verified: true };
    if (body.name) patch.name = String(body.name).trim();
    if (body.email) patch.email = String(body.email).trim().toLowerCase();
    if (body.age) patch.age = String(body.age);
    if (body.gender) patch.gender = body.gender;
    if (body.profession) patch.profession = body.profession;
    if (body.profilePhoto) patch.profilePhoto = body.profilePhoto;
    if (body.role) {
      const roleLower = String(body.role).toLowerCase() === "owner" ? "owner" : "tenant";
      patch.role = roleLower;
      patch.landlordMode = roleLower === "owner";
    }
    user = await userRepo.updateById(user.id, patch);
  }

  return {
    user: sanitizeUser(user),
    ...issueTokens(user),
    isNewUser,
  };
};

const register = async (body) => {
  const cleanPhone = body.phone ? normalizePhone(body.phone) : "";
  const cleanEmail = body.email ? String(body.email).trim().toLowerCase() : "";

  if (!body.name || !String(body.name).trim()) {
    throw new AppError("Full name is required", 400, "VALIDATION_ERROR");
  }
  if (!cleanPhone && !cleanEmail) {
    throw new AppError("Phone or email is required", 400, "VALIDATION_ERROR");
  }

  const orClauses = [];
  if (cleanEmail) orClauses.push({ email: cleanEmail });
  if (cleanPhone) orClauses.push({ phone: cleanPhone });

  const existingUser = await userRepo.findOne({ $or: orClauses });
  const roleLower = String(body.role || "tenant").toLowerCase() === "owner" ? "owner" : "tenant";
  const hashedPassword = await hashPassword(body.password || `rw_${Date.now()}`);

  let user;
  if (existingUser) {
    if (body.password && existingUser.isPhoneVerified) {
      throw new AppError("An account with this phone or email already exists", 409, "USER_EXISTS");
    }
    user = await userRepo.updateById(existingUser.id, {
      name: String(body.name).trim(),
      email: cleanEmail || existingUser.email,
      phone: cleanPhone || existingUser.phone,
      age: String(body.age || existingUser.age || "24"),
      gender: body.gender || existingUser.gender || "Other",
      role: roleLower,
      landlordMode: roleLower === "owner",
      profession: body.profession || existingUser.profession || "Software Engineer",
      profilePhoto: body.profilePhoto || existingUser.profilePhoto || "",
      city: body.city || existingUser.city || "Pune",
    });
  } else {
    user = await userRepo.create({
      name: String(body.name).trim(),
      email: cleanEmail || `user_${cleanPhone}@rentwise.in`,
      phone: cleanPhone || undefined,
      password: hashedPassword,
      role: roleLower,
      landlordMode: roleLower === "owner",
      age: String(body.age || "24"),
      gender: body.gender || "Other",
      city: body.city || "Pune",
      profession: body.profession || "Software Engineer",
      bio: body.bio || "",
      profilePhoto: body.profilePhoto || "",
      verified: true,
      isPhoneVerified: Boolean(!body.sendOtp),
      reputationScore: 92,
      roommateVisible: true,
      roommateVerifiedOnly: true,
      language: "English",
      notificationsEnabled: defaultNotificationsEnabled(),
      preferences: defaultPreferences(),
      savedIds: ["prop-1", "prop-2"],
      compareIds: ["prop-1", "prop-2"],
      recentSearches: ["Baner, Pune", "Within 1km of Infosys BTP", "Balewadi High Street"],
    });
  }

  let otpInfo = null;
  if (cleanPhone && body.sendOtp !== false) {
    otpInfo = await sendOtp({ phone: cleanPhone, purpose: "register" });
  }

  return {
    user: sanitizeUser(user),
    ...issueTokens(user),
    otp: otpInfo,
  };
};

const login = async (body) => {
  const cleanPhone = body.phone ? normalizePhone(body.phone) : "";
  const cleanEmail = body.email ? String(body.email).trim().toLowerCase() : "";

  const orClauses = [];
  if (cleanEmail) orClauses.push({ email: cleanEmail });
  if (cleanPhone) orClauses.push({ phone: cleanPhone });

  const user = await userRepo.findOne({ $or: orClauses });
  if (!user) {
    throw new AppError("Invalid credentials", 401, "INVALID_CREDENTIALS");
  }

  const isPasswordMatched = await comparePassword(body.password || "", user.password);
  if (!isPasswordMatched) {
    throw new AppError("Invalid credentials", 401, "INVALID_CREDENTIALS");
  }

  return {
    user: sanitizeUser(user),
    ...issueTokens(user),
  };
};

const googleSignIn = async (body = {}) => {
  const email = (body.email || "aarav.kulkarni@rentwise.in").trim().toLowerCase();
  const cleanPhone = body.phone ? normalizePhone(body.phone) : "";
  const orClauses = [{ email }];
  if (cleanPhone) {
    orClauses.push({ phone: cleanPhone });
  }
  let user = await userRepo.findOne({ $or: orClauses });

  if (!user) {
    user = await userRepo.create({
      name: body.name || "Aarav Kulkarni",
      email,
      ...(cleanPhone ? { phone: cleanPhone } : {}),
      password: await hashPassword(`google_${Date.now()}`),
      role: "tenant",
      landlordMode: false,
      age: "25",
      gender: "Male",
      city: "Pune",
      profession: "Software Engineer",
      bio: "Clean, quiet WFH developer looking for a well-lit single room near Baner.",
      profilePhoto: body.profilePhoto || "",
      verified: true,
      isEmailVerified: true,
      isPhoneVerified: true,
      reputationScore: 92,
      roommateVisible: true,
      roommateVerifiedOnly: true,
      language: "English",
      notificationsEnabled: defaultNotificationsEnabled(),
      preferences: defaultPreferences(),
      savedIds: ["prop-1", "prop-2"],
      compareIds: ["prop-1", "prop-2"],
      recentSearches: ["Baner, Pune", "Within 1km of Infosys BTP", "Balewadi High Street"],
    });
  }

  return {
    user: sanitizeUser(user),
    ...issueTokens(user),
  };
};

const refreshSession = async (refreshToken) => {
  if (!refreshToken) {
    throw new AppError("Refresh token required", 401, "REFRESH_REQUIRED");
  }
  const decoded = verifyRefreshToken(refreshToken);
  const user = await userRepo.findById(decoded.id);
  if (!user) {
    throw new AppError("Account not found", 401, "UNAUTHORIZED");
  }
  return {
    user: sanitizeUser(user),
    ...issueTokens(user),
  };
};

const getCurrentUser = async (userId) => {
  const user = await userRepo.findById(userId);
  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }
  return sanitizeUser(user);
};

export default {
  sendOtp,
  verifyOtp,
  register,
  login,
  googleSignIn,
  refreshSession,
  getCurrentUser,
};

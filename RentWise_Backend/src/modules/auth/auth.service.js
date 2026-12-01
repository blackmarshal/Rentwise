import crypto from "crypto";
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
import { logger } from "../../utils/logger.js";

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

const isSmsConfigured = () =>
  Boolean(
    ENV.SMS_WEBHOOK_URL ||
      (ENV.TWILIO_ACCOUNT_SID && ENV.TWILIO_AUTH_TOKEN && ENV.TWILIO_FROM_NUMBER)
  );

const dispatchOtpSms = async (cleanPhone, code, purpose) => {
  if (ENV.SMS_WEBHOOK_URL) {
    const res = await fetch(ENV.SMS_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phone: `+91${cleanPhone}`,
        code,
        purpose,
        message: `Your RentWise verification code is ${code}. Valid for 5 minutes.`,
      }),
    });
    if (!res.ok) {
      throw new AppError("Failed to deliver OTP SMS", 502, "SMS_DELIVERY_FAILED");
    }
    return true;
  }

  if (ENV.TWILIO_ACCOUNT_SID && ENV.TWILIO_AUTH_TOKEN && ENV.TWILIO_FROM_NUMBER) {
    const auth = Buffer.from(
      `${ENV.TWILIO_ACCOUNT_SID}:${ENV.TWILIO_AUTH_TOKEN}`
    ).toString("base64");
    const params = new URLSearchParams({
      To: `+91${cleanPhone}`,
      From: ENV.TWILIO_FROM_NUMBER,
      Body: `Your RentWise verification code is ${code}. Valid for 5 minutes.`,
    });
    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${ENV.TWILIO_ACCOUNT_SID}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
      }
    );
    if (!res.ok) {
      throw new AppError("Failed to deliver OTP SMS", 502, "SMS_DELIVERY_FAILED");
    }
    return true;
  }

  return false;
};

const sendOtp = async ({ phone, purpose = "login" }) => {
  const cleanPhone = normalizePhone(phone);
  if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
    throw new AppError("Please enter a valid 10-digit Indian mobile number", 400, "INVALID_PHONE");
  }

  // Invalidate any previous unused OTPs for this phone number
  await otpRepo.updateMany({ phone: cleanPhone, verified: false }, { verified: true });

  const code = String(crypto.randomInt(100000, 1000000));
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

  await otpRepo.create({
    phone: cleanPhone,
    code,
    purpose,
    expiresAt,
    verified: false,
    attempts: 0,
  });

  const smsSent = await dispatchOtpSms(cleanPhone, code, purpose);
  const exposeDemoOtp = !smsSent && ENV.ALLOW_DEMO_OTP;

  if (!smsSent && !ENV.ALLOW_DEMO_OTP) {
    logger.error("OTP requested but no SMS provider is configured and ALLOW_DEMO_OTP=false", {
      phone: cleanPhone,
    });
    throw new AppError(
      "SMS service is not configured on this server. Enable ALLOW_DEMO_OTP or configure Twilio/SMS webhook.",
      503,
      "SMS_NOT_CONFIGURED"
    );
  }

  if (exposeDemoOtp && !ENV.IS_PRODUCTION) {
    logger.debug(`[OTP] Phone: +91 ${cleanPhone} -> Code: ${code} (or dev bypass 374912)`);
  }

  return {
    phone: cleanPhone,
    expiresInSeconds: 300,
    ...(exposeDemoOtp ? { devOtp: code } : {}),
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
  const isDevBypass = !isSmsConfigured() && ENV.ALLOW_DEMO_OTP && code === "374912";

  if (!isDevBypass) {
    if (!latest) {
      throw new AppError("OTP expired or not requested. Please resend OTP.", 400, "OTP_NOT_FOUND");
    }
    if (new Date(latest.expiresAt).getTime() < Date.now()) {
      await otpRepo.updateById(latest.id, { verified: true });
      throw new AppError("OTP has expired. Please request a new one.", 400, "OTP_EXPIRED");
    }
    const attempts = Number(latest.attempts || 0);
    if (attempts >= 5) {
      await otpRepo.updateById(latest.id, { verified: true });
      throw new AppError("Too many incorrect OTP attempts. Please request a new OTP.", 429, "OTP_LOCKED");
    }
    if (latest.code !== code) {
      await otpRepo.updateById(latest.id, { attempts: attempts + 1 });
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
    if (existingUser.isPhoneVerified || existingUser.isEmailVerified) {
      const conflictMsg =
        cleanPhone && existingUser.phone === cleanPhone
          ? "An account with this phone number already exists. Please sign in instead."
          : "An account with this email already exists. Please use a different email or sign in.";
      throw new AppError(conflictMsg, 409, "USER_EXISTS");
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

const verifyGoogleIdToken = async (idToken) => {
  const res = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
  );
  if (!res.ok) {
    throw new AppError("Invalid Google ID token", 401, "INVALID_GOOGLE_TOKEN");
  }
  const payload = await res.json();
  if (!payload.email || payload.email_verified !== "true") {
    throw new AppError("Google account email is not verified", 401, "UNVERIFIED_GOOGLE_EMAIL");
  }
  if (ENV.GOOGLE_CLIENT_ID && payload.aud !== ENV.GOOGLE_CLIENT_ID) {
    throw new AppError("Google token audience mismatch", 401, "INVALID_GOOGLE_AUDIENCE");
  }
  return payload;
};

const googleSignIn = async (body = {}) => {
  let verifiedProfile = null;
  if (body.idToken) {
    verifiedProfile = await verifyGoogleIdToken(String(body.idToken));
  } else if (!ENV.ALLOW_UNVERIFIED_GOOGLE_AUTH) {
    throw new AppError(
      "Google ID token is required for Google sign-in in production",
      403,
      "GOOGLE_TOKEN_REQUIRED"
    );
  }

  const email = (
    verifiedProfile?.email ||
    body.email ||
    "aarav.kulkarni@rentwise.in"
  )
    .trim()
    .toLowerCase();
  const cleanPhone = body.phone ? normalizePhone(body.phone) : "";
  const orClauses = [{ email }];
  if (cleanPhone && !verifiedProfile) {
    orClauses.push({ phone: cleanPhone });
  }
  let user = await userRepo.findOne({ $or: orClauses });

  if (!user) {
    user = await userRepo.create({
      name: verifiedProfile?.name || body.name || "Aarav Kulkarni",
      email,
      ...(cleanPhone ? { phone: cleanPhone } : {}),
      password: await hashPassword(`google_${crypto.randomBytes(16).toString("hex")}`),
      role: "tenant",
      landlordMode: false,
      age: "25",
      gender: "Male",
      city: "Pune",
      profession: "Software Engineer",
      bio: "Clean, quiet WFH developer looking for a well-lit single room near Baner.",
      profilePhoto: verifiedProfile?.picture || body.profilePhoto || "",
      verified: true,
      isEmailVerified: true,
      isPhoneVerified: Boolean(cleanPhone),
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

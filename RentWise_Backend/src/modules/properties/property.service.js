import Property from "./property.model.js";
import { createRepository } from "../../database/repository.js";
import { AppError } from "../../utils/errors.js";
import { ENV } from "../../config/env.js";
import { userRepo } from "../auth/auth.service.js";

export const propertyRepo = createRepository(Property, "properties");

const computeCostBreakdown = (rawCost = {}, body = {}) => {
  const baseRent = Number(rawCost.baseRent ?? body.rent ?? body.baseRent ?? 9000);
  const electricityEstimate = Number(rawCost.electricityEstimate ?? body.electricityCharge ?? 500);
  const maintenance = Number(rawCost.maintenance ?? body.maintenance ?? 0);
  const wifi = Number(rawCost.wifi ?? (body.amenities?.includes("WiFi") ? 0 : 400));
  const waterAndGenerator = Number(rawCost.waterAndGenerator ?? 0);
  const deposit = Number(rawCost.deposit ?? body.deposit ?? 0);
  const tenancyMonths = Number(rawCost.tenancyMonths ?? 11) || 11;
  const depositBurdenPerMonth = Math.round(deposit / tenancyMonths);
  const totalMonthlyOutgoing =
    baseRent + electricityEstimate + maintenance + wifi + waterAndGenerator + depositBurdenPerMonth;

  return {
    baseRent,
    electricityEstimate,
    maintenance,
    wifi,
    waterAndGenerator,
    deposit,
    tenancyMonths,
    depositBurdenPerMonth,
    totalMonthlyOutgoing,
  };
};

const computeRentScore = (cost, amenities = [], verified = true, videoWalkthrough = false) => {
  const priceScore = Math.max(45, Math.min(96, Math.round(105 - cost.totalMonthlyOutgoing / 280)));
  const amenitiesScore = Math.min(96, 56 + amenities.length * 5);
  const safetyScore = Math.min(
    96,
    70 + (amenities.includes("CCTV") ? 12 : 0) + (verified ? 8 : 0) + (videoWalkthrough ? 6 : 0)
  );
  const reviewsScore = 84;
  const rentScore = Math.round((priceScore + amenitiesScore + safetyScore + reviewsScore) / 4);
  return {
    rentScore,
    scoreBreakdown: {
      price: priceScore,
      amenities: amenitiesScore,
      safety: safetyScore,
      reviews: reviewsScore,
    },
  };
};

const matchesPropertyFilter = (p, filters = {}) => {
  if (p.isDeleted) return false;

  const q = String(filters.q || filters.keyword || "").trim().toLowerCase();
  if (q) {
    const hit =
      (p.title || "").toLowerCase().includes(q) ||
      (p.locality || "").toLowerCase().includes(q) ||
      (p.city || "").toLowerCase().includes(q) ||
      (p.nearestLandmark || "").toLowerCase().includes(q) ||
      (p.address || "").toLowerCase().includes(q);
    if (!hit) return false;
  }

  if (filters.quickChip === "Move-in Ready" && p.moveInReadiness !== "Immediate") return false;
  if (filters.quickChip === "No Deposit" && Number(p.cost?.deposit ?? 0) > 0) return false;
  if (filters.quickChip === "Food Included" && !p.foodIncluded) return false;
  if (filters.quickChip === "Verified Only" && !p.verified) return false;

  if (filters.budgetMin != null && Number(p.cost?.baseRent ?? 0) < Number(filters.budgetMin)) {
    return false;
  }
  if (filters.budgetMax != null && Number(p.cost?.baseRent ?? 0) > Number(filters.budgetMax)) {
    return false;
  }

  const reqAmenities = Array.isArray(filters.amenities)
    ? filters.amenities
    : typeof filters.amenities === "string" && filters.amenities
    ? filters.amenities.split(",").map((s) => s.trim())
    : [];
  if (reqAmenities.length > 0 && !reqAmenities.every((a) => (p.amenities || []).includes(a))) {
    return false;
  }

  if (filters.foodPolicy && filters.foodPolicy !== "Any") {
    if (filters.foodPolicy === "Included" && !p.foodIncluded) return false;
    if (filters.foodPolicy !== "Included" && p.foodType !== filters.foodPolicy) return false;
  }

  if (filters.depositTerm === "No Deposit" && Number(p.cost?.deposit ?? 0) !== 0) return false;
  if (
    filters.depositTerm === "Low Deposit" &&
    Number(p.cost?.deposit ?? 0) > Number(p.cost?.baseRent ?? 0)
  ) {
    return false;
  }

  const roomTypes = Array.isArray(filters.roomTypes)
    ? filters.roomTypes
    : typeof filters.roomTypes === "string" && filters.roomTypes
    ? filters.roomTypes.split(",").map((s) => s.trim())
    : [];
  if (roomTypes.length > 0 && !roomTypes.includes(p.roomType)) return false;

  if (
    filters.moveInReadiness &&
    filters.moveInReadiness !== "Any" &&
    p.moveInReadiness !== filters.moveInReadiness
  ) {
    return false;
  }

  return true;
};

const ROOM_TYPE_MAP = {
  single: "Single",
  double: "Double",
  triple: "Triple",
  shared: "Shared",
  pg: "PG",
  "1bhk": "1BHK",
  flat: "Flat",
};

const DEFAULT_FALLBACK_PHOTO =
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800";

export const normalizeProperty = (raw) => {
  if (!raw) return raw;
  const amenities =
    Array.isArray(raw.amenities) && raw.amenities.length > 0
      ? raw.amenities
      : [
          ...(raw.wifi ? ["WiFi"] : []),
          ...(raw.ac ? ["AC"] : []),
          ...(raw.parking ? ["Parking"] : []),
          ...(raw.powerBackup ? ["Power Backup"] : []),
          ...(raw.security ? ["CCTV"] : []),
          ...(raw.washingMachine ? ["Laundry"] : []),
          ...(raw.waterSupply ? ["Hot Water"] : []),
        ];

  const cost =
    raw.cost && raw.cost.baseRent != null
      ? {
          ...computeCostBreakdown(raw.cost, raw),
          ...raw.cost,
        }
      : computeCostBreakdown({}, { ...raw, amenities });

  const verified = raw.verified ?? raw.isVerified ?? false;
  const videoWalkthrough = Boolean(raw.videoWalkthrough || (Array.isArray(raw.videos) && raw.videos.length > 0));
  const scores =
    raw.rentScore && raw.scoreBreakdown?.price != null
      ? { rentScore: raw.rentScore, scoreBreakdown: raw.scoreBreakdown }
      : computeRentScore(cost, amenities, verified, videoWalkthrough);

  const city = raw.city || "Pune";
  const locality = raw.locality || (raw.area ? `${raw.area}, ${city}` : city);
  const nearestLandmark = raw.nearestLandmark || raw.address || `${raw.area || city} Center`;

  const rawPhotos =
    Array.isArray(raw.photos) && raw.photos.length > 0
      ? raw.photos
      : Array.isArray(raw.images)
      ? raw.images.filter((u) => typeof u === "string" && !u.includes("image1.com") && !u.includes("image2.com"))
      : [];
  const photos = rawPhotos.length > 0 ? rawPhotos : [DEFAULT_FALLBACK_PHOTO];

  const rawVideos = Array.isArray(raw.videos)
    ? raw.videos.filter((u) => typeof u === "string" && u.trim().length > 0)
    : [];
  const videos =
    rawVideos.length > 0
      ? rawVideos
      : typeof raw.videoUrl === "string" && raw.videoUrl.trim().length > 0
      ? [raw.videoUrl.trim()]
      : [];
  const videoUrl = videos[0] || (typeof raw.videoUrl === "string" ? raw.videoUrl.trim() : "");
  const normalizedVideoWalkthrough = Boolean(videoWalkthrough || videos.length > 0);

  const roomKey = String(raw.roomType || "PG").toLowerCase();
  const roomType = ROOM_TYPE_MAP[roomKey] || raw.roomType || "PG";

  return {
    ...raw,
    id: String(raw.id || raw._id),
    locality,
    city,
    address: raw.address || locality,
    distanceKm: Number(raw.distanceKm ?? 1.2),
    commuteMinutes: Number(raw.commuteMinutes ?? 12),
    nearestLandmark,
    roomType,
    rentScore: scores.rentScore,
    scoreBreakdown: scores.scoreBreakdown,
    cost,
    amenities,
    tags:
      Array.isArray(raw.tags) && raw.tags.length > 0
        ? raw.tags
        : [
            "Move-in Ready",
            ...(cost.deposit === 0 ? ["No Deposit"] : []),
            ...(verified ? ["Verified"] : []),
          ],
    verified,
    videoWalkthrough: normalizedVideoWalkthrough,
    videoUrl,
    videos,
    foodIncluded: Boolean(raw.foodIncluded ?? amenities.includes("Food")),
    foodType: raw.foodType || "Any",
    moveInReadiness: raw.moveInReadiness || "Immediate",
    genderPreference: raw.genderPreference || "Any",
    status: raw.status || (raw.isAvailable === false ? "Occupied" : "Available"),
    roomsAvailable: Number(raw.roomsAvailable ?? Math.max(1, (raw.maxOccupancy || 4) - (raw.currentOccupancy || 0))),
    totalRooms: Number(raw.totalRooms ?? raw.maxOccupancy ?? 10),
    views7d: Number(raw.views7d ?? raw.views ?? 0),
    enquiriesCount: Number(raw.enquiriesCount ?? 0),
    comparesCount: Number(raw.comparesCount ?? 0),
    visitsCount: Number(raw.visitsCount ?? 0),
    rating: Number(raw.rating ?? 4.3),
    reviews: Array.isArray(raw.reviews) ? raw.reviews : [],
    owner: raw.owner?.name
      ? raw.owner
      : {
          id: String(raw.ownerId || "own-1"),
          name: "Property Owner",
          verified: Boolean(verified),
          responseRate: "Replies in ~20 mins",
          phone: "+91 98230 11223",
        },
    rules: Array.isArray(raw.rules) && raw.rules.length > 0 ? raw.rules : ["1 month notice period"],
    photos,
    videos,
    videoUrl,
  };
};

const listProperties = async (filters = {}) => {
  const rawAll = await propertyRepo.find({ isDeleted: false }, { sort: { rentScore: -1 } });
  const all = rawAll.map(normalizeProperty);
  const filtered = all
    .filter((p) => matchesPropertyFilter(p, filters))
    .sort((a, b) => (b.rentScore || 0) - (a.rentScore || 0));

  const page = Number(filters.page) || 1;
  const limit = Number(filters.limit) || 200;
  const skip = (page - 1) * limit;
  const properties = filtered.slice(skip, skip + limit);

  return {
    properties,
    pagination: {
      total: filtered.length,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(filtered.length / limit)),
    },
  };
};

const getUserProperties = async (userId) => {
  const rawAll = await propertyRepo.find({ isDeleted: false }, { sort: { createdAt: -1 } });
  const all = rawAll.map(normalizeProperty);
  const owned = all.filter((p) => String(p.ownerId) === String(userId));
  // Expose seeded portfolio only when user has no listings yet and demo data is enabled
  const properties = owned.length > 0 || !ENV.ALLOW_DEMO_DATA ? owned : all;
  return { properties };
};

const getPropertyDetails = async (propertyId) => {
  const property = await propertyRepo.findById(propertyId);
  if (!property || property.isDeleted) {
    throw new AppError("Property not found", 404, "PROPERTY_NOT_FOUND");
  }
  const updated = await propertyRepo.updateById(property.id, {
    views7d: Number(property.views7d || property.views || 0) + 1,
  });
  return normalizeProperty(updated || property);
};

const createProperty = async (body, userId) => {
  if (!body.title || !String(body.title).trim()) {
    throw new AppError("Property title is required", 400, "VALIDATION_ERROR");
  }
  const ownerUser = await userRepo.findById(userId);
  const amenities = Array.isArray(body.amenities) ? body.amenities : [];
  const cost = computeCostBreakdown(body.cost, body);
  const videos = Array.isArray(body.videos)
    ? body.videos.filter((u) => typeof u === "string" && u.trim().length > 0)
    : typeof body.videoUrl === "string" && body.videoUrl.trim().length > 0
    ? [body.videoUrl.trim()]
    : [];
  const videoUrl = videos[0] || (typeof body.videoUrl === "string" ? body.videoUrl.trim() : "");
  const videoWalkthrough = Boolean(body.videoWalkthrough || videos.length > 0);
  const verified = body.verified !== undefined ? Boolean(body.verified) : true;
  const scores = body.rentScore
    ? { rentScore: body.rentScore, scoreBreakdown: body.scoreBreakdown }
    : computeRentScore(cost, amenities, verified, videoWalkthrough);

  const photos =
    Array.isArray(body.photos) && body.photos.length > 0
      ? body.photos
      : ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800"];

  const tags =
    Array.isArray(body.tags) && body.tags.length > 0
      ? body.tags
      : [
          "Move-in Ready",
          ...(cost.deposit === 0 ? ["No Deposit"] : []),
          ...(videoWalkthrough ? ["Video Verified"] : []),
        ];

  const payload = {
    id: body.id || `prop-${Date.now()}`,
    ownerId: String(userId),
    title: String(body.title).trim(),
    locality: (body.locality || "Baner, Pune").trim(),
    city: (body.city || "Pune").trim(),
    address: (body.address || `${body.locality || "Baner"}, Pune`).trim(),
    distanceKm: Number(body.distanceKm ?? 1.0),
    commuteMinutes: Number(body.commuteMinutes ?? 10),
    nearestLandmark: body.nearestLandmark || "Main Market (500m)",
    roomType: body.roomType || "PG",
    rentScore: scores.rentScore,
    scoreBreakdown: scores.scoreBreakdown,
    cost,
    amenities,
    tags,
    verified,
    videoWalkthrough,
    videoUrl,
    videos,
    foodIncluded: body.foodIncluded ?? amenities.includes("Food"),
    foodType: body.foodType || "Any",
    moveInReadiness: body.moveInReadiness || "Immediate",
    genderPreference: body.genderPreference || "Co-living",
    status: body.status || "Available",
    roomsAvailable: Number(body.roomsAvailable ?? 1),
    totalRooms: Number(body.totalRooms ?? 10),
    views7d: 1,
    enquiriesCount: 0,
    comparesCount: 0,
    visitsCount: 0,
    rating: 4.6,
    reviews: [],
    owner: body.owner || {
      id: String(userId),
      name: ownerUser?.name || "Property Owner",
      verified: true,
      responseRate: "Replies in ~15 mins",
      phone: ownerUser?.phone ? `+91 ${ownerUser.phone}` : "+91 98765 43210",
    },
    rules: Array.isArray(body.rules) ? body.rules : ["1 month notice period"],
    photos,
    videos,
    videoUrl,
    isDeleted: false,
  };

  const created = await propertyRepo.create(payload);
  return normalizeProperty(created);
};

const assertPropertyOwnerOrAdmin = (property, actor) => {
  if (!actor) return;
  if (actor.role === "admin") return;
  if (String(property.ownerId) !== String(actor.id)) {
    throw new AppError("You are not authorized to modify this property", 403, "FORBIDDEN");
  }
};

const updateProperty = async (propertyId, body, actor) => {
  const existing = await propertyRepo.findById(propertyId);
  if (!existing || existing.isDeleted) {
    throw new AppError("Property not found", 404, "PROPERTY_NOT_FOUND");
  }
  assertPropertyOwnerOrAdmin(existing, actor);

  const patch = { ...body };
  delete patch._id;
  delete patch.id;
  delete patch.propertyId;
  delete patch.ownerId;

  if (Array.isArray(body.videos)) {
    const cleanVideos = body.videos.filter((u) => typeof u === "string" && u.trim().length > 0);
    patch.videos = cleanVideos;
    patch.videoUrl = cleanVideos[0] || "";
    patch.videoWalkthrough = Boolean(body.videoWalkthrough ?? cleanVideos.length > 0);
  } else if (typeof body.videoUrl === "string") {
    const trimmed = body.videoUrl.trim();
    patch.videoUrl = trimmed;
    if (trimmed) {
      patch.videos = Array.isArray(existing.videos) && existing.videos.length > 0 ? existing.videos : [trimmed];
      patch.videoWalkthrough = true;
    }
  }

  if (body.cost) {
    patch.cost = computeCostBreakdown(body.cost, body);
  }
  if (body.cost || body.amenities) {
    const cost = patch.cost || existing.cost;
    const amenities = patch.amenities || existing.amenities;
    const scores = computeRentScore(
      cost,
      amenities,
      patch.verified ?? existing.verified,
      patch.videoWalkthrough ?? existing.videoWalkthrough
    );
    patch.rentScore = body.rentScore ?? scores.rentScore;
    patch.scoreBreakdown = body.scoreBreakdown ?? scores.scoreBreakdown;
  }

  const updated = await propertyRepo.updateById(existing.id, patch);
  return normalizeProperty(updated);
};

const deleteProperty = async (propertyId, actor) => {
  const existing = await propertyRepo.findById(propertyId);
  if (!existing || existing.isDeleted) {
    throw new AppError("Property not found", 404, "PROPERTY_NOT_FOUND");
  }
  assertPropertyOwnerOrAdmin(existing, actor);
  return propertyRepo.updateById(existing.id, { isDeleted: true });
};

const addReview = async (propertyId, userId, body) => {
  const existing = await propertyRepo.findById(propertyId);
  if (!existing || existing.isDeleted) {
    throw new AppError("Property not found", 404, "PROPERTY_NOT_FOUND");
  }
  const user = await userRepo.findById(userId);
  const rating = Math.max(1, Math.min(5, Number(body.rating) || 5));
  const review = {
    id: `rev-${Date.now()}`,
    tenantName: user?.name || body.tenantName || "Verified Resident",
    rating,
    date: "Just now",
    comment: String(body.comment || "").trim(),
    verifiedStay: true,
  };
  if (!review.comment) {
    throw new AppError("Review comment is required", 400, "VALIDATION_ERROR");
  }

  const reviews = [review, ...(existing.reviews || [])];
  const avg = Number(
    (reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / reviews.length).toFixed(1)
  );
  const updated = await propertyRepo.updateById(existing.id, { reviews, rating: avg });
  return normalizeProperty(updated);
};

export default {
  listProperties,
  getUserProperties,
  getPropertyDetails,
  createProperty,
  updateProperty,
  deleteProperty,
  addReview,
};

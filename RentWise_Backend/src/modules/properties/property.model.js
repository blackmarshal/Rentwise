import mongoose from "mongoose";

const propertySchema = new mongoose.Schema(
  {
    id: { type: String, index: true },
    ownerId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    locality: { type: String, required: true, trim: true },
    city: { type: String, default: "Pune", trim: true },
    address: { type: String, default: "", trim: true },
    distanceKm: { type: Number, default: 1.0 },
    commuteMinutes: { type: Number, default: 10 },
    nearestLandmark: { type: String, default: "Main Market (500m)" },
    roomType: { type: String, default: "PG" },
    rentScore: { type: Number, default: 84 },
    scoreBreakdown: {
      price: { type: Number, default: 85 },
      amenities: { type: Number, default: 84 },
      safety: { type: Number, default: 85 },
      reviews: { type: Number, default: 82 },
    },
    cost: {
      baseRent: { type: Number, required: true },
      electricityEstimate: { type: Number, default: 500 },
      maintenance: { type: Number, default: 0 },
      wifi: { type: Number, default: 0 },
      waterAndGenerator: { type: Number, default: 0 },
      deposit: { type: Number, default: 0 },
      tenancyMonths: { type: Number, default: 11 },
      depositBurdenPerMonth: { type: Number, default: 0 },
      totalMonthlyOutgoing: { type: Number, default: 0 },
    },
    amenities: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    verified: { type: Boolean, default: true },
    videoWalkthrough: { type: Boolean, default: false },
    videoUrl: { type: String, default: "" },
    videos: { type: [String], default: [] },
    foodIncluded: { type: Boolean, default: false },
    foodType: { type: String, default: "Any" },
    moveInReadiness: { type: String, default: "Immediate" },
    genderPreference: { type: String, default: "Any" },
    status: { type: String, default: "Available" },
    roomsAvailable: { type: Number, default: 1 },
    totalRooms: { type: Number, default: 10 },
    views7d: { type: Number, default: 0 },
    enquiriesCount: { type: Number, default: 0 },
    comparesCount: { type: Number, default: 0 },
    visitsCount: { type: Number, default: 0 },
    rating: { type: Number, default: 4.5 },
    reviews: { type: Array, default: [] },
    owner: {
      id: { type: String, default: "own-1" },
      name: { type: String, default: "Property Owner" },
      verified: { type: Boolean, default: true },
      responseRate: { type: String, default: "Replies in ~15 mins" },
      phone: { type: String, default: "+91 98230 11223" },
    },
    rules: { type: [String], default: [] },
    photos: { type: [String], default: [] },
    priceDropped: { type: Boolean, default: false },
    previousRent: { type: Number },
    savedFolder: { type: String },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

propertySchema.index({ isDeleted: 1, rentScore: -1 });
propertySchema.index({ ownerId: 1, isDeleted: 1, createdAt: -1 });

const Property = mongoose.model("Property", propertySchema);
export default Property;

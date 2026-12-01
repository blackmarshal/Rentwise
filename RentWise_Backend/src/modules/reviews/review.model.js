import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    id: { type: String, index: true },
    propertyId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    tenantName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true },
    verifiedStay: { type: Boolean, default: true },
    helpfulCount: { type: Number, default: 0 },
    date: { type: String, default: "Just now" },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Review = mongoose.model("Review", reviewSchema);
export default Review;

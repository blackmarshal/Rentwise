import mongoose from "mongoose";

const verificationSchema = new mongoose.Schema(
  {
    id: { type: String, index: true },
    targetType: { type: String, enum: ["property", "user"], required: true },
    targetId: { type: String, required: true, index: true },
    submittedBy: { type: String, required: true },
    documentUrls: { type: [String], default: [] },
    videoWalkthroughUrl: { type: String, default: "" },
    riskScore: { type: Number, default: 0 },
    flags: { type: [String], default: [] },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    reviewerNote: { type: String, default: "" },
    reviewedBy: { type: String },
    reviewedAt: { type: String },
  },
  { timestamps: true }
);

const Verification = mongoose.model("Verification", verificationSchema);
export default Verification;

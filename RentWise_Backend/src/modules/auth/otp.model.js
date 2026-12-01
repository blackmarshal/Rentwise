import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
  {
    id: { type: String, index: true },
    phone: { type: String, required: true, index: true },
    code: { type: String, required: true },
    purpose: { type: String, default: "login" },
    expiresAt: { type: Date, required: true },
    verified: { type: Boolean, default: false },
    attempts: { type: Number, default: 0 },
  },
  { timestamps: true }
);

otpSchema.index({ phone: 1, verified: 1, createdAt: -1 });
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 3600 });

const OtpModel = mongoose.model("OtpCode", otpSchema);
export default OtpModel;

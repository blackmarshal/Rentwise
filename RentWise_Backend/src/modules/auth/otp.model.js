import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
  {
    id: { type: String, index: true },
    phone: { type: String, required: true, index: true },
    code: { type: String, required: true },
    purpose: { type: String, default: "login" },
    expiresAt: { type: Date, required: true },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const OtpModel = mongoose.model("OtpCode", otpSchema);
export default OtpModel;

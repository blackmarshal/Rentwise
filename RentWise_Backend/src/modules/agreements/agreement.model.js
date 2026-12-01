import mongoose from "mongoose";

const agreementSchema = new mongoose.Schema(
  {
    id: { type: String, index: true },
    bookingId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    propertyId: { type: String, required: true },
    propertyTitle: { type: String, required: true },
    locality: { type: String, default: "" },
    roomType: { type: String, default: "Single" },
    tenantName: { type: String, default: "" },
    ownerName: { type: String, default: "" },
    moveInDate: { type: String, required: true },
    leaseMonths: { type: Number, default: 11 },
    monthlyRent: { type: Number, default: 0 },
    securityDeposit: { type: Number, default: 0 },
    signatureText: { type: String, default: "" },
    signedAt: { type: String, default: "" },
    ipAddress: { type: String, default: "" },
    policeVerificationRequested: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["draft", "signed", "terminated"],
      default: "draft",
    },
    documentHtml: { type: String, default: "" },
  },
  { timestamps: true }
);

const Agreement = mongoose.model("Agreement", agreementSchema);
export default Agreement;

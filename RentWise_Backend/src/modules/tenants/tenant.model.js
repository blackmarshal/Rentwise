import mongoose from "mongoose";

const tenantSchema = new mongoose.Schema(
  {
    id: { type: String, index: true },
    ownerId: { type: String, default: "global" },
    name: { type: String, required: true },
    phone: { type: String, default: "" },
    propertyTitle: { type: String, required: true },
    roomLabel: { type: String, default: "" },
    moveInDate: { type: String, default: "" },
    leaseEndDate: { type: String, default: "" },
    daysToRenewal: { type: Number, default: 30 },
    monthlyRent: { type: Number, default: 0 },
    paymentStatus: { type: String, enum: ["Paid", "Due Soon", "Overdue"], default: "Paid" },
    lastPaidDate: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    reputationScore: { type: Number, default: 92 },
    reminderSent: { type: Boolean, default: false },
    flags: { type: Array, default: [] },
  },
  { timestamps: true }
);

const TenantRecord = mongoose.model("TenantRecord", tenantSchema);
export default TenantRecord;

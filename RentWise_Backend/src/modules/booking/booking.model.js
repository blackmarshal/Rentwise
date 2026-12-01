import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    id: { type: String, index: true },
    userId: { type: String, required: true, index: true },
    propertyId: { type: String, required: true },
    propertyTitle: { type: String, required: true },
    locality: { type: String, default: "" },
    roomType: { type: String, default: "Single" },
    moveInDate: { type: String, required: true },
    leaseMonths: { type: Number, default: 11 },
    depositAmount: { type: Number, default: 0 },
    firstMonthRent: { type: Number, default: 0 },
    totalPaid: { type: Number, default: 0 },
    paymentMethod: { type: String, default: "UPI (GPay)" },
    paymentMode: { type: String, default: "Deposit + 1st Month" },
    paymentTransactionId: { type: String, default: "" },
    paymentStatus: { type: String, default: "pending" },
    status: {
      type: String,
      enum: ["Visit Scheduled", "Pending Agreement", "Confirmed"],
      default: "Pending Agreement",
    },
    agreementSigned: { type: Boolean, default: false },
    signedAt: { type: String },
    signatureText: { type: String },
    policeVerificationRequested: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Booking = mongoose.model("Booking", bookingSchema);
export default Booking;

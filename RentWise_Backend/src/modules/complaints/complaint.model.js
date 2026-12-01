import mongoose from "mongoose";

const complaintSchema = new mongoose.Schema(
  {
    id: { type: String, index: true },
    userId: { type: String, required: true, index: true },
    propertyId: { type: String, default: "" },
    propertyTitle: { type: String, default: "" },
    category: {
      type: String,
      enum: ["Maintenance", "Billing", "Deposit", "Safety", "Noise", "Other"],
      default: "Maintenance",
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
    attachments: { type: [String], default: [] },
    status: {
      type: String,
      enum: ["Open", "In Progress", "Resolved", "Closed"],
      default: "Open",
    },
    resolutionNote: { type: String, default: "" },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Complaint = mongoose.model("Complaint", complaintSchema);
export default Complaint;

import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    id: { type: String, index: true },
    reporterId: { type: String, required: true, index: true },
    targetType: {
      type: String,
      enum: ["property", "chat", "user", "review", "tenant"],
      required: true,
    },
    targetId: { type: String, required: true },
    reason: { type: String, required: true, trim: true },
    details: { type: String, default: "" },
    status: { type: String, enum: ["open", "reviewed", "resolved"], default: "open" },
    resolutionNote: { type: String, default: "" },
  },
  { timestamps: true }
);

const Report = mongoose.model("Report", reportSchema);
export default Report;

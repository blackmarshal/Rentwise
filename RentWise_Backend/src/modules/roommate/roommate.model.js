import mongoose from "mongoose";

const roommateSchema = new mongoose.Schema(
  {
    id: { type: String, index: true },
    name: { type: String, required: true },
    age: { type: Number, default: 24 },
    profession: { type: String, default: "" },
    targetArea: { type: String, default: "Baner, Pune" },
    budgetMin: { type: Number, default: 7000 },
    budgetMax: { type: Number, default: 12000 },
    compatibility: { type: Number, default: 80 },
    verified: { type: Boolean, default: true },
    bio: { type: String, default: "" },
    tags: { type: [String], default: [] },
    sleepSchedule: { type: String, default: "Flexible" },
    diet: { type: String, default: "Veg" },
    workMode: { type: String, default: "Hybrid" },
    cleanliness: { type: String, default: "Very Neat" },
    connectedUserIds: { type: [String], default: [] },
  },
  { timestamps: true }
);

const Roommate = mongoose.model("RoommateProfile", roommateSchema);
export default Roommate;

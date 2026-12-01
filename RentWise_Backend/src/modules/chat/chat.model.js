import mongoose from "mongoose";

const chatSchema = new mongoose.Schema(
  {
    id: { type: String, index: true },
    userId: { type: String, default: "global", index: true },
    name: { type: String, required: true },
    roleLabel: { type: String, default: "Verified Landlord" },
    propertyTitle: { type: String },
    locality: { type: String, default: "Baner" },
    verified: { type: Boolean, default: true },
    unreadCount: { type: Number, default: 0 },
    lastMessage: { type: String, default: "" },
    lastMessageSender: { type: String, enum: ["me", "other"], default: "other" },
    lastTimestamp: { type: String, default: "Just now" },
    isLandlord: { type: Boolean, default: true },
    isPinned: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
    reported: { type: Boolean, default: false },
    messages: { type: Array, default: [] },
  },
  { timestamps: true }
);

const ChatThread = mongoose.model("ChatThread", chatSchema);
export default ChatThread;

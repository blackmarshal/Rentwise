import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    id: { type: String, index: true },
    userId: { type: String, default: "global", index: true },
    category: {
      type: String,
      enum: ["Price Drops", "Bookings", "Messages", "Matches", "Listings"],
      default: "Listings",
    },
    title: { type: String, required: true },
    body: { type: String, required: true },
    timeAgo: { type: String, default: "Just now" },
    unread: { type: Boolean, default: true },
    targetScreen: { type: String, default: "ListingDetail" },
    targetParams: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

const Notification = mongoose.model("Notification", notificationSchema);
export default Notification;

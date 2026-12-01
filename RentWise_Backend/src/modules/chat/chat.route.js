import express from "express";
import { protect } from "../../middlewares/auth.middleware.js";
import { chatRepo } from "./chat.service.js";
import {
  deleteChatThread,
  getChats,
  getChatThread,
  getUnreadSummary,
  markAllThreadsRead,
  markThreadRead,
  reportChatThread,
  sendMessage,
  startChat,
  toggleArchiveThread,
  togglePinThread,
} from "./chat.controller.js";

export { chatRepo };

const chatRouter = express.Router();

chatRouter.get("/", protect, getChats);
chatRouter.get("/unread-count", protect, getUnreadSummary);
chatRouter.post("/read-all", protect, markAllThreadsRead);
chatRouter.post("/start", protect, startChat);

chatRouter.get("/:threadId", protect, getChatThread);
chatRouter.post("/:threadId/messages", protect, sendMessage);
chatRouter.post("/:threadId/read", protect, markThreadRead);
chatRouter.patch("/:threadId/pin", protect, togglePinThread);
chatRouter.patch("/:threadId/archive", protect, toggleArchiveThread);
chatRouter.delete("/:threadId", protect, deleteChatThread);
chatRouter.post("/:threadId/report", protect, reportChatThread);

export default chatRouter;

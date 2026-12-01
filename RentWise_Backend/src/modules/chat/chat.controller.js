import chatService from "./chat.service.js";
import { successResponse } from "../../utils/response.js";

export const getChats = async (req, res, next) => {
  try {
    const data = await chatService.listInbox(req.user.id, req.query);
    return successResponse(res, "Chats fetched", data);
  } catch (error) {
    next(error);
  }
};

export const getUnreadSummary = async (req, res, next) => {
  try {
    const data = await chatService.getUnreadSummary(req.user.id);
    return successResponse(res, "Unread summary fetched", data);
  } catch (error) {
    next(error);
  }
};

export const getChatThread = async (req, res, next) => {
  try {
    const data = await chatService.getThreadById(req.params.threadId, req.user.id);
    return successResponse(res, "Chat thread fetched", data);
  } catch (error) {
    next(error);
  }
};

export const startChat = async (req, res, next) => {
  try {
    const thread = await chatService.startThread(req.user.id, req.body);
    return successResponse(res, "Chat thread ready", thread, 201);
  } catch (error) {
    next(error);
  }
};

export const sendMessage = async (req, res, next) => {
  try {
    const data = await chatService.sendMessage(req.params.threadId, req.user.id, req.body);
    return successResponse(res, "Message sent", data, 201);
  } catch (error) {
    next(error);
  }
};

export const markThreadRead = async (req, res, next) => {
  try {
    const data = await chatService.markThreadRead(req.params.threadId, req.user.id);
    return successResponse(res, "Thread marked read", data);
  } catch (error) {
    next(error);
  }
};

export const markAllThreadsRead = async (req, res, next) => {
  try {
    const data = await chatService.markAllRead(req.user.id);
    return successResponse(res, "All conversations marked read", data);
  } catch (error) {
    next(error);
  }
};

export const togglePinThread = async (req, res, next) => {
  try {
    const data = await chatService.togglePin(req.params.threadId, req.user.id);
    return successResponse(res, data.isPinned ? "Conversation pinned" : "Conversation unpinned", data);
  } catch (error) {
    next(error);
  }
};

export const toggleArchiveThread = async (req, res, next) => {
  try {
    const data = await chatService.toggleArchive(req.params.threadId, req.user.id);
    return successResponse(
      res,
      data.isArchived ? "Conversation archived" : "Conversation restored",
      data
    );
  } catch (error) {
    next(error);
  }
};

export const deleteChatThread = async (req, res, next) => {
  try {
    const data = await chatService.deleteThread(req.params.threadId, req.user.id);
    return successResponse(res, "Conversation removed", data);
  } catch (error) {
    next(error);
  }
};

export const reportChatThread = async (req, res, next) => {
  try {
    const data = await chatService.reportThread(req.params.threadId, req.user.id);
    return successResponse(res, "Conversation flagged for safety review", data);
  } catch (error) {
    next(error);
  }
};

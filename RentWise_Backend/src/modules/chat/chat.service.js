import ChatThread from "./chat.model.js";
import { createRepository } from "../../database/repository.js";
import { AppError } from "../../utils/errors.js";
import { getIO } from "../../config/socket.js";

export const chatRepo = createRepository(ChatThread, "chats");

const inferLocality = (thread = {}) => {
  if (thread.locality) return thread.locality;
  const source = `${thread.propertyTitle || ""} ${thread.roleLabel || ""}`.toLowerCase();
  if (source.includes("aundh")) return "Aundh";
  if (source.includes("wakad")) return "Wakad";
  if (source.includes("hinjewadi")) return "Hinjewadi";
  if (source.includes("kothrud")) return "Kothrud";
  if (source.includes("viman")) return "Viman Nagar";
  return "Baner";
};

export const normalizeThread = (raw) => {
  if (!raw) return raw;
  const messages = Array.isArray(raw.messages) ? raw.messages : [];
  const lastMsg = messages[messages.length - 1];
  const lastMessageSender = raw.lastMessageSender || lastMsg?.sender || "other";
  const locality = inferLocality(raw);

  return {
    ...raw,
    id: String(raw.id || raw._id),
    locality,
    lastMessageSender,
    unreadCount: Number(raw.unreadCount ?? 0),
    isLandlord: raw.isLandlord ?? true,
    isPinned: Boolean(raw.isPinned),
    isArchived: Boolean(raw.isArchived),
    isDeleted: Boolean(raw.isDeleted),
    messages,
  };
};

const getAccessibleThreads = async (userId, { includeArchived = false } = {}) => {
  const uid = String(userId);
  const filter = {
    isDeleted: { $ne: true },
    ...(includeArchived ? {} : { isArchived: { $ne: true } }),
    $or: [{ userId: "global" }, { userId: uid }, { userId: { $exists: false } }],
  };
  const all = await chatRepo.find(filter, { sort: { updatedAt: -1 } });
  return all
    .map(normalizeThread)
    .filter(
      (c) =>
        !c.isDeleted &&
        (includeArchived || !c.isArchived) &&
        (!c.userId || c.userId === "global" || String(c.userId) === uid)
    )
    .sort((a, b) => Number(b.isPinned) - Number(a.isPinned));
};

const buildInboxSummary = (threads = []) => ({
  totalThreads: threads.length,
  unreadThreadsCount: threads.filter((t) => t.unreadCount > 0).length,
  totalUnreadMessages: threads.reduce((sum, t) => sum + Number(t.unreadCount || 0), 0),
  landlordsCount: threads.filter((t) => t.isLandlord).length,
  roommatesCount: threads.filter((t) => !t.isLandlord).length,
});

const listInbox = async (userId, query = {}) => {
  const includeArchived = String(query.includeArchived || "") === "true";
  const baseThreads = await getAccessibleThreads(userId, { includeArchived });
  const summary = buildInboxSummary(baseThreads);

  const filter = String(query.filter || "all").toLowerCase();
  const q = String(query.q || "").trim().toLowerCase();

  const chats = baseThreads.filter((thread) => {
    if (filter === "unread" && thread.unreadCount <= 0) return false;
    if (filter === "landlords" && !thread.isLandlord) return false;
    if (filter === "roommates" && thread.isLandlord) return false;

    if (q) {
      const haystack = [
        thread.name,
        thread.propertyTitle,
        thread.locality,
        thread.roleLabel,
        thread.lastMessage,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  return { chats, summary };
};

const getUnreadSummary = async (userId) => {
  const threads = await getAccessibleThreads(userId);
  return buildInboxSummary(threads);
};

const getThreadById = async (threadId, userId) => {
  const raw = await chatRepo.findById(threadId);
  const thread = normalizeThread(raw);
  if (!thread || thread.isDeleted) {
    throw new AppError("Chat thread not found", 404, "THREAD_NOT_FOUND");
  }
  if (thread.userId && thread.userId !== "global" && String(thread.userId) !== String(userId)) {
    throw new AppError("Access denied", 403, "FORBIDDEN");
  }
  return thread;
};

const startThread = async (userId, body = {}) => {
  const {
    name,
    roleLabel,
    propertyTitle,
    locality,
    isLandlord = true,
    verified = true,
    initialMessage,
  } = body;
  if (!name || !String(name).trim()) {
    throw new AppError("Recipient name is required", 400, "VALIDATION_ERROR");
  }

  const accessible = await getAccessibleThreads(userId, { includeArchived: true });
  const existing = accessible.find(
    (c) => c.name.toLowerCase() === String(name).trim().toLowerCase()
  );
  if (existing) {
    if (existing.isArchived) {
      const restored = await chatRepo.updateById(existing.id, { isArchived: false });
      return normalizeThread(restored);
    }
    return existing;
  }

  const nowLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const cleanInitial = initialMessage ? String(initialMessage).trim() : "";
  const initialMessages = cleanInitial
    ? [
        {
          id: `msg-${Date.now()}`,
          sender: "me",
          text: cleanInitial,
          timestamp: nowLabel,
          read: true,
        },
      ]
    : [];

  const created = await chatRepo.create({
    id: `chat-${Date.now()}`,
    userId: String(userId),
    name: String(name).trim(),
    roleLabel: roleLabel || (isLandlord ? "Verified Landlord" : "Roommate Match"),
    propertyTitle: propertyTitle ? String(propertyTitle).trim() : undefined,
    locality: locality ? String(locality).trim() : inferLocality({ propertyTitle, roleLabel }),
    verified: Boolean(verified),
    unreadCount: 0,
    lastMessage: cleanInitial || "Start a conversation",
    lastMessageSender: cleanInitial ? "me" : "other",
    lastTimestamp: cleanInitial ? nowLabel : "Just now",
    isLandlord: Boolean(isLandlord),
    isPinned: false,
    isArchived: false,
    isDeleted: false,
    messages: initialMessages,
  });

  return normalizeThread(created);
};

const sendMessage = async (threadId, userId, body = {}) => {
  const text = String(body.text || "").trim();
  if (!text) throw new AppError("Message text cannot be empty", 400, "VALIDATION_ERROR");

  const thread = await getThreadById(threadId, userId);

  const nowLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const message = {
    id: `msg-${Date.now()}`,
    sender: "me",
    text,
    timestamp: nowLabel,
    read: true,
  };

  const updated = await chatRepo.updateById(thread.id, {
    lastMessage: text,
    lastMessageSender: "me",
    lastTimestamp: nowLabel,
    unreadCount: 0,
    isArchived: false,
    messages: [...(thread.messages || []), message],
  });

  const normalized = normalizeThread(updated);
  const io = getIO();
  if (io) {
    const payload = { threadId: thread.id, message, thread: normalized };
    io.to(`thread:${thread.id}`).emit("chat:message", payload);
    if (thread.userId && thread.userId !== "global") {
      io.to(`user:${thread.userId}`).emit("chat:message", payload);
    }
  }

  return { thread: normalized, message };
};

const markThreadRead = async (threadId, userId) => {
  const thread = await getThreadById(threadId, userId);
  const messages = (thread.messages || []).map((m) => ({ ...m, read: true }));
  const updated = await chatRepo.updateById(thread.id, { unreadCount: 0, messages });
  return normalizeThread(updated);
};

const markAllRead = async (userId) => {
  const threads = await getAccessibleThreads(userId);
  for (const t of threads) {
    if (t.unreadCount > 0) {
      const messages = (t.messages || []).map((m) => ({ ...m, read: true }));
      await chatRepo.updateById(t.id, { unreadCount: 0, messages });
    }
  }
  return buildInboxSummary(
    threads.map((t) => ({ ...t, unreadCount: 0 }))
  );
};

const togglePin = async (threadId, userId) => {
  const thread = await getThreadById(threadId, userId);
  const updated = await chatRepo.updateById(thread.id, { isPinned: !thread.isPinned });
  return normalizeThread(updated);
};

const toggleArchive = async (threadId, userId) => {
  const thread = await getThreadById(threadId, userId);
  const updated = await chatRepo.updateById(thread.id, { isArchived: !thread.isArchived });
  return normalizeThread(updated);
};

const deleteThread = async (threadId, userId) => {
  const thread = await getThreadById(threadId, userId);
  await chatRepo.updateById(thread.id, { isDeleted: true });
  return { id: thread.id, deleted: true };
};

const reportThread = async (threadId, userId) => {
  const thread = await getThreadById(threadId, userId);
  const updated = await chatRepo.updateById(thread.id, { reported: true });
  return normalizeThread(updated);
};

export default {
  listInbox,
  getUnreadSummary,
  getThreadById,
  startThread,
  sendMessage,
  markThreadRead,
  markAllRead,
  togglePin,
  toggleArchive,
  deleteThread,
  reportThread,
};

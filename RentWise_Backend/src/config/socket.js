import { Server } from "socket.io";
import { ENV } from "./env.js";
import { verifyToken } from "../utils/jwt.js";
import { logger } from "../utils/logger.js";
import { chatRepo } from "../modules/chat/chat.service.js";

let ioInstance = null;

export const initSocket = (httpServer) => {
  const corsOriginValidator = (origin, callback) => {
    if (!origin) return callback(null, true);
    if (ENV.CORS_ORIGINS.length === 0) {
      return callback(null, !ENV.IS_PRODUCTION);
    }
    if (ENV.CORS_ORIGINS.includes("*") || ENV.CORS_ORIGINS.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  };

  ioInstance = new Server(httpServer, {
    cors: {
      origin: corsOriginValidator,
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  ioInstance.use((socket, next) => {
    try {
      const authHeader = socket.handshake.headers?.authorization || "";
      const tokenFromHeader = authHeader.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : null;
      const token = socket.handshake.auth?.token || tokenFromHeader;

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = verifyToken(token);
      socket.user = decoded;
      return next();
    } catch {
      return next(new Error("Invalid authentication token"));
    }
  });

  ioInstance.on("connection", (socket) => {
    const userId = String(socket.user?.id || "");
    if (userId) {
      socket.join(`user:${userId}`);
    }

    socket.on("join:thread", async (threadId) => {
      if (!threadId) return;
      try {
        const thread = await chatRepo.findById(threadId);
        if (!thread || thread.isDeleted) return;
        if (
          thread.userId &&
          thread.userId !== "global" &&
          String(thread.userId) !== userId &&
          socket.user?.role !== "admin"
        ) {
          return;
        }
        socket.join(`thread:${threadId}`);
      } catch (err) {
        logger.warn("Socket join:thread failed", { error: err.message });
      }
    });
  });

  return ioInstance;
};

export const getIO = () => ioInstance;

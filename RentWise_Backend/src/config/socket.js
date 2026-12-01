import { Server } from "socket.io";

let ioInstance = null;

export const initSocket = (httpServer) => {
  ioInstance = new Server(httpServer, {
    cors: { origin: "*", methods: ["GET", "POST"] },
  });

  ioInstance.on("connection", (socket) => {
    socket.on("join:thread", (threadId) => {
      if (threadId) socket.join(`thread:${threadId}`);
    });
  });

  return ioInstance;
};

export const getIO = () => ioInstance;

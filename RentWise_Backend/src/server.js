import http from "http";
import app from "./app.js";
import connectDB, { disconnectDB, getDbMode } from "./database/mongo.js";
import { seedDatabase } from "./database/seed.js";
import { ENV } from "./config/env.js";
import { initSocket } from "./config/socket.js";
import { logger } from "./utils/logger.js";

let httpServer = null;
let io = null;
let isShuttingDown = false;

const shutdown = async (signal, exitCode = 0) => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  logger.info(`Received ${signal}. Starting graceful shutdown...`);

  const forceExitTimer = setTimeout(() => {
    logger.error("Graceful shutdown timed out; forcing exit.");
    process.exit(1);
  }, 10000);
  forceExitTimer.unref();

  try {
    if (io && httpServer?.listening) {
      await new Promise((resolve) => io.close(() => resolve()));
    }
    if (httpServer?.listening) {
      await new Promise((resolve) => httpServer.close(() => resolve()));
    }
    await disconnectDB();
    logger.info("Graceful shutdown complete.");
    clearTimeout(forceExitTimer);
    process.exit(exitCode);
  } catch (err) {
    logger.error("Error during shutdown", { error: err.message });
    process.exit(1);
  }
};

process.on("SIGTERM", () => shutdown("SIGTERM", 0));
process.on("SIGINT", () => shutdown("SIGINT", 0));
process.on("unhandledRejection", (reason) => {
  const message = reason instanceof Error ? reason.stack || reason.message : String(reason);
  logger.error("Unhandled Promise Rejection", { reason: message });
  if (ENV.IS_PRODUCTION) {
    shutdown("unhandledRejection", 1);
  }
});
process.on("uncaughtException", (err) => {
  logger.error("Uncaught Exception", { error: err.stack || err.message });
  shutdown("uncaughtException", 1);
});

const startServer = async () => {
  try {
    await connectDB();

    if (ENV.SEED_ON_START) {
      logger.info("Seeding database on startup (SEED_ON_START=true)");
      await seedDatabase();
    } else {
      logger.info("Skipping startup database seed (SEED_ON_START=false)");
    }

    httpServer = http.createServer(app);
    // Prevent premature 502s behind reverse proxies / load balancers (AWS ALB, Render, Nginx)
    httpServer.keepAliveTimeout = 65000;
    httpServer.headersTimeout = 66000;

    httpServer.on("error", async (err) => {
      if (err.code === "EADDRINUSE") {
        logger.error(
          `Port ${ENV.PORT} is already in use. Stop the existing process on port ${ENV.PORT} or set a different PORT.`,
          { port: ENV.PORT, code: err.code }
        );
      } else if (err.code === "EACCES") {
        logger.error(
          `Permission denied binding to port ${ENV.PORT}. Use a port >= 1024 or grant bind permissions.`,
          { port: ENV.PORT, code: err.code }
        );
      } else {
        logger.error("HTTP server error", { error: err.stack || err.message });
      }
      await disconnectDB().catch(() => {});
      process.exit(1);
    });

    io = initSocket(httpServer);

    httpServer.listen(ENV.PORT, "0.0.0.0", () => {
      logger.info(
        `RentWise Backend listening on port ${ENV.PORT} (env=${ENV.NODE_ENV}, db=${getDbMode()})`
      );
    });
  } catch (error) {
    logger.error("Failed to start RentWise Backend", { error: error.stack || error.message });
    await disconnectDB().catch(() => {});
    process.exit(1);
  }
};

startServer();

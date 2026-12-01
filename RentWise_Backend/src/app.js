import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";

import { ENV } from "./config/env.js";
import routes from "./routes/index.js";
import { compressionMiddleware } from "./middlewares/compression.middleware.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import { apiRateLimiter } from "./middlewares/rateLimit.middleware.js";
import { AppError } from "./utils/errors.js";

const app = express();

app.disable("x-powered-by");
app.set("etag", false);
app.set("trust proxy", ENV.TRUST_PROXY);

const corsOriginValidator = (origin, callback) => {
  // Native mobile apps, curl, and server-to-server calls often omit Origin
  if (!origin) return callback(null, true);
  if (ENV.CORS_ORIGINS.length === 0) {
    return callback(null, !ENV.IS_PRODUCTION);
  }
  if (ENV.CORS_ORIGINS.includes("*") || ENV.CORS_ORIGINS.includes(origin)) {
    return callback(null, true);
  }
  return callback(new AppError("Not allowed by CORS", 403, "CORS_FORBIDDEN"));
};

app.use(
  cors({
    origin: corsOriginValidator,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Cache-Control", "Pragma"],
  })
);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(
  morgan(ENV.IS_PRODUCTION ? "combined" : "dev", {
    skip: (req) => ENV.IS_PRODUCTION && req.originalUrl.startsWith("/api/health"),
  })
);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(compressionMiddleware);

app.use(
  "/uploads",
  express.static(path.resolve(process.cwd(), "src/uploads"), {
    etag: false,
    lastModified: false,
    maxAge: ENV.IS_PRODUCTION ? "7d" : 0,
    setHeaders: (res) => {
      res.setHeader("X-Content-Type-Options", "nosniff");
    },
  })
);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "RentWise Backend Running",
    version: "1.0.0",
    environment: ENV.NODE_ENV,
  });
});

app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.set("Pragma", "no-cache");
  res.set("Expires", "0");
  next();
});

app.use("/api", apiRateLimiter, routes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    code: "NOT_FOUND",
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

app.use(errorMiddleware);

export default app;

import { ENV } from "../config/env.js";
import { logger } from "../utils/logger.js";

export const errorMiddleware = (err, req, res, next) => {
  let status = err.statusCode || err.status || 500;
  let code = err.code || (status >= 500 ? "INTERNAL_ERROR" : "REQUEST_FAILED");
  let message = err.message || "Internal Server Error";

  if (err.name === "TokenExpiredError") {
    status = 401;
    code = "TOKEN_EXPIRED";
    message = "Session expired. Please refresh or sign in again.";
  } else if (err.name === "JsonWebTokenError") {
    status = 401;
    code = "INVALID_TOKEN";
    message = "Invalid authentication token.";
  } else if (err.name === "MulterError") {
    status = 400;
    code = "UPLOAD_ERROR";
    message = err.message || "File upload error.";
  } else if (err.name === "ValidationError") {
    status = 400;
    code = "VALIDATION_ERROR";
    message = Object.values(err.errors || {})
      .map((e) => e.message)
      .join("; ") || "Validation failed.";
  } else if (err.name === "CastError") {
    status = 400;
    code = "INVALID_ID";
    message = `Invalid identifier for ${err.path || "resource"}.`;
  } else if (err.code === 11000) {
    status = 409;
    code = "DUPLICATE_ENTRY";
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0];
    message = field
      ? `A record with this ${field} already exists.`
      : "Duplicate record.";
  } else if (err.type === "entity.parse.failed" || err instanceof SyntaxError) {
    status = 400;
    code = "INVALID_JSON";
    message = "Malformed JSON request payload.";
  } else if (err.type === "entity.too.large") {
    status = 413;
    code = "PAYLOAD_TOO_LARGE";
    message = "Request payload exceeds size limit.";
  }

  const logMeta = {
    method: req.method,
    url: req.originalUrl,
    status,
    code,
    error: err.message,
  };

  if (status >= 500) {
    logger.error("Unhandled server error", { ...logMeta, stack: err.stack });
  } else {
    logger.warn("Request failed", logMeta);
  }

  const clientMessage =
    status >= 500 && ENV.IS_PRODUCTION ? "Internal Server Error" : message;

  return res.status(status).json({
    success: false,
    code,
    message: clientMessage,
  });
};

export const errorMiddleware = (err, req, res, next) => {
  console.error(`[Error] ${req.method} ${req.originalUrl}:`, err.message);

  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      success: false,
      code: "TOKEN_EXPIRED",
      message: "Session expired. Please refresh or sign in again.",
    });
  }

  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      success: false,
      code: "INVALID_TOKEN",
      message: "Invalid authentication token.",
    });
  }

  if (err.name === "MulterError") {
    return res.status(400).json({
      success: false,
      code: "UPLOAD_ERROR",
      message: err.message || "File upload error.",
    });
  }

  const status = err.statusCode || err.status || 500;
  return res.status(status).json({
    success: false,
    code: err.code || (status >= 500 ? "INTERNAL_ERROR" : "REQUEST_FAILED"),
    message: err.message || "Internal Server Error",
  });
};

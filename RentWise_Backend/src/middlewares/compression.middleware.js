import zlib from "zlib";

const MIN_COMPRESS_BYTES = 1024;

export const compressionMiddleware = (req, res, next) => {
  const acceptEncoding = String(req.headers["accept-encoding"] || "");
  if (!acceptEncoding.includes("gzip")) {
    return next();
  }

  const originalJson = res.json.bind(res);
  res.json = (body) => {
    if (res.headersSent || res.getHeader("Content-Encoding")) {
      return originalJson(body);
    }

    const serialized = JSON.stringify(body);
    if (!serialized || Buffer.byteLength(serialized, "utf8") < MIN_COMPRESS_BYTES) {
      return originalJson(body);
    }

    return zlib.gzip(serialized, (err, compressed) => {
      if (err) {
        return originalJson(body);
      }
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Content-Encoding", "gzip");
      res.setHeader("Vary", "Accept-Encoding");
      return res.send(compressed);
    });
  };

  return next();
};

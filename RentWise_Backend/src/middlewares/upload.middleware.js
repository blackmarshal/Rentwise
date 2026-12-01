import crypto from "crypto";
import fs from "fs";
import path from "path";
import multer from "multer";
import { AppError } from "../utils/errors.js";

const ALLOWED_FOLDERS = new Set(["profile", "properties", "documents", "complaints"]);
const ALLOWED_MIME_PREFIXES = ["image/", "video/", "application/pdf"];
const ALLOWED_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".heic",
  ".mp4",
  ".mov",
  ".m4v",
  ".3gp",
  ".webm",
  ".pdf",
]);
const DISALLOWED_MIMES = new Set(["image/svg+xml"]);

const resolveFolder = (rawFolder) =>
  ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : "properties";

const storage = multer.diskStorage({
  destination(req, file, cb) {
    const folder = resolveFolder(req.query.folder || req.body?.folder);
    const targetDir = path.resolve(process.cwd(), "src/uploads", folder);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    req.uploadFolder = folder;
    cb(null, targetDir);
  },
  filename(req, file, cb) {
    const ext = path.extname(file.originalname || "").toLowerCase() || ".jpg";
    const safeBase = path
      .basename(file.originalname || "file", ext)
      .replace(/[^a-zA-Z0-9_-]/g, "")
      .slice(0, 32);
    const unique = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;
    cb(null, `${safeBase || "media"}-${unique}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const mime = (file.mimetype || "").toLowerCase();
  const ext = path.extname(file.originalname || "").toLowerCase();
  const mimeAllowed =
    !DISALLOWED_MIMES.has(mime) &&
    ALLOWED_MIME_PREFIXES.some((prefix) => mime.startsWith(prefix));
  const extAllowed = !ext || ALLOWED_EXTENSIONS.has(ext);

  if (!mimeAllowed || !extAllowed) {
    return cb(
      new AppError(
        "Unsupported file type. Only jpg, png, webp, gif, mp4, mov, webm, or pdf files are allowed.",
        400,
        "UNSUPPORTED_MEDIA"
      )
    );
  }
  cb(null, true);
};

export const uploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15MB
    files: 10,
  },
});

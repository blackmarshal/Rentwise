import fs from "fs";
import { ENV } from "../../config/env.js";
import { isCloudinaryConfigured, uploadToCloudinary } from "../../config/cloudinary.js";
import { successResponse } from "../../utils/response.js";
import { AppError } from "../../utils/errors.js";

const buildFilePayload = async (req, file) => {
  const folder = req.uploadFolder || "properties";
  const relativeUrl = `/uploads/${folder}/${file.filename}`;

  if (isCloudinaryConfigured()) {
    try {
      const uploaded = await uploadToCloudinary(file.path, folder);
      fs.unlink(file.path, () => {});
      if (uploaded?.secure_url) {
        return {
          filename: file.filename,
          originalName: file.originalname,
          mimetype: file.mimetype,
          size: file.size,
          folder,
          relativeUrl: uploaded.secure_url,
          url: uploaded.secure_url,
          publicId: uploaded.public_id,
        };
      }
    } catch (err) {
      fs.unlink(file.path, () => {});
      throw new AppError(`Cloud upload failed: ${err.message}`, 502, "CLOUD_UPLOAD_FAILED");
    }
  }

  const baseUrl = ENV.IS_PRODUCTION
    ? ENV.BASE_URL
    : `${req.protocol}://${req.get("host")}`;

  return {
    filename: file.filename,
    originalName: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
    folder,
    relativeUrl,
    url: `${baseUrl}${relativeUrl}`,
  };
};

export const uploadSingleMedia = async (req, res, next) => {
  try {
    if (!req.file) {
      throw new AppError("No file provided", 400, "NO_FILE");
    }
    const payload = await buildFilePayload(req, req.file);
    return successResponse(res, "File uploaded successfully", payload, 201);
  } catch (error) {
    next(error);
  }
};

export const uploadMultipleMedia = async (req, res, next) => {
  try {
    const files = req.files || [];
    if (!files.length) {
      throw new AppError("No files provided", 400, "NO_FILES");
    }
    const items = await Promise.all(files.map((file) => buildFilePayload(req, file)));
    return successResponse(
      res,
      "Files uploaded successfully",
      { files: items, urls: items.map((i) => i.url) },
      201
    );
  } catch (error) {
    next(error);
  }
};

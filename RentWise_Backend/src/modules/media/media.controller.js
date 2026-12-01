import { successResponse } from "../../utils/response.js";
import { AppError } from "../../utils/errors.js";

const buildFilePayload = (req, file) => {
  const folder = req.uploadFolder || "properties";
  const relativeUrl = `/uploads/${folder}/${file.filename}`;
  const hostUrl = `${req.protocol}://${req.get("host")}${relativeUrl}`;
  return {
    filename: file.filename,
    originalName: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
    folder,
    relativeUrl,
    url: hostUrl,
  };
};

export const uploadSingleMedia = (req, res, next) => {
  try {
    if (!req.file) {
      throw new AppError("No file provided", 400, "NO_FILE");
    }
    return successResponse(
      res,
      "File uploaded successfully",
      buildFilePayload(req, req.file),
      201
    );
  } catch (error) {
    next(error);
  }
};

export const uploadMultipleMedia = (req, res, next) => {
  try {
    const files = req.files || [];
    if (!files.length) {
      throw new AppError("No files provided", 400, "NO_FILES");
    }
    const items = files.map((file) => buildFilePayload(req, file));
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

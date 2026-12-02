import Joi from "joi";
import { AppError } from "../../utils/errors.js";

const semverRegex = /^\d+(?:\.\d+){0,2}$/;

const upsertSchema = Joi.object({
  isActive: Joi.boolean(),
  latestVersion: Joi.string().trim().pattern(semverRegex).messages({
    "string.pattern.base": "latestVersion must be a valid version like 1.0.0",
  }),
  latestBuildNumber: Joi.number().integer().min(1),
  minSupportedVersion: Joi.string().trim().pattern(semverRegex).messages({
    "string.pattern.base": "minSupportedVersion must be a valid version like 1.0.0",
  }),
  minSupportedBuildNumber: Joi.number().integer().min(1),
  forceUpdate: Joi.boolean(),
  title: Joi.string().trim().min(1).max(120),
  message: Joi.string().trim().min(1).max(1000),
  releaseNotes: Joi.array().items(Joi.string().trim().min(1).max(300)).max(20),
  updateUrl: Joi.string().trim().allow("").max(500),
  updateButtonLabel: Joi.string().trim().min(1).max(40),
  laterButtonLabel: Joi.string().trim().min(1).max(40),
  remindIntervalHours: Joi.number().min(0).max(720),
});

export const validatePlatformParam = (platform) => {
  const normalized = String(platform || "")
    .trim()
    .toLowerCase();
  if (!["android", "ios", "all"].includes(normalized)) {
    throw new AppError(
      "platform must be one of android, ios, or all",
      400,
      "VALIDATION_ERROR"
    );
  }
  return normalized;
};

export const validateUpsertAppConfig = (body = {}, { isPartial = false } = {}) => {
  const schema = isPartial
    ? upsertSchema.min(1)
    : upsertSchema.fork(
        ["latestVersion", "minSupportedVersion"],
        (field) => field.required()
      );

  const { error, value } = schema.validate(body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    throw new AppError(
      error.details.map((d) => d.message).join("; "),
      400,
      "VALIDATION_ERROR"
    );
  }

  return value;
};

import Joi from "joi";
import { AppError } from "../../utils/errors.js";

const createComplaintSchema = Joi.object({
  propertyId: Joi.string().allow("", null),
  propertyTitle: Joi.string().allow("", null),
  category: Joi.string()
    .valid("Maintenance", "Billing", "Deposit", "Safety", "Noise", "Other")
    .default("Maintenance"),
  title: Joi.string().min(3).max(120).required(),
  description: Joi.string().min(5).max(1000).required(),
  priority: Joi.string().valid("Low", "Medium", "High").default("Medium"),
  attachments: Joi.array().items(Joi.string()).default([]),
});

export const validateCreateComplaint = (payload) => {
  const { error, value } = createComplaintSchema.validate(payload, {
    abortEarly: false,
    stripUnknown: true,
  });
  if (error) {
    throw new AppError(error.details.map((d) => d.message).join("; "), 400, "VALIDATION_ERROR");
  }
  return value;
};

import { AppError } from "../../utils/errors.js";
import { propertyRepo } from "../properties/property.service.js";
import { calculateRentScore } from "./rentScore.engine.js";

const evaluateProperty = async (propertyId) => {
  const property = await propertyRepo.findById(propertyId);
  if (!property || property.isDeleted) {
    throw new AppError("Property not found", 404, "PROPERTY_NOT_FOUND");
  }
  const result = calculateRentScore(property);
  return {
    propertyId: property.id,
    title: property.title,
    ...result,
  };
};

const simulateScore = (input) => calculateRentScore(input);

const recalculateAll = async () => {
  const properties = await propertyRepo.find({ isDeleted: false });
  const updated = [];
  for (const prop of properties) {
    const res = calculateRentScore(prop);
    const saved = await propertyRepo.updateById(prop.id, {
      rentScore: res.rentScore,
      scoreBreakdown: res.scoreBreakdown,
    });
    updated.push({ id: prop.id, title: prop.title, rentScore: saved.rentScore });
  }
  return { updatedCount: updated.length, properties: updated };
};

export default {
  evaluateProperty,
  simulateScore,
  recalculateAll,
};

import propertyService from "./property.service.js";
import { successResponse } from "../../utils/response.js";

export const createProperty = async (req, res, next) => {
  try {
    const data = await propertyService.createProperty(req.body, req.user.id);
    return successResponse(res, "Property created successfully", data, 201);
  } catch (error) {
    next(error);
  }
};

export const updateProperty = async (req, res, next) => {
  try {
    const id = req.params.id || req.body.propertyId || req.body.id;
    const data = await propertyService.updateProperty(id, req.body, req.user);
    return successResponse(res, "Property updated successfully", data);
  } catch (error) {
    next(error);
  }
};

export const deleteProperty = async (req, res, next) => {
  try {
    const id = req.params.id || req.body.propertyId;
    const data = await propertyService.deleteProperty(id, req.user);
    return successResponse(res, "Property deleted successfully", data);
  } catch (error) {
    next(error);
  }
};

export const getPropertyFeed = async (req, res, next) => {
  try {
    const filters = { ...req.query, ...req.body };
    const data = await propertyService.listProperties(filters);
    return successResponse(res, "Properties fetched successfully", data);
  } catch (error) {
    next(error);
  }
};

export const getUserProperties = async (req, res, next) => {
  try {
    const data = await propertyService.getUserProperties(req.user.id);
    return successResponse(res, "User properties fetched successfully", data);
  } catch (error) {
    next(error);
  }
};

export const getPropertyDetails = async (req, res, next) => {
  try {
    const id = req.params.id || req.body.propertyId;
    const data = await propertyService.getPropertyDetails(id);
    return successResponse(res, "Property details fetched successfully", data);
  } catch (error) {
    next(error);
  }
};

export const searchProperties = async (req, res, next) => {
  try {
    const filters = { ...req.query, ...req.body };
    const data = await propertyService.listProperties(filters);
    return successResponse(res, "Search results fetched successfully", data);
  } catch (error) {
    next(error);
  }
};

export const addPropertyReview = async (req, res, next) => {
  try {
    const data = await propertyService.addReview(req.params.id, req.user.id, req.body);
    return successResponse(res, "Review added successfully", data, 201);
  } catch (error) {
    next(error);
  }
};

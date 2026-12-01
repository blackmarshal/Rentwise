import searchService from "./search.service.js";
import { successResponse } from "../../utils/response.js";

export const searchProperties = async (req, res, next) => {
  try {
    const params = { ...req.query, ...req.body };
    const data = await searchService.searchListings(params, req.user?.id || null);
    return successResponse(res, "Search results fetched", data);
  } catch (error) {
    next(error);
  }
};

export const getPopularAreas = async (req, res, next) => {
  try {
    const data = await searchService.getPopularAreas();
    return successResponse(res, "Popular areas fetched", data);
  } catch (error) {
    next(error);
  }
};

export const getSuggestions = async (req, res, next) => {
  try {
    const data = await searchService.getSuggestions(req.query.q || "");
    return successResponse(res, "Search suggestions fetched", data);
  } catch (error) {
    next(error);
  }
};

export const getRecentSearches = async (req, res, next) => {
  try {
    const data = await searchService.getRecentSearches(req.user.id);
    return successResponse(res, "Recent searches fetched", data);
  } catch (error) {
    next(error);
  }
};

export const clearRecentSearches = async (req, res, next) => {
  try {
    const data = await searchService.clearRecentSearches(req.user.id);
    return successResponse(res, "Recent searches cleared", data);
  } catch (error) {
    next(error);
  }
};

import express from "express";
import { optionalAuth, protect } from "../../middlewares/auth.middleware.js";
import {
  clearRecentSearches,
  getPopularAreas,
  getRecentSearches,
  getSuggestions,
  searchProperties,
} from "./search.controller.js";

const searchRouter = express.Router();

searchRouter.get("/", optionalAuth, searchProperties);
searchRouter.post("/", optionalAuth, searchProperties);
searchRouter.get("/popular-areas", getPopularAreas);
searchRouter.get("/suggestions", getSuggestions);
searchRouter.get("/recent", protect, getRecentSearches);
searchRouter.delete("/recent", protect, clearRecentSearches);

export default searchRouter;

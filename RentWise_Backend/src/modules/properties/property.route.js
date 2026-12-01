import express from "express";
import {
  addPropertyReview,
  createProperty,
  deleteProperty,
  getPropertyDetails,
  getPropertyFeed,
  getUserProperties,
  searchProperties,
  updateProperty,
} from "./property.controller.js";
import { protect } from "../../middlewares/auth.middleware.js";

const propertyRouter = express.Router();

// RESTful routes
propertyRouter.get("/", getPropertyFeed);
propertyRouter.get("/mine", protect, getUserProperties);
propertyRouter.get("/:id", getPropertyDetails);
propertyRouter.post("/", protect, createProperty);
propertyRouter.put("/:id", protect, updateProperty);
propertyRouter.delete("/:id", protect, deleteProperty);
propertyRouter.post("/:id/reviews", protect, addPropertyReview);

// Action routes
propertyRouter.post("/create", protect, createProperty);
propertyRouter.post("/update", protect, updateProperty);
propertyRouter.post("/delete", protect, deleteProperty);
propertyRouter.post("/feed", getPropertyFeed);
propertyRouter.post("/my-properties", protect, getUserProperties);
propertyRouter.post("/details", getPropertyDetails);
propertyRouter.post("/search", searchProperties);

export default propertyRouter;

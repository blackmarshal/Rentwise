import express from "express";

import {
    createProperty,
    updateProperty,
    deleteProperty,
    getPropertyFeed,
    getUserProperties,
    getPropertyDetails,
    searchProperties,
} from "./property.controller.js";

import {
    protect,
} from "../../middlewares/auth.middleware.js";

const propertyRouter = express.Router();

propertyRouter.post(
    "/create",
    protect,
    createProperty
);

propertyRouter.post(
    "/update",
    protect,
    updateProperty
);

propertyRouter.post(
    "/delete",
    protect,
    deleteProperty
);

propertyRouter.post(
    "/feed",
    getPropertyFeed
);

propertyRouter.post(
    "/my-properties",
    protect,
    getUserProperties
);

propertyRouter.post(
    "/details",
    getPropertyDetails
);

propertyRouter.post(
    "/search",
    searchProperties
);

export default propertyRouter;
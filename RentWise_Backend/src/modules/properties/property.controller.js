import propertyService from "./property.service.js";

import {
    successResponse,
} from "../../utils/response.js";

export const createProperty = async (
    req,
    res,
    next
) => {
    try {
        const data =
            await propertyService.createProperty(
                req.body,
                req.user.id
            );

        return successResponse(
            res,
            "Property created successfully",
            data
        );
    } catch (error) {
        next(error);
    }
};

export const updateProperty = async (
    req,
    res,
    next
) => {
    try {
        const data =
            await propertyService.updateProperty(
                req.body,
                req.user.id
            );

        return successResponse(
            res,
            "Property updated successfully",
            data
        );
    } catch (error) {
        next(error);
    }
};

export const deleteProperty = async (
    req,
    res,
    next
) => {
    try {
        const data =
            await propertyService.deleteProperty(
                req.body.propertyId,
                req.user.id
            );

        return successResponse(
            res,
            "Property deleted successfully",
            data
        );
    } catch (error) {
        next(error);
    }
};

export const getPropertyFeed = async (
    req,
    res,
    next
) => {
    try {
        const data =
            await propertyService.getPropertyFeed(
                req.body
            );

        return successResponse(
            res,
            "Properties fetched successfully",
            data
        );
    } catch (error) {
        next(error);
    }
};

export const getUserProperties =
    async (
        req,
        res,
        next
    ) => {
        try {
            const data =
                await propertyService.getUserProperties(
                    req.user.id,
                    req.body
                );

            return successResponse(
                res,
                "User properties fetched successfully",
                data
            );
        } catch (error) {
            next(error);
        }
    };

export const getPropertyDetails =
    async (
        req,
        res,
        next
    ) => {
        try {
            const data =
                await propertyService.getPropertyDetails(
                    req.body.propertyId
                );

            return successResponse(
                res,
                "Property details fetched successfully",
                data
            );
        } catch (error) {
            next(error);
        }
    };

export const searchProperties =
    async (
        req,
        res,
        next
    ) => {
        try {
            const data =
                await propertyService.searchProperties(
                    req.body
                );

            return successResponse(
                res,
                "Search results fetched successfully",
                data
            );
        } catch (error) {
            next(error);
        }
    };
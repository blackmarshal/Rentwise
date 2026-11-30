import authService from "./auth.service.js";

import {
    successResponse,
} from "../../utils/response.js";

export const register = async (
    req,
    res,
    next
) => {
    try {
        const data = await authService.register(
            req.body
        );

        return successResponse(
            res,
            "User registered successfully",
            data
        );
    } catch (error) {
        next(error);
    }
};

export const login = async (
    req,
    res,
    next
) => {
    try {
        const data = await authService.login(
            req.body
        );

        return successResponse(
            res,
            "Login successful",
            data
        );
    } catch (error) {
        next(error);
    }
};

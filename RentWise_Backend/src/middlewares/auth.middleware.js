import jwt from "jsonwebtoken";

import { ENV } from "../config/env.js";

export const protect = async (
    req,
    res,
    next
) => {
    try {
        const token =
            req.headers.authorization?.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }

        const decoded = jwt.verify(
            token,
            ENV.JWT_SECRET
        );

        req.user = decoded;

        next();
    } catch (error) {
        next(error);
    }
};
import express from "express";

import {
    // getProfile,
    // updateOnboarding,
    updateProfile,
    updatePreferences,
    updateLifestyle,
    changePassword,
    updateDeviceToken,
} from "./user.controller.js";

import {
    protect,
} from "../../middlewares/auth.middleware.js";

const userRouter = express.Router();

// userRouter.post(
//     "/profile",
//     protect,
//     getProfile
// );


// userRouter.post(
//     "/onboarding",
//     protect,
//     updateOnboarding
// );

userRouter.post(
    "/update-profile",
    protect,
    updateProfile
);

userRouter.post(
    "/update-preferences",
    protect,
    updatePreferences
);

userRouter.post(
    "/update-lifestyle",
    protect,
    updateLifestyle
);

userRouter.post(
    "/change-password",
    protect,
    changePassword
);

userRouter.post(
    "/update-device-token",
    protect,
    updateDeviceToken
);

export default userRouter;
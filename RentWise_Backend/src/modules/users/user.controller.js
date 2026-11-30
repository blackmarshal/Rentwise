import {
    comparePassword,
    hashPassword,
} from "../../utils/bcrypt.js";
import { successResponse } from "../../utils/response.js";

export const updateProfile = async (
    req,
    res,
    next
) => {
    try {
        const updatedUser =
            await User.findByIdAndUpdate(
                req.user.id,
                {
                    name: req.body.name,

                    bio: req.body.bio,

                    gender: req.body.gender,

                    occupation:
                        req.body.occupation,

                    dateOfBirth:
                        req.body.dateOfBirth,
                },
                {
                    new: true,
                }
            ).select("-password");

        return successResponse(
            res,
            "Profile updated successfully",
            updatedUser
        );
    } catch (error) {
        next(error);
    }
};

export const updatePreferences =
    async (
        req,
        res,
        next
    ) => {
        try {
            const updatedUser =
                await User.findByIdAndUpdate(
                    req.user.id,
                    {
                        preferredCity:
                            req.body.preferredCity,

                        preferredArea:
                            req.body.preferredArea,

                        budgetMin:
                            req.body.budgetMin,

                        budgetMax:
                            req.body.budgetMax,

                        roomType:
                            req.body.roomType,

                        moveInDate:
                            req.body.moveInDate,
                    },
                    {
                        new: true,
                    }
                ).select("-password");

            return successResponse(
                res,
                "Preferences updated successfully",
                updatedUser
            );
        } catch (error) {
            next(error);
        }
    };

export const updateLifestyle =
    async (
        req,
        res,
        next
    ) => {
        try {
            const updatedUser =
                await User.findByIdAndUpdate(
                    req.user.id,
                    {
                        foodPreference:
                            req.body.foodPreference,

                        sleepSchedule:
                            req.body.sleepSchedule,

                        workMode:
                            req.body.workMode,

                        cleanliness:
                            req.body.cleanliness,

                        smoking:
                            req.body.smoking,

                        drinking:
                            req.body.drinking,

                        pets: req.body.pets,

                        socialHabits:
                            req.body.socialHabits,
                    },
                    {
                        new: true,
                    }
                ).select("-password");

            return successResponse(
                res,
                "Lifestyle updated successfully",
                updatedUser
            );
        } catch (error) {
            next(error);
        }
    };


export const changePassword =
    async (
        req,
        res,
        next
    ) => {
        try {
            const user =
                await User.findById(
                    req.user.id
                );

            const isMatched =
                await comparePassword(
                    req.body.currentPassword,
                    user.password
                );

            if (!isMatched) {
                throw new Error(
                    "Current password incorrect"
                );
            }

            const hashedPassword =
                await hashPassword(
                    req.body.newPassword
                );

            user.password =
                hashedPassword;

            await user.save();

            return successResponse(
                res,
                "Password updated successfully"
            );
        } catch (error) {
            next(error);
        }
    };

export const updateDeviceToken =
    async (
        req,
        res,
        next
    ) => {
        try {
            await User.findByIdAndUpdate(
                req.user.id,
                {
                    $addToSet: {
                        deviceTokens:
                            req.body.deviceToken,
                    },
                }
            );

            return successResponse(
                res,
                "Device token updated"
            );
        } catch (error) {
            next(error);
        }
    };
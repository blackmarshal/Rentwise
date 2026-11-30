import mongoose from "mongoose";

import {
    USER_ROLES,
} from "../../constants/roles.js";

const userSchema = new mongoose.Schema(
    {
        // CORE AUTH
        name: {
            type: String,
            required: true,
            trim: true,
        },

        email: {
            type: String,
            unique: true,
            sparse: true,
            lowercase: true,
            trim: true,
        },

        phone: {
            type: String,
            unique: true,
            sparse: true,
            trim: true,
        },

        password: {
            type: String,
            required: true,
        },

        role: {
            type: String,
            enum: Object.values(USER_ROLES),
            default: USER_ROLES.TENANT,
        },

        // PROFILE
        profilePhoto: {
            type: String,
            default: "",
        },

        bio: {
            type: String,
            default: "",
        },

        gender: {
            type: String,
            enum: ["male", "female", "other"],
            default: "other",
        },

        occupation: {
            type: String,
            default: "",
        },

        dateOfBirth: {
            type: Date,
        },

        // RENTAL PREFERENCES
        preferredCity: {
            type: String,
            default: "",
        },

        preferredArea: {
            type: String,
            default: "",
        },

        budgetMin: {
            type: Number,
            default: 0,
        },

        budgetMax: {
            type: Number,
            default: 0,
        },

        roomType: {
            type: String,
            enum: ["single", "shared", "pg", "flat"],
            default: "single",
        },

        moveInDate: {
            type: Date,
        },

        // ROOMMATE PREFERENCES
        foodPreference: {
            type: String,
            enum: ["veg", "non-veg", "vegan", "any"],
            default: "any",
        },

        sleepSchedule: {
            type: String,
            enum: ["early-riser", "night-owl", "flexible"],
            default: "flexible",
        },

        workMode: {
            type: String,
            enum: ["office", "wfh", "hybrid"],
            default: "office",
        },

        cleanliness: {
            type: String,
            enum: ["low", "medium", "high"],
            default: "medium",
        },

        smoking: {
            type: Boolean,
            default: false,
        },

        drinking: {
            type: Boolean,
            default: false,
        },

        pets: {
            type: Boolean,
            default: false,
        },

        socialHabits: {
            type: String,
            default: "",
        },

        // SECURITY
        isVerified: {
            type: Boolean,
            default: false,
        },

        isEmailVerified: {
            type: Boolean,
            default: false,
        },

        isPhoneVerified: {
            type: Boolean,
            default: false,
        },

        isProfileCompleted: {
            type: Boolean,
            default: false,
        },

        // DEVICE TOKENS
        deviceTokens: [
            {
                type: String,
            },
        ],
    },
    {
        timestamps: true,
    }
);

const User = mongoose.model("UserMaster", userSchema);

export default User;
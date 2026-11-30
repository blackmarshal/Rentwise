import dotenv from "dotenv";

dotenv.config();

const requiredEnvVariables = [
    "MONGO_URI",
    "JWT_SECRET",
];

requiredEnvVariables.forEach((key) => {
    if (!process.env[key]) {
        throw new Error(
            `Missing environment variable: ${key}`
        );
    }
});

export const ENV = {
    PORT: process.env.PORT || 5000,

    NODE_ENV: process.env.NODE_ENV || "development",

    MONGO_URI: process.env.MONGO_URI,

    JWT_SECRET: process.env.JWT_SECRET,

    BASE_URL: process.env.BASE_URL,
};
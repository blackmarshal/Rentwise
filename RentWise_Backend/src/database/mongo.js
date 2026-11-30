import mongoose from "mongoose";
import { ENV } from "../config/env.js";

const connectDB = async () => {
    try {
        await mongoose.connect(ENV.MONGO_URI);

        console.log("MongoDB Connected");
    } catch (error) {
        console.log("MongoDB Error:", error);

        process.exit(1);
    }
};

export default connectDB;
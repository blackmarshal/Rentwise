import express from "express";

import authRoutes from "../modules/auth/auth.route.js";
import userRouter from "../modules/users/user.route.js";
import propertyRouter from "../modules/properties/property.route.js";

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/users", userRouter);
router.use("/properties", propertyRouter);

export default router;

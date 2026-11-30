import User from "../users/user.model.js";

import {
    hashPassword,
    comparePassword,
} from "../../utils/bcrypt.js";

import {
    generateToken,
} from "../../utils/jwt.js";

const register = async (body) => {
    const existingUser = await User.findOne({
        $or: [
            { email: body.email },
            { phone: body.phone },
        ],
    });

    if (existingUser) {
        throw new Error(
            "User already exists"
        );
    }

    const hashedPassword = await hashPassword(
        body.password
    );

    const user = await User.create({
        name: body.name,
        email: body.email,
        phone: body.phone,
        password: hashedPassword,
        role: body.role || "tenant",
    });

    const token = generateToken({
        id: user._id,
        role: user.role,
    });

    return {
        user,
        token,
    };
};

const login = async (body) => {
    const user = await User.findOne({
        $or: [
            { email: body.email },
            { phone: body.phone },
        ],
    });

    if (!user) {
        throw new Error(
            "Invalid credentials"
        );
    }

    const isPasswordMatched =
        await comparePassword(
            body.password,
            user.password
        );

    if (!isPasswordMatched) {
        throw new Error(
            "Invalid credentials"
        );
    }

    const token = generateToken({
        id: user._id,
        role: user.role,
    });

    return {
        user,
        token,
    };
};

export default {
    register,
    login,
};

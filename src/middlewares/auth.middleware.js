import jwt from "jsonwebtoken";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import User from "../modules/users/user.model.js";

// Authentication middleware

const verifyJWT = asyncHandler(async (req, res, next) => {

    // Get token from cookie or Authorization header
    const token =
        req.cookies?.accessToken ||
        req.headers.authorization?.replace("Bearer ", "");

    if (!token) {
        throw new ApiError(401, "Unauthorized request. Token not found");
    }

    // Verify JWT token
    const decodedToken = jwt.verify(
        token,
        process.env.ACCESS_TOKEN_SECRET
    );

    // Find user from database
    const user = await User.findById(decodedToken ?.id).select(
        "-password -refreshToken"
    );

    if (!user) {
        throw new ApiError(401, "Invalid access token");
    }

    // Attach user to request object
    req.user = user;

    next();
});


// Role-based authorization middleware
const authorizeRoles = (...allowedRoles) => {

    return (req, res, next) => {

        if (!req.user) {
            return next(new ApiError(401, "Please authenticate first"));
        }

        if (!allowedRoles.includes(req.user.role)) {
            return next(
                new ApiError(403, "You are not allowed to access this resource")
            );
        }

        next();
    };
};

export { verifyJWT, authorizeRoles };

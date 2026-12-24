
const errorHandler = (err, req, res, next) => {

    let statusCode = err.statusCode || err.status || 500;
    let message = err.message || "Internal Server Error";
    let errors = [];

    //  Mongoose validation error
    if (err.name === "ValidationError") {
        statusCode = 400;
        message = "Validation failed";

        errors = Object.values(err.errors).map((error) => ({
            field: error.path,
            message: error.message
        }));
    }

    //  Mongoose invalid ObjectId
    else if (err.name === "CastError") {
        statusCode = 400;
        message = `Invalid value for ${err.path}`;
    }

    //  MongoDB duplicate key error
    else if (err.code === 11000) {
        statusCode = 409;

        const field = Object.keys(err.keyValue || {})[0];

        message = field
            ? `${field} already exists`
            : "Duplicate entry";
    }

    //  Multer file upload errors
    else if (err.name === "MulterError") {
        statusCode = 400;

        if (err.code === "LIMIT_FILE_SIZE") {
            message = "File size exceeds the allowed limit";
        } else if (err.code === "LIMIT_FILE_COUNT") {
            message = "Too many files uploaded";
        } else if (err.code === "LIMIT_UNEXPECTED_FILE") {
            message = "Unexpected file field";
        } else {
            message = "File upload failed";
        }
    }

    //  JWT errors
    else if (err.name === "JsonWebTokenError") {
        statusCode = 401;
        message = "Invalid authentication token";
    }

    else if (err.name === "TokenExpiredError") {
        statusCode = 401;
        message = "Authentication token expired";
    }

    //  Log unexpected server errors
    if (statusCode >= 500) {
        console.error("SERVER ERROR:", {
            message: err.message,
            stack: err.stack,
            path: req.originalUrl,
            method: req.method
        });

        // Hide internal details in production
        message = "Internal Server Error";
        errors = [];
    }

    //  Final response
    return res.status(statusCode).json({
        success: false,
        message,
        errors,
        ...(process.env.NODE_ENV === "development" && statusCode >= 500
            ? { stack: err.stack }
            : {})
    });
};

export default errorHandler;

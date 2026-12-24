import express from "express";
import cors from"cors";
import cookieParser from "cookie-parser";
import errorHandler from "./src/middlewares/error.middleware.js";

const app = express();


app.use(express.json());

app.use(cors({
    origin:process.env.PORT || "http://localhost:3000",
    credentials: true
}));

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({extended:true,limit:"16kb"}));
app.use(express.static("public"));
app.use(cookieParser());

// import routes

import authRoutes from "./src/routes/auth.route.js";

// use routes
app.use("/api/v1/auth",authRoutes);



// 404 handler
app.use((req, res, next) => {
    next(new ApiError(
        404,
        `Route not found: ${req.method} ${req.originalUrl}`
    ));
});

// Global error handler - always last
app.use(errorHandler);

export{app}
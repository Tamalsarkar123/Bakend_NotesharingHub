
import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "./src/config/db.js";
import User from "./src/modules/users/user.model.js";

dotenv.config();

const seedAdmin = async () => {
    try {
      
        await connectDB();

        
        const email = (
            process.env.ADMIN_EMAIL || "admin@college.edu"
        ).trim().toLowerCase();

        const password = process.env.ADMIN_PASSWORD;

        if (!password) {
            throw new Error("ADMIN_PASSWORD is missing in .env");
        }

       
        const existingUser = await User.findOne({ email });

        if (existingUser) {

            // Admin already exists
            if (existingUser.role === "admin") {
                console.log("Admin already exists:", email);
                return;
            }

            // Promote existing user to admin
            existingUser.role = "admin";
            await existingUser.save();

            console.log("Existing user promoted to admin:", email);

        } else {

            // Create a new admin
            const newAdmin = await User.create({
                email,
                password,
                role: "admin"
            });

            console.log("New admin created:", newAdmin.email);
        }

    } catch (error) {
        console.error("Admin seeding failed:", error.message);
        process.exitCode = 1;

    } finally {
        //  Close database connection
        await mongoose.disconnect();
    }
};

seedAdmin();

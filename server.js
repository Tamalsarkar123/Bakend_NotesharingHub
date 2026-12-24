import dotenv from "dotenv";
dotenv.config();
import connectDB from "./src/config/db.js";
import { app } from "./app.js";




const startServer = async () => {
    try {
        await connectDB();

        app.listen(process.env.PORT || 3000, () => {
            console.log(`Server running on port ${process.env.PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();

export{app}
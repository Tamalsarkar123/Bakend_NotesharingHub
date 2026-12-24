import { cloudinary } from "../config/cloudinary.js";
import fs from "fs";

const uploadOnCloudinary = async (
    localFilePath,
    resourceType = "raw"
) => {
    try {
        if (!localFilePath) {
            console.log("Local file path is missing");
            return null;
        }

        const response = await cloudinary.uploader.upload(
            localFilePath,
            {
                resource_type: resourceType,
                folder: "NoteSharingApp/notes",
                access_mode: "public"
            }
        );

        console.log("Cloudinary upload successful:", response.public_id);

        // Delete local temporary file
        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
            console.log("Temporary file deleted:", localFilePath);
        }

        return response;

    } catch (error) {
        console.error("Cloudinary upload failed:", error.message);

        // Delete local file if upload fails
        if (localFilePath && fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
        }

        return null;
    }
};


const deleteFromCloudinary = async (
    publicId,
    resourceType = "raw"
) => {
    try {
        if (!publicId) {
            return {
                success: false,
                message: "Cloudinary public ID is required"
            };
        }

        const response = await cloudinary.uploader.destroy(
            publicId,
            {
                resource_type: resourceType
            }
        );

        if (
            response.result === "ok" ||
            response.result === "not found"
        ) {
            return {
                success: true,
                message: "Cloudinary file deletion completed",
                result: response
            };
        }

        return {
            success: false,
            message: "Cloudinary file deletion failed",
            result: response
        };

    } catch (error) {
        console.error("Cloudinary delete failed:", error.message);

        return {
            success: false,
            message: "Failed to delete Cloudinary file",
            error: error.message
        };
    }
};

export {
    uploadOnCloudinary,
    deleteFromCloudinary
};
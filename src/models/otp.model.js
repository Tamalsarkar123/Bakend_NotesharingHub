import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        purpose: {
            type: String,
            enum: ["registration", "password-reset"],
            required: true
        },

        otpHash: {
            type: String,
            required: true
        },

        expiresAt: {
            type: Date,
            required: true,
            index: { expires: 0 }
        },

        attempts: {
            type: Number,
            default: 0
        },

        lastSentAt: {
            type: Date,
            default: Date.now
        }
    },
    { timestamps: true }
);

// One OTP per user per purpose
otpSchema.index(
    { user: 1, purpose: 1 },
    { unique: true }
);

const OTP = mongoose.model("OTP", otpSchema);

export default OTP;
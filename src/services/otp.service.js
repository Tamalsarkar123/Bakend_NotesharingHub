import OTP from "./otp.model.js";
import hashOTP from "../../utils/hashOTP.js";
import ApiError from "../../utils/ApiError.js";

const verifyOTP = async ({ userId, otp, purpose, session }) => {

    // 1. Find OTP using user and purpose
    const otpRecord = await OTP.findOne({
        user: userId,
        purpose
    }).session(session || null);

    if (!otpRecord) {
        throw new ApiError(400, "OTP not found. Please request a new OTP");
    }

    // 2. Check expiry
    if (otpRecord.expiresAt <= new Date()) {
        await OTP.deleteOne({ _id: otpRecord._id });
        throw new ApiError(400, "OTP has expired");
    }

    // 3. Check attempts
    if (otpRecord.attempts >= 5) {
        await OTP.deleteOne({ _id: otpRecord._id });
        throw new ApiError(429, "Maximum OTP attempts exceeded");
    }

    // 4. Compare OTP hash
    const submittedHash = hashOTP(String(otp));

    if (submittedHash !== otpRecord.otpHash) {

        otpRecord.attempts += 1;

        await otpRecord.save({ session });

        throw new ApiError(400, "Invalid OTP");
    }

    // 5. Delete OTP after successful verification
    await OTP.deleteOne(
        { _id: otpRecord._id },
        session ? { session } : {}
    );

    return true;
};

export default verifyOTP;
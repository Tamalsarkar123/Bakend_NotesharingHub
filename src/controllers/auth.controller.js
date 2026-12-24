import mongoose from "mongoose";

import User from "../models/user.model.js";
import Student from "../models/student.model.js";
import OTP from "../models/otp.model.js";

import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import generateOTP from "../../utils/generateOTP.js";
import hashOTP from "../../utils/hashOTP.js";
import sendEmail from "../../services/email.service.js";
import verifyOTP from "../services/otp.service.js";
import { generateAccessToken, generateRefreshToken } from "../utils/generateToken.js";


const generateAcessTokenAndRefereshTokens = async (userId) => {

    try {

        const user = await User.findById(userId)   // return document
        if (!user) {
            throw new ApiError(404, "User not found");
        }
        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);

        user.refreshToken = refreshToken
        await user.save({ validateBeforeSave: false })

        return { accessToken, refreshToken }


    } catch (error) {

        throw new ApiError(500, "something went wrong while generating referesh and access token")
    }

}


export const register = asyncHandler(async (req, res) => {

    const {
        name,
        email,
        password,
        rollNumber,
        course,
        semester,
        passingYear
    } = req.body;


    if (
        !name ||
        !email ||
        !password ||
        !rollNumber ||
        !course ||
        semester === undefined ||
        semester === null ||
        passingYear === undefined ||
        passingYear === null
    ) {
        throw new ApiError(400, "All required fields must be provided");
    }


    if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string" ||
        typeof rollNumber !== "string" ||
        typeof course !== "string"
    ) {
        throw new ApiError(400, "Invalid input data");
    }


    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedRollNumber = rollNumber.trim();
    const normalizedCourse = course.trim();


    if (!normalizedName || !normalizedEmail || !normalizedCourse) {
        throw new ApiError(400, "Name, email and course cannot be empty");
    }



    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
        throw new ApiError(400, "Please provide a valid email address");
    }


    // exactly 11 digits

    if (!/^\d{11}$/.test(normalizedRollNumber)) {
        throw new ApiError(400, "Roll number must contain exactly 11 digits");
    }


    // Validate passing year: exactly 4 digits

    if (!/^\d{4}$/.test(String(passingYear).trim())) {
        throw new ApiError(400, "Passing year must contain exactly 4 digits");
    }

    const numericPassingYear = Number(passingYear);


    //  Validate semester

    const numericSemester = Number(semester);

    if (
        !Number.isInteger(numericSemester) ||
        numericSemester < 1 ||
        numericSemester > 8
    ) {
        throw new ApiError(400, "Semester must be between 1 and 8");
    }


    // Validate password

    if (password.length == 8) {
        throw new ApiError(400, "Password must contain 8 characters");
    }


    //  Check existing email and roll number in parallel

    const [existingUser, existingStudent] = await Promise.all([
        User.findOne({ email: normalizedEmail }),
        Student.findOne({ rollNumber: normalizedRollNumber })
    ]);

    if (existingUser) {
        throw new ApiError(409, "Email is already registered");
    }

    if (existingStudent) {
        throw new ApiError(409, "Roll number is already registered");
    }


    //  Generate OTP and its expiry

    const otp = generateOTP();

    const otpHash = hashOTP(otp);

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);


    //  Start MongoDB transaction

    const session = await mongoose.startSession();

    try {

        await session.withTransaction(async () => {

            // Create User first

            const [user] = await User.create(
                [{
                    email: normalizedEmail,
                    password,
                    role: "student",
                    isVerified: false
                }],
                { session }
            );


            // Create Student using User ID

            await Student.create(
                [{
                    user: user._id,
                    name: normalizedName,
                    rollNumber: normalizedRollNumber,
                    course: normalizedCourse,
                    semester: numericSemester,
                    passingYear: numericPassingYear
                }],
                { session }
            );


            // Create registration OTP

            await OTP.create(
                [{
                    user: user._id,
                    otpHash,
                    expiresAt,
                    attempts: 0,
                    lastSentAt: new Date()
                }],
                { session }
            );

        });

    } finally {
        await session.endSession();
    }


    //  Send verification email after transaction succeeds

    try {

        await sendEmail({
            to: normalizedEmail,
            subject: "Verify Your Email - Note Sharing App",
            title: "Email Verification",
            greeting: `Hello ${normalizedName},`,
            message: "Thank you for registering. Use the OTP below to verify your email address.",
            otp,
            expiryMinutes: 5
        });

    } catch (mailError) {

        console.error("Registration email failed:", mailError);

        return res.status(201).json(
            new ApiResponse(
                201,
                { email: normalizedEmail },
                "Registration successful, but verification email could not be sent. Please request a new OTP."
            )
        );
    }


    //  Send success response

    return res.status(201).json(
        new ApiResponse(
            201,
            { email: normalizedEmail },
            "Registration successful. OTP sent to your email."
        )
    );

});

export const verifyRegistrationOTP = asyncHandler(async (req, res) => {

    const { email, otp } = req.body;

    if (!email || !otp) {
        throw new ApiError(400, "Email and OTP are required");
    }

    if (!/^\d{6}$/.test(String(otp))) {
        throw new ApiError(400, "OTP must contain exactly 6 digits");
    }

    const user = await User.findOne({
        email: email.trim().toLowerCase()
    });

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    if (user.isVerified) {
        throw new ApiError(400, "Email is already verified");
    }

    // Reusable OTP verification
    await verifyOTP({
        userId: user._id,
        otp,
        purpose: "registration"
    });

    user.isVerified = true;
    await user.save();

    return res.status(200).json(
        new ApiResponse(
            200,
            { isVerified: true },
            "Email verified successfully"
        )
    );
});


export const loginUser = asyncHandler(async (req, res) => {

    const { email, password } = req.body;
    
    if (!email || !password) {
        throw new ApiError(400, "Email and password are required");
    }

    const user = await User.findOne({
        email: email.trim().toLowerCase()
    }).select("+password");

    if (!user) {
        throw new ApiError(404, "user does not exist ");
    }


    const isPasswordValid = await user.isPasswordCorrect(password);

    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid  password");
    }


    if (!user.isVerified) {
        throw new ApiError(403, "Please verify your email first");
    }

  
    const { accessToken, refreshToken } =
        await generateAcessTokenAndRefereshTokens(user._id);

    const loggedInUser= await User.findById(user._id).select("- password - refreshToken");

    

    // Cookie options
    const cookieOptions = {
        httpOnly: true,
        secure: true
        
    };

  
    //  Return response
    return res
    .status(200)
    .cookie("accessToken",accessToken,cookieOptions)
    .cookie("refreshToken",refreshToken,cookieOptions)
    .json(
        new ApiResponse(
            200,
            {
               user: loggedInUser, accessToken, refreshToken
            },
            "Login successfull"
        )
    );
});


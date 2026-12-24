import { Router } from "express";
import { loginUser, register, verifyRegistrationOTP,  } from "../controllers/auth.controller.js";

const router=Router();

router.post("/register",register);
router.post("/verify-otp",verifyRegistrationOTP);
router.post("/login",loginUser);



export {router};
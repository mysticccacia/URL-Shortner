import express from "express";
import { getUserDetails, register, signIn, signOut } from "../controllers/auth-controller.js";
import { authMiddleware } from "../middleware/authMiddleware.js";


const router = express.Router();

// Register new user
router.post("/register", register);

// Login user
router.post("/login", signIn);

// Logout user
router.post("/logout", signOut);
router.get("/me",authMiddleware,getUserDetails);

export default router;

import express from "express";

import { authMiddleware } from "../middleware/authMiddleware.js";
import { deleteUrl, fetchUserUrls, getUrlAnalytics, redirectToOriginal, shortenUrl } from "../controllers/url-controller.js";


const router = express.Router();

// Protected routes
router.get("/my-urls", authMiddleware, fetchUserUrls);
router.post("/shorten", authMiddleware, shortenUrl);
router.get("/:shortId/stats", authMiddleware, getUrlAnalytics);

// Public redirect route (must be before protected ones)
router.get("/:shortId", redirectToOriginal);
router.delete("/:shortId", authMiddleware, deleteUrl); 
export default router;

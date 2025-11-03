import { nanoid } from "nanoid";
import Url from "../models/Urls.js";

/**
 * @desc Shorten a long URL for logged-in user
 * @route POST /api/url/shorten
 * @access Private
 */
export const shortenUrl = async (req, res) => {
  try {
    const { originalUrl } = req.body;
    const userId = req.user?._id;

    if (!originalUrl) {
      return res.status(400).json({ message: "Original URL is required" });
    }

    // Check if URL already exists for this user
    const existingUrl = await Url.findOne({ originalUrl, user: userId });
    if (existingUrl) {
      return res.status(200).json({
        message: "Short URL already exists",
        shortUrl: `${req.protocol}://${req.get("host")}/api/url/${existingUrl.shortId}`,
        clicks: existingUrl.clicks,
      });
    }

    // Generate a unique short ID
    let shortId;
    let isUnique = false;
    while (!isUnique) {
      shortId = nanoid(6);
      const exists = await Url.findOne({ shortId });
      if (!exists) isUnique = true;
    }

    // Construct short URL properly
    const shortUrl = `${req.protocol}://${req.get("host")}/api/url/${shortId}`;

    // Save the new short URL
    const newUrl = await Url.create({
      user: userId,
      originalUrl,
      shortId,
      shortUrl,
      clicks: 0,
    });
    await newUrl.save();
    return res.status(201).json({
      message: "Short URL created successfully",
      shortUrl,
      data: newUrl,
    });
  } catch (error) {
    console.error("Error creating short URL:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

/**
 * @desc Redirect short URL to original URL
 * @route GET /:shortId
 * @access Public
 */
export const redirectToOriginal = async (req, res) => {
  try {
    const { shortId } = req.params;
    const urlDoc = await Url.findOne({ shortId });

    if (!urlDoc) {
      return res.status(404).json({ message: "Short URL not found" });
    }

    // Increment click count
    urlDoc.clicks += 1;
    urlDoc.lastAccessed = new Date();
    urlDoc.clickHistory.push({ clickedAt: new Date() });
    await urlDoc.save();

    return res.redirect(urlDoc.originalUrl);
  } catch (error) {
    console.error("Error redirecting short URL:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

/**
 * @desc Get all URLs created by the logged-in user
 * @route GET /api/url/my-urls
 * @access Private
 */
export const fetchUserUrls = async (req, res) => {
  try {
    const userId = req.user._id;
    const urls = await Url.find({ user: userId }).sort({ createdAt: -1 });

    return res.status(200).json({
      count: urls.length,
      urls: urls.map((url) => ({
        originalUrl: url.originalUrl,
        shortUrl: `${req.protocol}://${req.get("host")}/api/url/${url.shortId}`,
        clicks: url.clicks,
        createdAt: url.createdAt,
        lastAccessed: url.lastAccessed,
      })),
    });
  } catch (error) {
    console.error("Error fetching user URLs:", error);
    return res.status(500).json({ message: "Failed to fetch user URLs" });
  }
};

// controllers/urlController.js
export const getUrlAnalytics = async (req, res) => {
  try {
    const { shortId } = req.params;
    const urlDoc = await Url.findOne({ shortId, user: req.user._id });

    if (!urlDoc) return res.status(404).json({ message: "URL not found" });

    res.status(200).json({
      shortUrl: `${req.protocol}://${req.get("host")}/api/url/${shortId}`,
      originalUrl: urlDoc.originalUrl,
      clicks: urlDoc.clicks,
      clickHistory: urlDoc.clickHistory,
      lastAccessed: urlDoc.lastAccessed,
    });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    res.status(500).json({ message: "Server error" });
  }
};



export const deleteUrl = async (req, res) => {
  try {
    const { shortId } = req.params;
    const userId = req.user?._id;

    // Check if URL exists and belongs to this user
    const urlDoc = await Url.findOne({ shortId, user: userId });

    if (!urlDoc) {
      return res.status(404).json({ message: "URL not found or unauthorized" });
    }

    await Url.deleteOne({ _id: urlDoc._id });

    return res.status(200).json({ message: "URL deleted successfully" });
  } catch (error) {
    console.error("Error deleting URL:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

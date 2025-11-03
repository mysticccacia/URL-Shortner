import React, { createContext, useContext, useState } from "react";
// your configured Axios instance
import { toast } from "react-hot-toast";
import API from "../utils/axiosInstance";

const UrlContext = createContext();

export const UrlProvider = ({ children }) => {
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(false);

  // 🔗 Shorten a new URL
  const shortenUrl = async (originalUrl) => {
    try {
      setLoading(true);
      const res = await API.post("/url/shorten", { originalUrl });
      toast.success(res.data.message);
      // Add the new one to the top
      setUrls((prev) => [res.data.data, ...prev]);
      return res.data;
    } catch (error) {
      console.error("Error shortening URL:", error);
      toast.error(error.response?.data?.message || "Failed to shorten URL");
    } finally {
      setLoading(false);
    }
  };

  // 📋 Fetch user's URLs
  const fetchUserUrls = async () => {
    try {
      setLoading(true);
      const res = await API.get("/url/my-urls");
      setUrls(res.data.urls || []);
    } catch (error) {
      console.error("Error fetching user URLs:", error);
      toast.error(error.response?.data?.message || "Failed to fetch URLs");
    } finally {
      setLoading(false);
    }
  };

  return (
    <UrlContext.Provider value={{ urls, shortenUrl, fetchUserUrls, loading }}>
      {children}
    </UrlContext.Provider>
  );
};

export const useUrl = () => useContext(UrlContext);

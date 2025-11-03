import React, { useEffect, useState } from "react";
import { useUrl } from "../context/UrlContext";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import API from "../utils/axiosInstance";
import Navbar from "../components/Navbar";

const UrlDashboard = () => {
  const { urls, shortenUrl, fetchUserUrls, loading } = useUrl();
  const [originalUrl, setOriginalUrl] = useState("");
  const [selectedUrl, setSelectedUrl] = useState(null);
  const [analytics, setAnalytics] = useState([]);

  // Fetch all URLs on mount
  useEffect(() => {
    fetchUserUrls();
  }, []);


  // Handle shorten URL form
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!originalUrl.trim()) return;
    await shortenUrl(originalUrl);
    await fetchUserUrls();
    setOriginalUrl("");
  };

  // Fetch analytics by shortId
  const fetchAnalytics = async (shortId) => {
    try {
      const res = await API.get(`/url/${shortId}/stats`);
      if (!res.statusText == "OK") throw new Error("Failed to fetch analytics");
      const data = await res.data;

      setSelectedUrl(data.originalUrl || "Unknown URL");

      if (!data.clickHistory || data.clickHistory.length === 0) {
        setAnalytics([]);
        return;
      }

      // Convert clickHistory timestamps to chart data
      const chartData = data.clickHistory.map((c) => ({
        date: new Date(c.clickedAt).toLocaleDateString(),
        clicks: 1,
      }));

      // Group clicks by date
      const grouped = chartData.reduce((acc, cur) => {
        acc[cur.date] = (acc[cur.date] || 0) + 1;
        return acc;
      }, {});

      // Final formatted data for recharts
      const formattedData = Object.entries(grouped).map(([date, clicks]) => ({
        date,
        clicks,
      }));

      setAnalytics(formattedData);
    } catch (err) {
      console.error("Error fetching analytics:", err);
      setAnalytics([]);
    }
    await fetchUserUrls();
  };

  //delete
  const handleDelete = async (shortId) => {
    try {
      await API.delete(`/url/${shortId}`);
      await fetchUserUrls(); // Refresh list after delete
    } catch (err) {
      console.error("Error deleting URL:", err);
    }
  };

  return (

   <>
   <Navbar/>
    <div className="min-h-screen flex flex-col items-center bg-gray-700 text-white p-6">
      <h1 className="text-3xl font-bold mb-6">🔗 URL Shortener Dashboard</h1>

      {/* Shorten Form */}
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-gray-800 rounded-2xl p-5 shadow-md"
      >
        <label className="block mb-2 text-sm  font-semibold text-gray-200">
          Enter your long URL:
        </label>
        <input
          type="url"
          value={originalUrl}
          onChange={(e) => setOriginalUrl(e.target.value)}
          placeholder="https://example.com/very-long-link"
          required
          className="w-full  p-2 rounded-md text-white outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="mt-4 bg-blue-600 hover:bg-blue-700 w-full py-2 rounded-md font-semibold"
        >
          {loading ? "Processing..." : "Shorten URL"}
        </button>
      </form>

      {/* URL List */}
      <div className="mt-10 w-full max-w-3xl">
        <h2 className="text-xl font-semibold mb-4">Your Shortened URLs</h2>

        {urls.length === 0 ? (
          <p className="text-gray-400">No URLs found.</p>
        ) : (
          <div className="grid gap-4">
            {urls.map((url, i) => (
              <div
                key={i}
                className="bg-gray-800 p-4 rounded-lg shadow-md flex flex-col gap-2"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <a
                      href={url.originalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 break-all"
                    >
                      {url.originalUrl}
                    </a>
                    <p className="text-sm text-gray-400 mt-1">
                      Short:{" "}
                      <a
                        href={url?.shortUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-green-400"
                      >
                        {url?.shortUrl}
                      </a>
                    </p>
                  </div>

                 
                </div>

                <p className="text-xs text-gray-500">
                  Clicks: {url.clicks || 0} | Last Accessed:{" "}
                  {url.lastAccessed
                    ? new Date(url.lastAccessed).toLocaleString()
                    : "Never"}
                </p>

                <div className="flex gap-3 mt-2">
                    {/* view stat */}
                    <button
                    onClick={() => {
                      const shortId = url.shortUrl.split("/").pop();
                      fetchAnalytics(shortId);
                    }}
                    className="bg-indigo-600 hover:bg-indigo-700 px-3 py-1 rounded-md text-sm"
                  >
                    View Stats
                  </button>
                  {/* delete button */}
                  <button
                    onClick={() => handleDelete(url.shortUrl.split("/").pop())}
                    className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded-md text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Analytics Chart */}
      {selectedUrl && (
        <div className="mt-12 w-full max-w-2xl bg-gray-800 p-6 rounded-2xl shadow-md">
          <h3 className="text-lg font-semibold mb-4">
            📈 Click Analytics for {selectedUrl}
          </h3>

          {analytics.length === 0 ? (
            <p className="text-gray-400">No click data available yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="clicks" stroke="#4ade80" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      )}
    </div>
   </>
  );
};

export default UrlDashboard;

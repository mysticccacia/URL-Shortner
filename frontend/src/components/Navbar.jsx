import React from "react";
import { useAuth } from "../context/AuthContext"; // adjust path if needed
import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const { user, logout } = useAuth(); // from your context
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login"); // redirect after logout
  };

  return (
    <nav className="bg-gray-800 text-white shadow-lg p-4 flex justify-between items-center">
      {/* Brand / Logo */}
      <div className="text-xl font-bold cursor-pointer" onClick={() => navigate("/")}>
        MyApp
      </div>

      {/* Welcome message */}
      <div className="flex items-center space-x-4">
        {user && (
          <span className="text-sm md:text-base">
            Welcome, <span className="font-semibold text-blue-400">{user.fullName}</span> 👋
          </span>
        )}

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg transition duration-200"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;

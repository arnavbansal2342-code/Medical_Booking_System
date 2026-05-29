// src/components/common/Navbar.js

import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

const Navbar = () => {
  const { isLoggedIn, user, logout, isDoctor, isPatient, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully!");
    navigate("/");
  };

  const isActive = (path) => location.pathname === path ? "nav-link active" : "nav-link";

  return (
    <nav className="navbar">
      {/* Brand Logo */}
      <Link to="/" className="navbar-brand">
        🏥 <span>MediBook</span>
      </Link>

      {/* Navigation Links */}
      <ul className="navbar-nav">
        <li><Link to="/" className={isActive("/")}>Home</Link></li>
        <li><Link to="/doctors" className={isActive("/doctors")}>Find Doctors</Link></li>

        {/* Patient links */}
        {isLoggedIn && isPatient && (
          <li><Link to="/patient/appointments" className={isActive("/patient/appointments")}>My Appointments</Link></li>
        )}

        {/* Doctor links */}
        {isLoggedIn && isDoctor && (
          <li><Link to="/doctor/dashboard" className={isActive("/doctor/dashboard")}>Dashboard</Link></li>
        )}

        {/* Admin links */}
        {isLoggedIn && isAdmin && (
          <li><Link to="/admin/dashboard" className={isActive("/admin/dashboard")}>Admin</Link></li>
        )}

        {/* Auth buttons */}
        {!isLoggedIn ? (
          <>
            <li><Link to="/login" className="btn btn-outline btn-sm">Login</Link></li>
            <li><Link to="/register" className="btn btn-primary btn-sm">Register</Link></li>
          </>
        ) : (
          <>
            <li style={{ padding: "8px 12px", fontSize: "0.85rem", color: "var(--text-mid)", fontWeight: 600 }}>
              👋 {user?.name?.split(" ")[0]}
            </li>
            <li>
              <button className="btn btn-danger btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;

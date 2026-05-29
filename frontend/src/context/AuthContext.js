// src/context/AuthContext.js
// Global authentication state using React Context API
// Wraps the entire app so any component can access auth state

import React, { createContext, useState, useContext, useEffect } from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // Initialize state from localStorage (persist login across page refreshes)
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState(() => localStorage.getItem("token") || null);
  const [loading, setLoading] = useState(false);

  // ─── Login ────────────────────────────────────────────────────────────────
  // Called after successful API login
  // Saves token and user to both state AND localStorage
  const login = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    localStorage.setItem("token", userToken);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  // ─── Logout ───────────────────────────────────────────────────────────────
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  // ─── Auth Checks ──────────────────────────────────────────────────────────
  const isLoggedIn = !!user && !!token;
  const isPatient = user?.role === "patient";
  const isDoctor = user?.role === "doctor";
  const isAdmin = user?.role === "admin";

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      setLoading,
      login,
      logout,
      isLoggedIn,
      isPatient,
      isDoctor,
      isAdmin,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook for easy access in components
// Usage: const { user, login, logout } = useAuth();
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

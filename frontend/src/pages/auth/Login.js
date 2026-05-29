// src/pages/auth/Login.js

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { loginUser, loginDoctor } from "../../utils/api";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loginType, setLoginType] = useState("patient"); // "patient" or "doctor"
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      return toast.error("Please fill in all fields");
    }

    setLoading(true);
    try {
      // Call different endpoints based on login type
      const res = loginType === "doctor"
        ? await loginDoctor(formData)
        : await loginUser(formData);

      // Save user data and token to context + localStorage
      login(res.data.user, res.data.token);
      toast.success(res.data.message);

      // Redirect based on role
      const role = res.data.user.role;
      if (role === "doctor") navigate("/doctor/dashboard");
      else if (role === "admin") navigate("/admin/dashboard");
      else navigate("/patient/appointments");

    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <h2>🏥 MediBook</h2>
          <p>Login to your account</p>
        </div>

        {/* Login Type Toggle */}
        <div style={{ display: "flex", gap: 8, marginBottom: 24, background: "#f1f5f9", padding: 4, borderRadius: 8 }}>
          {["patient", "doctor"].map((type) => (
            <button
              key={type}
              onClick={() => setLoginType(type)}
              style={{
                flex: 1, padding: "8px", border: "none", borderRadius: 6, cursor: "pointer",
                fontWeight: 700, fontSize: "0.9rem", fontFamily: "inherit",
                background: loginType === type ? "var(--primary)" : "transparent",
                color: loginType === type ? "white" : "var(--text-mid)",
                transition: "all 0.2s",
              }}
            >
              {type === "patient" ? "👤 Patient" : "👨‍⚕️ Doctor"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              name="email"
              className="form-control"
              placeholder="your@email.com"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              className="form-control"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: 8 }} disabled={loading}>
            {loading ? "Logging in..." : `Login as ${loginType === "doctor" ? "Doctor" : "Patient"}`}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: 20, color: "var(--text-mid)", fontSize: "0.9rem" }}>
          Don't have an account?{" "}
          <Link to="/register" style={{ color: "var(--primary)", fontWeight: 700 }}>Register here</Link>
        </p>

        {loginType === "doctor" && (
          <p style={{ textAlign: "center", marginTop: 8, color: "var(--text-mid)", fontSize: "0.85rem" }}>
            New doctor?{" "}
            <Link to="/doctor/register" style={{ color: "var(--primary)", fontWeight: 700 }}>Apply to join</Link>
          </p>
        )}

        {/* Demo credentials hint */}
        <div style={{ marginTop: 20, background: "#f0fdf4", padding: 12, borderRadius: 8, fontSize: "0.8rem", color: "var(--text-mid)" }}>
          <strong>Demo:</strong> Register a new account to test the system
        </div>
      </div>
    </div>
  );
};

export default Login;

// middleware/authMiddleware.js
// Protects routes by verifying JWT tokens
// Role-based access: patient, doctor, admin

const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Doctor = require("../models/Doctor");

// ─── Verify JWT Token ────────────────────────────────────────────────────────
// This middleware runs BEFORE protected route handlers
// It checks the Authorization header for a valid Bearer token
const protect = async (req, res, next) => {
  let token;

  // JWT is sent as: Authorization: Bearer <token>
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // Extract token (remove "Bearer " prefix)
      token = req.headers.authorization.split(" ")[1];

      // Verify the token with our secret key
      // If invalid or expired, this throws an error
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Attach user/doctor to request object for use in route handlers
      // decoded.id comes from when we signed the token during login
      if (decoded.role === "doctor") {
        req.user = await Doctor.findById(decoded.id).select("-password");
      } else {
        req.user = await User.findById(decoded.id).select("-password");
      }

      if (!req.user) {
        return res.status(401).json({ message: "User not found", success: false });
      }

      next(); // User is authenticated, proceed to route handler
    } catch (error) {
      return res.status(401).json({
        message: "Not authorized, token failed",
        success: false,
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      message: "Not authorized, no token",
      success: false,
    });
  }
};

// ─── Role-Based Access Control ───────────────────────────────────────────────
// Usage: router.get('/admin-only', protect, requireRole('admin'), handler)

const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Required role: ${roles.join(" or ")}`,
        success: false,
      });
    }
    next();
  };
};

module.exports = { protect, requireRole };

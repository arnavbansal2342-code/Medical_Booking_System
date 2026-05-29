// routes/authRoutes.js

const express = require("express");
const router = express.Router();
const {
  registerUser,
  loginUser,
  registerDoctor,
  loginDoctor,
  getMe,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

// Patient auth
router.post("/register", registerUser);
router.post("/login", loginUser);

// Doctor auth
router.post("/doctor/register", registerDoctor);
router.post("/doctor/login", loginDoctor);

// Get logged-in user info (requires valid token)
router.get("/me", protect, getMe);

module.exports = router;

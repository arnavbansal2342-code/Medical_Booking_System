// controllers/authController.js
// Handles registration and login for patients, doctors, and admin

const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Doctor = require("../models/Doctor");

// ─── Generate JWT Token ───────────────────────────────────────────────────────
// We sign the token with user's ID and role
// The frontend stores this and sends it with every protected request
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "7d",
  });
};

// ─── PATIENT REGISTRATION ─────────────────────────────────────────────────────
// POST /api/auth/register
const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        message: "User already exists with this email",
        success: false,
      });
    }

    // Create user — password gets hashed automatically via pre-save hook
    const user = await User.create({ name, email, password, phone });

    // Return token so user is instantly logged in after registration
    const token = generateToken(user._id, user.role);

    res.status(201).json({
      success: true,
      message: "Registration successful!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

// ─── PATIENT / ADMIN LOGIN ────────────────────────────────────────────────────
// POST /api/auth/login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user and explicitly select password (hidden by default)
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
        success: false,
      });
    }

    // Compare entered password with hashed password in DB
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
        success: false,
      });
    }

    const token = generateToken(user._id, user.role);

    res.json({
      success: true,
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

// ─── DOCTOR REGISTRATION ──────────────────────────────────────────────────────
// POST /api/auth/doctor/register
const registerDoctor = async (req, res) => {
  try {
    const { doctorName, email, password, phone, specialization, experience, fees, about, address } = req.body;

    const doctorExists = await Doctor.findOne({ email });
    if (doctorExists) {
      return res.status(400).json({
        message: "Doctor already registered with this email",
        success: false,
      });
    }

    const doctor = await Doctor.create({
      doctorName,
      email,
      password,
      phone,
      specialization,
      experience,
      fees,
      about,
      address,
    });

    const token = generateToken(doctor._id, doctor.role);

    res.status(201).json({
      success: true,
      message: "Doctor registered successfully!",
      token,
      user: {
        id: doctor._id,
        name: doctor.doctorName,
        email: doctor.email,
        phone: doctor.phone,
        role: doctor.role,
        specialization: doctor.specialization,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

// ─── DOCTOR LOGIN ─────────────────────────────────────────────────────────────
// POST /api/auth/doctor/login
const loginDoctor = async (req, res) => {
  try {
    const { email, password } = req.body;

    const doctor = await Doctor.findOne({ email }).select("+password");
    if (!doctor) {
      return res.status(401).json({
        message: "Invalid email or password",
        success: false,
      });
    }

    const isMatch = await doctor.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
        success: false,
      });
    }

    const token = generateToken(doctor._id, doctor.role);

    res.json({
      success: true,
      message: "Login successful!",
      token,
      user: {
        id: doctor._id,
        name: doctor.doctorName,
        email: doctor.email,
        phone: doctor.phone,
        role: doctor.role,
        specialization: doctor.specialization,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

// ─── GET CURRENT USER ─────────────────────────────────────────────────────────
// GET /api/auth/me  (protected route)
const getMe = async (req, res) => {
  // req.user is set by the protect middleware
  res.json({ success: true, user: req.user });
};

module.exports = { registerUser, loginUser, registerDoctor, loginDoctor, getMe };

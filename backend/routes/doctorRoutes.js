// routes/doctorRoutes.js

const express = require("express");
const router = express.Router();
const {
  getAllDoctors,
  getDoctorById,
  updateDoctorProfile,
  getDoctorAppointments,
  updateAppointmentStatus,
  getDoctorNotifications,
} = require("../controllers/doctorController");
const { protect, requireRole } = require("../middleware/authMiddleware");

// Public routes
router.get("/", getAllDoctors);
router.get("/:id", getDoctorById);

// Doctor-only protected routes
router.put("/profile/update", protect, requireRole("doctor"), updateDoctorProfile);
router.get("/dashboard/appointments", protect, requireRole("doctor"), getDoctorAppointments);
router.put("/appointments/:id/status", protect, requireRole("doctor"), updateAppointmentStatus);
router.get("/dashboard/notifications", protect, requireRole("doctor"), getDoctorNotifications);

module.exports = router;

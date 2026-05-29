// routes/appointmentRoutes.js

const express = require("express");
const router = express.Router();
const {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  getAllAppointments,
} = require("../controllers/appointmentController");
const { protect, requireRole } = require("../middleware/authMiddleware");

// Patient routes
router.post("/", protect, requireRole("patient"), bookAppointment);
router.get("/my", protect, requireRole("patient"), getMyAppointments);
router.delete("/:id", protect, requireRole("patient"), cancelAppointment);

// Admin route
router.get("/", protect, requireRole("admin"), getAllAppointments);

module.exports = router;

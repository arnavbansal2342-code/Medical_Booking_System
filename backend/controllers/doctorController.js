// controllers/doctorController.js
// Handles doctor listing, profile, and doctor-dashboard features

const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");

// ─── GET ALL DOCTORS ──────────────────────────────────────────────────────────
// GET /api/doctors
// Public route — anyone can browse doctors
const getAllDoctors = async (req, res) => {
  try {
    const { specialization, search } = req.query;

    // Build query object for filtering
    let query = { status: "approved" };

    // Filter by specialization if provided
    if (specialization) {
      query.specialization = { $regex: specialization, $options: "i" };
    }

    // Search by name or specialization
    if (search) {
      query.$or = [
        { doctorName: { $regex: search, $options: "i" } },
        { specialization: { $regex: search, $options: "i" } },
      ];
    }

    const doctors = await Doctor.find(query).select("-password -notifications");
    res.json({ success: true, doctors });
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

// ─── GET SINGLE DOCTOR ────────────────────────────────────────────────────────
// GET /api/doctors/:id
const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).select("-password -notifications");
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found", success: false });
    }
    res.json({ success: true, doctor });
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

// ─── UPDATE DOCTOR PROFILE ────────────────────────────────────────────────────
// PUT /api/doctors/profile  (doctor only)
const updateDoctorProfile = async (req, res) => {
  try {
    const { doctorName, phone, specialization, experience, fees, timings, availableDays, about, address, image } = req.body;

    const doctor = await Doctor.findByIdAndUpdate(
      req.user._id,
      { doctorName, phone, specialization, experience, fees, timings, availableDays, about, address, image },
      { new: true, runValidators: true }
    ).select("-password");

    res.json({ success: true, message: "Profile updated successfully!", doctor });
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

// ─── GET DOCTOR'S APPOINTMENTS ────────────────────────────────────────────────
// GET /api/doctors/appointments  (doctor only)
const getDoctorAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ doctorId: req.user._id })
      .sort({ createdAt: -1 }); // Newest first

    res.json({ success: true, appointments });
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

// ─── APPROVE / DECLINE APPOINTMENT ───────────────────────────────────────────
// PUT /api/doctors/appointments/:id/status  (doctor only)
const updateAppointmentStatus = async (req, res) => {
  try {
    const { status, doctorRemarks } = req.body;

    // Validate status value
    if (!["approved", "declined"].includes(status)) {
      return res.status(400).json({ message: "Invalid status", success: false });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found", success: false });
    }

    // Ensure doctor can only update their own appointments
    if (appointment.doctorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized", success: false });
    }

    appointment.status = status;
    appointment.doctorRemarks = doctorRemarks || "";
    await appointment.save();

    res.json({
      success: true,
      message: `Appointment ${status} successfully!`,
      appointment,
    });
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

// ─── GET DOCTOR NOTIFICATIONS ─────────────────────────────────────────────────
// GET /api/doctors/notifications
const getDoctorNotifications = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.user._id);
    res.json({ success: true, notifications: doctor.notifications });
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

module.exports = {
  getAllDoctors,
  getDoctorById,
  updateDoctorProfile,
  getDoctorAppointments,
  updateAppointmentStatus,
  getDoctorNotifications,
};

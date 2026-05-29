// controllers/appointmentController.js
// Handles booking, viewing, and canceling appointments

const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");

// ─── BOOK APPOINTMENT ─────────────────────────────────────────────────────────
// POST /api/appointments  (patient only)
const bookAppointment = async (req, res) => {
  try {
    const { doctorId, appointmentDate, appointmentTime, symptoms } = req.body;

    // Get doctor details for denormalized storage
    // (Storing names directly avoids extra DB lookups later)
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found", success: false });
    }

    // Check if this time slot is already booked
    const existingAppointment = await Appointment.findOne({
      doctorId,
      appointmentDate,
      appointmentTime,
      status: { $ne: "declined" }, // Allow rebooking declined slots
    });

    if (existingAppointment) {
      return res.status(400).json({
        message: "This time slot is already booked. Please choose another time.",
        success: false,
      });
    }

    const appointment = await Appointment.create({
      patientId: req.user._id,
      patientName: req.user.name,
      patientEmail: req.user.email,
      patientPhone: req.user.phone,
      doctorId,
      doctorName: doctor.doctorName,
      doctorSpecialization: doctor.specialization,
      appointmentDate,
      appointmentTime,
      symptoms,
    });

    // Add notification to doctor's profile
    await Doctor.findByIdAndUpdate(doctorId, {
      $push: {
        notifications: {
          message: `New appointment request from ${req.user.name} on ${appointmentDate} at ${appointmentTime}`,
        },
      },
    });

    res.status(201).json({
      success: true,
      message: "Appointment booked successfully! Waiting for doctor's approval.",
      appointment,
    });
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

// ─── GET PATIENT'S APPOINTMENTS ───────────────────────────────────────────────
// GET /api/appointments/my  (patient only)
const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user._id })
      .sort({ createdAt: -1 });

    res.json({ success: true, appointments });
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

// ─── CANCEL APPOINTMENT ───────────────────────────────────────────────────────
// DELETE /api/appointments/:id  (patient only)
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found", success: false });
    }

    // Patients can only cancel their own appointments
    if (appointment.patientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized", success: false });
    }

    // Can only cancel pending appointments
    if (appointment.status === "approved") {
      return res.status(400).json({
        message: "Cannot cancel an approved appointment. Please contact the doctor.",
        success: false,
      });
    }

    await appointment.deleteOne();

    res.json({ success: true, message: "Appointment cancelled successfully!" });
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

// ─── ADMIN: GET ALL APPOINTMENTS ──────────────────────────────────────────────
// GET /api/appointments  (admin only)
const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find().sort({ createdAt: -1 });
    res.json({ success: true, appointments });
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

module.exports = {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  getAllAppointments,
};

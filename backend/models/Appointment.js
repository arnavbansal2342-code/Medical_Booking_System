// models/Appointment.js
// Links patients to doctors with booking details

const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    // Reference to User (patient)
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    patientName: {
      type: String,
      required: true,
    },
    patientEmail: {
      type: String,
      required: true,
    },
    patientPhone: {
      type: String,
      required: true,
    },

    // Reference to Doctor
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },
    doctorName: {
      type: String,
      required: true,
    },
    doctorSpecialization: {
      type: String,
      required: true,
    },

    // Appointment details
    appointmentDate: {
      type: String, // Store as "YYYY-MM-DD" string for simplicity
      required: [true, "Appointment date is required"],
    },
    appointmentTime: {
      type: String, // Store as "HH:MM" string
      required: [true, "Appointment time is required"],
    },
    symptoms: {
      type: String,
      required: [true, "Please describe your symptoms"],
    },

    // Status flow: pending -> approved OR declined
    status: {
      type: String,
      enum: ["pending", "approved", "declined"],
      default: "pending",
    },

    // Doctor can add remarks when approving/declining
    doctorRemarks: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Appointment", appointmentSchema);

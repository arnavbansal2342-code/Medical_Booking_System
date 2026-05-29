// src/pages/patient/BookAppointment.js
// Doctor detail page + appointment booking form

import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { getDoctorById, bookAppointment } from "../../utils/api";
import { useAuth } from "../../context/AuthContext";
import Spinner from "../../components/common/Spinner";

// Generate time slots between start and end time (30 min intervals)
const generateTimeSlots = (start = "09:00", end = "17:00") => {
  const slots = [];
  const [startH, startM] = start.split(":").map(Number);
  const [endH, endM] = end.split(":").map(Number);
  let current = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;

  while (current < endMinutes) {
    const h = Math.floor(current / 60).toString().padStart(2, "0");
    const m = (current % 60).toString().padStart(2, "0");
    slots.push(`${h}:${m}`);
    current += 30;
  }
  return slots;
};

const BookAppointment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn, isPatient } = useAuth();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  const [formData, setFormData] = useState({
    appointmentDate: "",
    appointmentTime: "",
    symptoms: "",
  });

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const res = await getDoctorById(id);
        setDoctor(res.data.doctor);
      } catch {
        toast.error("Doctor not found");
        navigate("/doctors");
      } finally {
        setLoading(false);
      }
    };
    fetchDoctor();
  }, [id]);

  const handleBooking = async (e) => {
    e.preventDefault();

    if (!isLoggedIn) {
      toast.error("Please login to book an appointment");
      return navigate("/login");
    }

    if (!isPatient) {
      return toast.error("Only patients can book appointments");
    }

    if (!formData.appointmentDate || !formData.appointmentTime || !formData.symptoms) {
      return toast.error("Please fill in all fields");
    }

    // Prevent past date bookings
    const today = new Date().toISOString().split("T")[0];
    if (formData.appointmentDate < today) {
      return toast.error("Please select a future date");
    }

    setBooking(true);
    try {
      await bookAppointment({ doctorId: id, ...formData });
      toast.success("Appointment booked! Awaiting doctor's approval 📋");
      navigate("/patient/appointments");
    } catch (err) {
      toast.error(err.response?.data?.message || "Booking failed. Please try again.");
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <Spinner />;
  if (!doctor) return null;

  const timeSlots = generateTimeSlots(doctor.timings?.start, doctor.timings?.end);
  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="container page">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 32, alignItems: "start" }}>

        {/* ── Doctor Profile Card ──────────────────────────────────────── */}
        <div className="card" style={{ position: "sticky", top: 90 }}>
          <div className="card-body">
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <div style={{
                width: 100, height: 100, borderRadius: "50%",
                background: "var(--primary-light)", display: "flex",
                alignItems: "center", justifyContent: "center",
                fontSize: "3rem", margin: "0 auto 16px",
              }}>
                {doctor.image ? (
                  <img src={doctor.image} alt={doctor.doctorName}
                    style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
                ) : "👨‍⚕️"}
              </div>
              <h2 style={{ fontSize: "1.3rem" }}>{doctor.doctorName}</h2>
              <p style={{ color: "var(--primary)", fontWeight: 700, marginTop: 4 }}>{doctor.specialization}</p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
              {[
                ["🎓 Experience", `${doctor.experience} years`],
                ["💰 Fees", `₹${doctor.fees}`],
                ["🕐 Timings", `${doctor.timings?.start} - ${doctor.timings?.end}`],
                ["📍 Location", doctor.address || "—"],
              ].map(([label, value]) => (
                <div key={label} style={{ background: "#f8fafc", padding: "10px 12px", borderRadius: 8 }}>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-light)", marginBottom: 2 }}>{label}</div>
                  <div style={{ fontSize: "0.9rem", fontWeight: 600 }}>{value}</div>
                </div>
              ))}
            </div>

            {doctor.availableDays?.length > 0 && (
              <div>
                <p style={{ fontSize: "0.85rem", color: "var(--text-mid)", marginBottom: 8, fontWeight: 600 }}>Available Days:</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {doctor.availableDays.map(day => (
                    <span key={day} style={{
                      background: "var(--primary-light)", color: "var(--primary)",
                      padding: "3px 10px", borderRadius: 20, fontSize: "0.8rem", fontWeight: 600,
                    }}>{day.slice(0, 3)}</span>
                  ))}
                </div>
              </div>
            )}

            {doctor.about && (
              <div style={{ marginTop: 16, padding: "12px", background: "#f8fafc", borderRadius: 8 }}>
                <p style={{ fontSize: "0.85rem", color: "var(--text-mid)", lineHeight: 1.6 }}>{doctor.about}</p>
              </div>
            )}
          </div>
        </div>

        {/* ── Booking Form ─────────────────────────────────────────────── */}
        <div className="card">
          <div className="card-header">📅 Book an Appointment</div>
          <div className="card-body">
            <form onSubmit={handleBooking}>
              <div className="form-group">
                <label className="form-label">Select Date *</label>
                <input
                  type="date"
                  className="form-control"
                  min={today}
                  value={formData.appointmentDate}
                  onChange={(e) => setFormData({ ...formData, appointmentDate: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Select Time Slot *</label>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
                  {timeSlots.map(slot => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setFormData({ ...formData, appointmentTime: slot })}
                      style={{
                        padding: "8px 4px",
                        border: `2px solid ${formData.appointmentTime === slot ? "var(--primary)" : "var(--border)"}`,
                        borderRadius: 8,
                        background: formData.appointmentTime === slot ? "var(--primary)" : "white",
                        color: formData.appointmentTime === slot ? "white" : "var(--text-dark)",
                        cursor: "pointer",
                        fontSize: "0.8rem",
                        fontWeight: 600,
                        fontFamily: "inherit",
                        transition: "all 0.15s",
                      }}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Describe your Symptoms / Reason for Visit *</label>
                <textarea
                  className="form-control"
                  rows="4"
                  placeholder="Please describe your symptoms, medical history, or reason for this appointment..."
                  value={formData.symptoms}
                  onChange={(e) => setFormData({ ...formData, symptoms: e.target.value })}
                  style={{ resize: "vertical" }}
                  required
                />
              </div>

              {/* Fee info */}
              <div style={{ background: "var(--primary-light)", padding: 16, borderRadius: 8, marginBottom: 20 }}>
                <p style={{ fontSize: "0.9rem", color: "var(--primary-dark)", fontWeight: 600 }}>
                  💰 Consultation Fee: ₹{doctor.fees}
                </p>
                <p style={{ fontSize: "0.8rem", color: "var(--text-mid)", marginTop: 4 }}>
                  Payment will be collected at the clinic. Appointment is subject to doctor's approval.
                </p>
              </div>

              <button type="submit" className="btn btn-primary btn-lg" style={{ width: "100%" }} disabled={booking}>
                {booking ? "Booking..." : "Confirm Appointment"}
              </button>

              {!isLoggedIn && (
                <p style={{ textAlign: "center", marginTop: 12, color: "var(--text-mid)", fontSize: "0.85rem" }}>
                  Please <a href="/login" style={{ color: "var(--primary)", fontWeight: 700 }}>login</a> to book an appointment
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookAppointment;

// src/pages/auth/DoctorRegister.js

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { registerDoctor } from "../../utils/api";

const specializations = [
  "Cardiologist","Neurologist","Dermatologist","Orthopedic","Pediatrician",
  "Ophthalmologist","Gynecologist","Psychiatrist","General Physician","Dentist",
  "ENT Specialist","Urologist","Gastroenterologist","Oncologist","Radiologist",
];

const DoctorRegister = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    doctorName: "", email: "", phone: "", password: "", confirmPassword: "",
    specialization: "", experience: "", fees: "", about: "", address: "",
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      return toast.error("Passwords do not match");
    }

    setLoading(true);
    try {
      const res = await registerDoctor({
        ...formData,
        experience: Number(formData.experience),
        fees: Number(formData.fees),
      });

      login(res.data.user, res.data.token);
      toast.success("Doctor account created! Welcome to MediBook 👨‍⚕️");
      navigate("/doctor/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page" style={{ padding: "40px 20px" }}>
      <div className="auth-card" style={{ maxWidth: 560 }}>
        <div className="auth-logo">
          <h2>👨‍⚕️ Doctor Registration</h2>
          <p>Join our network of healthcare professionals</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="form-group" style={{ gridColumn: "1 / -1" }}>
              <label className="form-label">Full Name (with title)</label>
              <input type="text" name="doctorName" className="form-control" placeholder="Dr. John Smith" value={formData.doctorName} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <input type="email" name="email" className="form-control" placeholder="doctor@email.com" value={formData.email} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label className="form-label">Phone</label>
              <input type="tel" name="phone" className="form-control" placeholder="+91 9876543210" value={formData.phone} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label className="form-label">Specialization</label>
              <select name="specialization" className="form-control" value={formData.specialization} onChange={handleChange} required>
                <option value="">Select Specialization</option>
                {specializations.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Experience (years)</label>
              <input type="number" name="experience" className="form-control" placeholder="e.g. 5" min="0" value={formData.experience} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label className="form-label">Consultation Fees (₹)</label>
              <input type="number" name="fees" className="form-control" placeholder="e.g. 500" value={formData.fees} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input type="password" name="password" className="form-control" placeholder="Min 6 chars" value={formData.password} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input type="password" name="confirmPassword" className="form-control" placeholder="Repeat password" value={formData.confirmPassword} onChange={handleChange} required />
            </div>

            <div className="form-group" style={{ gridColumn: "1 / -1" }}>
              <label className="form-label">Clinic/Hospital Address</label>
              <input type="text" name="address" className="form-control" placeholder="City Medical Center, New Delhi" value={formData.address} onChange={handleChange} />
            </div>

            <div className="form-group" style={{ gridColumn: "1 / -1" }}>
              <label className="form-label">About / Bio</label>
              <textarea name="about" className="form-control" rows="3" placeholder="Brief description about your expertise and experience..." value={formData.about} onChange={handleChange} style={{ resize: "vertical" }} />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>
            {loading ? "Creating Account..." : "Register as Doctor"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: 20, color: "var(--text-mid)", fontSize: "0.9rem" }}>
          Already registered?{" "}
          <Link to="/login" style={{ color: "var(--primary)", fontWeight: 700 }}>Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default DoctorRegister;

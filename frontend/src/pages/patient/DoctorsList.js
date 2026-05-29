// src/pages/patient/DoctorsList.js
// Shows all available doctors with search and filter functionality

import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { getAllDoctors } from "../../utils/api";
import Spinner from "../../components/common/Spinner";

const specializations = [
  "All", "Cardiologist", "Neurologist", "Dermatologist", "Orthopedic",
  "Pediatrician", "Ophthalmologist", "Gynecologist", "Psychiatrist",
  "General Physician", "Dentist", "ENT Specialist",
];

const DoctorsList = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedSpec, setSelectedSpec] = useState(searchParams.get("specialization") || "All");

  // Fetch doctors with optional filters
  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (selectedSpec && selectedSpec !== "All") params.specialization = selectedSpec;

      const res = await getAllDoctors(params);
      setDoctors(res.data.doctors);
    } catch (err) {
      toast.error("Failed to load doctors");
    } finally {
      setLoading(false);
    }
  };

  // Fetch on mount and when filters change
  useEffect(() => { fetchDoctors(); }, [selectedSpec]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchDoctors();
  };

  return (
    <div className="container page">
      <h1 style={{ marginBottom: 8 }}>Find a Doctor</h1>
      <p style={{ color: "var(--text-mid)", marginBottom: 28 }}>
        Browse {doctors.length} verified healthcare professionals
      </p>

      {/* ── Search Bar ──────────────────────────────────────────────────── */}
      <form className="search-bar" onSubmit={handleSearch}>
        <input
          type="text"
          className="form-control"
          placeholder="🔍 Search by doctor name or specialization..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="form-control"
          value={selectedSpec}
          onChange={(e) => setSelectedSpec(e.target.value)}
          style={{ maxWidth: 200 }}
        >
          {specializations.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button type="submit" className="btn btn-primary" style={{ whiteSpace: "nowrap" }}>
          Search
        </button>
      </form>

      {/* ── Doctors Grid ────────────────────────────────────────────────── */}
      {loading ? (
        <Spinner />
      ) : doctors.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: "3rem" }}>👨‍⚕️</div>
          <h3 style={{ marginTop: 16, marginBottom: 8 }}>No doctors found</h3>
          <p>Try a different search term or specialization</p>
        </div>
      ) : (
        <div className="doctors-grid">
          {doctors.map((doctor) => (
            <div
              key={doctor._id}
              className="card doctor-card"
              onClick={() => navigate(`/doctors/${doctor._id}`)}
              style={{ cursor: "pointer" }}
            >
              <div className="card-body" style={{ textAlign: "center" }}>
                <div className="doctor-card-avatar">
                  {doctor.image ? (
                    <img src={doctor.image} alt={doctor.doctorName} style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
                  ) : "👨‍⚕️"}
                </div>

                <h3>{doctor.doctorName}</h3>
                <p className="specialization">{doctor.specialization}</p>

                <div style={{ margin: "12px 0", display: "flex", justifyContent: "center", gap: 16 }}>
                  <span style={{ fontSize: "0.85rem", color: "var(--text-mid)" }}>
                    🎓 {doctor.experience} yrs exp
                  </span>
                  <span style={{ fontSize: "0.85rem", color: "var(--text-mid)" }}>
                    ₹{doctor.fees}
                  </span>
                </div>

                {doctor.address && (
                  <p style={{ fontSize: "0.8rem", color: "var(--text-light)", marginBottom: 12 }}>
                    📍 {doctor.address}
                  </p>
                )}

                <div style={{ display: "flex", gap: 8, justifyContent: "center", fontSize: "0.8rem", color: "var(--text-mid)", marginBottom: 16 }}>
                  <span>🕐 {doctor.timings?.start} - {doctor.timings?.end}</span>
                </div>

                <button
                  className="btn btn-primary btn-sm"
                  style={{ width: "100%" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/doctors/${doctor._id}`);
                  }}
                >
                  Book Appointment
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DoctorsList;

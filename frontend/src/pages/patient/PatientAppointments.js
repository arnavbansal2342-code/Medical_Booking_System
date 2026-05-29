// src/pages/patient/PatientAppointments.js
// Patient dashboard — view and manage their appointments

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { getMyAppointments, cancelAppointment } from "../../utils/api";
import { useAuth } from "../../context/AuthContext";
import Spinner from "../../components/common/Spinner";

const StatusBadge = ({ status }) => {
  const config = {
    pending:  { icon: "⏳", label: "Pending",  cls: "badge-pending" },
    approved: { icon: "✅", label: "Approved", cls: "badge-approved" },
    declined: { icon: "❌", label: "Declined", cls: "badge-declined" },
  };
  const { icon, label, cls } = config[status] || config.pending;
  return <span className={`badge ${cls}`}>{icon} {label}</span>;
};

const PatientAppointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const fetchAppointments = async () => {
    try {
      const res = await getMyAppointments();
      setAppointments(res.data.appointments);
    } catch {
      toast.error("Failed to load appointments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAppointments(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
    try {
      await cancelAppointment(id);
      toast.success("Appointment cancelled");
      fetchAppointments(); // Refresh list
    } catch (err) {
      toast.error(err.response?.data?.message || "Cannot cancel this appointment");
    }
  };

  const filtered = filter === "all" ? appointments : appointments.filter(a => a.status === filter);

  // Stats
  const stats = {
    total: appointments.length,
    pending: appointments.filter(a => a.status === "pending").length,
    approved: appointments.filter(a => a.status === "approved").length,
    declined: appointments.filter(a => a.status === "declined").length,
  };

  return (
    <div className="dashboard-layout">
      {/* ── Sidebar ───────────────────────────────────────────────────── */}
      <aside className="sidebar">
        <div className="sidebar-user">
          <div className="sidebar-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div className="sidebar-name">{user?.name}</div>
          <div className="sidebar-role">Patient</div>
        </div>

        <ul className="sidebar-menu">
          {[
            { label: "My Appointments", icon: "📅", filter: "all" },
            { label: "Pending", icon: "⏳", filter: "pending" },
            { label: "Approved", icon: "✅", filter: "approved" },
            { label: "Declined", icon: "❌", filter: "declined" },
          ].map(item => (
            <li key={item.filter} className="sidebar-item">
              <div
                className={`sidebar-link ${filter === item.filter ? "active" : ""}`}
                onClick={() => setFilter(item.filter)}
              >
                {item.icon} {item.label}
                <span style={{ marginLeft: "auto", fontSize: "0.8rem" }}>
                  {item.filter === "all" ? stats.total : stats[item.filter]}
                </span>
              </div>
            </li>
          ))}
          <li className="sidebar-item" style={{ marginTop: 16 }}>
            <Link to="/doctors" className="sidebar-link">
              🔍 Find Doctors
            </Link>
          </li>
        </ul>
      </aside>

      {/* ── Main Content ──────────────────────────────────────────────── */}
      <main className="dashboard-main">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2>My Appointments</h2>
          <Link to="/doctors" className="btn btn-primary btn-sm">+ Book New</Link>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-number">{stats.total}</div>
            <div className="stat-label">Total Booked</div>
          </div>
          <div className="stat-card" style={{ borderTopColor: "var(--warning)" }}>
            <div className="stat-number" style={{ color: "var(--warning)" }}>{stats.pending}</div>
            <div className="stat-label">Pending</div>
          </div>
          <div className="stat-card" style={{ borderTopColor: "var(--success)" }}>
            <div className="stat-number" style={{ color: "var(--success)" }}>{stats.approved}</div>
            <div className="stat-label">Approved</div>
          </div>
          <div className="stat-card" style={{ borderTopColor: "var(--danger)" }}>
            <div className="stat-number" style={{ color: "var(--danger)" }}>{stats.declined}</div>
            <div className="stat-label">Declined</div>
          </div>
        </div>

        {loading ? (
          <Spinner />
        ) : filtered.length === 0 ? (
          <div className="empty-state card" style={{ padding: "60px 20px" }}>
            <div style={{ fontSize: "3rem" }}>📅</div>
            <h3 style={{ marginTop: 16, marginBottom: 8 }}>No appointments {filter !== "all" ? `(${filter})` : ""}</h3>
            <p style={{ marginBottom: 20 }}>Book your first appointment with a doctor</p>
            <Link to="/doctors" className="btn btn-primary">Find Doctors</Link>
          </div>
        ) : (
          <div className="table-wrapper card">
            <table className="table">
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Specialization</th>
                  <th>Date & Time</th>
                  <th>Symptoms</th>
                  <th>Status</th>
                  <th>Remarks</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(apt => (
                  <tr key={apt._id}>
                    <td style={{ fontWeight: 600 }}>{apt.doctorName}</td>
                    <td style={{ color: "var(--primary)", fontSize: "0.85rem" }}>{apt.doctorSpecialization}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{apt.appointmentDate}</div>
                      <div style={{ fontSize: "0.8rem", color: "var(--text-mid)" }}>{apt.appointmentTime}</div>
                    </td>
                    <td style={{ maxWidth: 180 }}>
                      <p style={{ fontSize: "0.85rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {apt.symptoms}
                      </p>
                    </td>
                    <td><StatusBadge status={apt.status} /></td>
                    <td style={{ fontSize: "0.85rem", color: "var(--text-mid)", maxWidth: 150 }}>
                      {apt.doctorRemarks || "—"}
                    </td>
                    <td>
                      {apt.status === "pending" && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleCancel(apt._id)}>
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};

export default PatientAppointments;

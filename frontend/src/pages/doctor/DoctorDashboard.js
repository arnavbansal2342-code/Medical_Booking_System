// src/pages/doctor/DoctorDashboard.js
// Doctor's main dashboard — view, approve, decline appointments

import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { getDoctorAppointments, updateAppointmentStatus, updateDoctorProfile } from "../../utils/api";
import { useAuth } from "../../context/AuthContext";
import Spinner from "../../components/common/Spinner";

const StatusBadge = ({ status }) => {
  const config = {
    pending:  { icon: "⏳", cls: "badge-pending" },
    approved: { icon: "✅", cls: "badge-approved" },
    declined: { icon: "❌", cls: "badge-declined" },
  };
  const { icon, cls } = config[status] || config.pending;
  return <span className={`badge ${cls}`}>{icon} {status}</span>;
};

// Modal for entering doctor remarks when approving/declining
const RemarksModal = ({ appointment, onClose, onSubmit }) => {
  const [remarks, setRemarks] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (selectedStatus) => {
    setStatus(selectedStatus);
    setLoading(true);
    try {
      await onSubmit(appointment._id, selectedStatus, remarks);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
    }}>
      <div className="card" style={{ width: 480, margin: 20 }}>
        <div className="card-header" style={{ display: "flex", justifyContent: "space-between" }}>
          <span>Appointment Response</span>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.2rem" }}>×</button>
        </div>
        <div className="card-body">
          <div style={{ background: "#f8fafc", padding: 12, borderRadius: 8, marginBottom: 16 }}>
            <p><strong>Patient:</strong> {appointment.patientName}</p>
            <p style={{ marginTop: 4 }}><strong>Date:</strong> {appointment.appointmentDate} at {appointment.appointmentTime}</p>
            <p style={{ marginTop: 4 }}><strong>Symptoms:</strong> {appointment.symptoms}</p>
          </div>

          <div className="form-group">
            <label className="form-label">Remarks / Message to Patient (optional)</label>
            <textarea
              className="form-control"
              rows="3"
              placeholder="Add a note for the patient..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", gap: 12 }}>
            <button
              className="btn btn-primary"
              style={{ flex: 1 }}
              onClick={() => handleSubmit("approved")}
              disabled={loading}
            >
              ✅ Approve
            </button>
            <button
              className="btn btn-danger"
              style={{ flex: 1 }}
              onClick={() => handleSubmit("declined")}
              disabled={loading}
            >
              ❌ Decline
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("appointments");
  const [selectedApt, setSelectedApt] = useState(null);
  const [filter, setFilter] = useState("all");

  // Profile update state
  const [profileForm, setProfileForm] = useState({
    timings: { start: "09:00", end: "17:00" },
    fees: user?.fees || "",
    about: "",
  });

  const fetchAppointments = async () => {
    try {
      const res = await getDoctorAppointments();
      setAppointments(res.data.appointments);
    } catch {
      toast.error("Failed to load appointments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAppointments(); }, []);

  const handleStatusUpdate = async (aptId, status, remarks) => {
    try {
      await updateAppointmentStatus(aptId, { status, doctorRemarks: remarks });
      toast.success(`Appointment ${status} successfully!`);
      fetchAppointments();
    } catch (err) {
      toast.error("Failed to update appointment");
    }
  };

  const stats = {
    total: appointments.length,
    pending: appointments.filter(a => a.status === "pending").length,
    approved: appointments.filter(a => a.status === "approved").length,
    declined: appointments.filter(a => a.status === "declined").length,
  };

  const filtered = filter === "all" ? appointments : appointments.filter(a => a.status === filter);

  return (
    <div className="dashboard-layout">
      {/* ── Sidebar ───────────────────────────────────────────────────── */}
      <aside className="sidebar">
        <div className="sidebar-user">
          <div className="sidebar-avatar">👨‍⚕️</div>
          <div className="sidebar-name">{user?.name}</div>
          <div className="sidebar-role">Doctor</div>
          <div style={{ fontSize: "0.75rem", color: "var(--text-mid)", marginTop: 4 }}>
            {user?.specialization}
          </div>
        </div>

        <ul className="sidebar-menu">
          {[
            { label: "Appointments", icon: "📅", tab: "appointments" },
            { label: "Update Profile", icon: "👤", tab: "profile" },
          ].map(item => (
            <li key={item.tab} className="sidebar-item">
              <div
                className={`sidebar-link ${activeTab === item.tab ? "active" : ""}`}
                onClick={() => setActiveTab(item.tab)}
              >
                {item.icon} {item.label}
              </div>
            </li>
          ))}
        </ul>

        <div style={{ marginTop: 20, padding: "12px", background: "#f0fdf4", borderRadius: 8, fontSize: "0.8rem" }}>
          <p style={{ fontWeight: 700, color: "var(--primary)", marginBottom: 4 }}>📊 Quick Stats</p>
          <p>Pending: <strong>{stats.pending}</strong></p>
          <p>Approved: <strong>{stats.approved}</strong></p>
        </div>
      </aside>

      {/* ── Main ──────────────────────────────────────────────────────── */}
      <main className="dashboard-main">
        {activeTab === "appointments" && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2>Patient Appointments</h2>
              {stats.pending > 0 && (
                <span className="badge badge-pending">⏳ {stats.pending} pending</span>
              )}
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
              {[
                ["Total", stats.total, "var(--primary)"],
                ["Pending", stats.pending, "var(--warning)"],
                ["Approved", stats.approved, "var(--success)"],
                ["Declined", stats.declined, "var(--danger)"],
              ].map(([label, val, color]) => (
                <div key={label} className="stat-card" style={{ borderTopColor: color }}>
                  <div className="stat-number" style={{ color }}>{val}</div>
                  <div className="stat-label">{label}</div>
                </div>
              ))}
            </div>

            {/* Filter tabs */}
            <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
              {["all", "pending", "approved", "declined"].map(f => (
                <button
                  key={f}
                  className={`btn btn-sm ${filter === f ? "btn-primary" : "btn-outline"}`}
                  onClick={() => setFilter(f)}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>

            {loading ? <Spinner /> : filtered.length === 0 ? (
              <div className="empty-state card" style={{ padding: 48 }}>
                <div style={{ fontSize: "3rem" }}>📋</div>
                <h3 style={{ marginTop: 16 }}>No appointments</h3>
              </div>
            ) : (
              <div className="table-wrapper card">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Contact</th>
                      <th>Date & Time</th>
                      <th>Symptoms</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(apt => (
                      <tr key={apt._id}>
                        <td style={{ fontWeight: 600 }}>{apt.patientName}</td>
                        <td style={{ fontSize: "0.85rem", color: "var(--text-mid)" }}>
                          <div>{apt.patientEmail}</div>
                          <div>{apt.patientPhone}</div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{apt.appointmentDate}</div>
                          <div style={{ fontSize: "0.8rem", color: "var(--text-mid)" }}>{apt.appointmentTime}</div>
                        </td>
                        <td style={{ maxWidth: 200 }}>
                          <p style={{ fontSize: "0.85rem" }}>{apt.symptoms}</p>
                          {apt.doctorRemarks && (
                            <p style={{ fontSize: "0.75rem", color: "var(--text-light)", marginTop: 4 }}>
                              Remarks: {apt.doctorRemarks}
                            </p>
                          )}
                        </td>
                        <td><StatusBadge status={apt.status} /></td>
                        <td>
                          {apt.status === "pending" ? (
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => setSelectedApt(apt)}
                            >
                              Respond
                            </button>
                          ) : (
                            <span style={{ fontSize: "0.8rem", color: "var(--text-light)" }}>Done</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {activeTab === "profile" && (
          <div style={{ maxWidth: 500 }}>
            <h2 style={{ marginBottom: 24 }}>Update Profile</h2>
            <div className="card">
              <div className="card-body">
                <div className="form-group">
                  <label className="form-label">Available From</label>
                  <input
                    type="time"
                    className="form-control"
                    value={profileForm.timings.start}
                    onChange={(e) => setProfileForm({
                      ...profileForm,
                      timings: { ...profileForm.timings, start: e.target.value }
                    })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Available Until</label>
                  <input
                    type="time"
                    className="form-control"
                    value={profileForm.timings.end}
                    onChange={(e) => setProfileForm({
                      ...profileForm,
                      timings: { ...profileForm.timings, end: e.target.value }
                    })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Consultation Fees (₹)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={profileForm.fees}
                    onChange={(e) => setProfileForm({ ...profileForm, fees: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">About / Bio</label>
                  <textarea
                    className="form-control"
                    rows="4"
                    value={profileForm.about}
                    onChange={(e) => setProfileForm({ ...profileForm, about: e.target.value })}
                    placeholder="Update your bio..."
                  />
                </div>
                <button
                  className="btn btn-primary"
                  style={{ width: "100%" }}
                  onClick={async () => {
                    try {
                      await updateDoctorProfile(profileForm);
                      toast.success("Profile updated!");
                    } catch {
                      toast.error("Update failed");
                    }
                  }}
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Remarks Modal */}
      {selectedApt && (
        <RemarksModal
          appointment={selectedApt}
          onClose={() => setSelectedApt(null)}
          onSubmit={handleStatusUpdate}
        />
      )}
    </div>
  );
};

export default DoctorDashboard;

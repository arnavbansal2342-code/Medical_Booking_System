// src/pages/Home.js
// Landing page with hero, features, and specialization shortcuts

import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const specializations = [
  { name: "Cardiologist", icon: "❤️", color: "#fce7f3" },
  { name: "Neurologist", icon: "🧠", color: "#ede9fe" },
  { name: "Dermatologist", icon: "🌿", color: "#d1fae5" },
  { name: "Orthopedic", icon: "🦴", color: "#fef3c7" },
  { name: "Pediatrician", icon: "👶", color: "#dbeafe" },
  { name: "Ophthalmologist", icon: "👁️", color: "#ccfbf1" },
  { name: "Gynecologist", icon: "🌸", color: "#fce7f3" },
  { name: "Psychiatrist", icon: "🧘", color: "#ede9fe" },
];

const features = [
  { icon: "🔍", title: "Find Doctors", desc: "Search from our verified network of specialists across all departments." },
  { icon: "📅", title: "Easy Booking", desc: "Book appointments online in minutes. Pick your date and time conveniently." },
  { icon: "✅", title: "Instant Confirmation", desc: "Get real-time approval from doctors. No waiting on hold or phone calls." },
  { icon: "📋", title: "Track Appointments", desc: "View all your bookings, check status, and manage appointments from one place." },
];

const Home = () => {
  const { isLoggedIn } = useAuth();

  return (
    <div>
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="hero">
        <h1>Your Health, Our Priority 🏥</h1>
        <p>
          Book appointments with top doctors online. Fast, easy, and reliable.
          Take control of your healthcare journey today.
        </p>
        <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
          <Link to="/doctors" className="btn btn-lg" style={{ background: "white", color: "var(--primary)" }}>
            🔍 Find Doctors
          </Link>
          {!isLoggedIn && (
            <Link to="/register" className="btn btn-lg btn-outline" style={{ borderColor: "white", color: "white" }}>
              Register Free
            </Link>
          )}
        </div>
      </section>

      <div className="container">
        {/* ── Specializations ──────────────────────────────────────────── */}
        <section style={{ padding: "50px 0 20px" }}>
          <h2 style={{ textAlign: "center", marginBottom: 8 }}>Browse by Specialization</h2>
          <p style={{ textAlign: "center", color: "var(--text-mid)", marginBottom: 32 }}>
            Find the right specialist for your health needs
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 16 }}>
            {specializations.map((s) => (
              <Link
                key={s.name}
                to={`/doctors?specialization=${s.name}`}
                style={{ textDecoration: "none" }}
              >
                <div
                  className="card"
                  style={{ background: s.color, textAlign: "center", padding: "20px 12px", cursor: "pointer" }}
                >
                  <div style={{ fontSize: "2rem", marginBottom: 8 }}>{s.icon}</div>
                  <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-dark)" }}>{s.name}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Features ─────────────────────────────────────────────────── */}
        <section style={{ padding: "50px 0" }}>
          <h2 style={{ textAlign: "center", marginBottom: 8 }}>Why Choose MediBook?</h2>
          <p style={{ textAlign: "center", color: "var(--text-mid)", marginBottom: 40 }}>
            Everything you need for hassle-free healthcare
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 24 }}>
            {features.map((f) => (
              <div key={f.title} className="card" style={{ textAlign: "center", padding: "32px 24px" }}>
                <div style={{ fontSize: "2.5rem", marginBottom: 16 }}>{f.icon}</div>
                <h3 style={{ marginBottom: 8, fontSize: "1rem" }}>{f.title}</h3>
                <p style={{ color: "var(--text-mid)", fontSize: "0.9rem" }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── CTA ──────────────────────────────────────────────────────── */}
        {!isLoggedIn && (
          <section style={{ padding: "20px 0 60px", textAlign: "center" }}>
            <div className="card" style={{ padding: "48px", background: "linear-gradient(135deg, var(--primary), #0891b2)" }}>
              <h2 style={{ color: "white", marginBottom: 12, fontSize: "1.8rem" }}>Ready to book your appointment?</h2>
              <p style={{ color: "rgba(255,255,255,0.85)", marginBottom: 28 }}>
                Join thousands of patients managing their healthcare digitally.
              </p>
              <div style={{ display: "flex", gap: 16, justifyContent: "center" }}>
                <Link to="/register" className="btn btn-lg" style={{ background: "white", color: "var(--primary)" }}>
                  Get Started Free
                </Link>
                <Link to="/doctor/register" className="btn btn-lg btn-outline" style={{ borderColor: "white", color: "white" }}>
                  Join as Doctor
                </Link>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default Home;

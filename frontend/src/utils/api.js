// src/utils/api.js
// Centralized Axios instance — automatically attaches JWT token to all requests

import axios from "axios";

const API = axios.create({
  baseURL: "/api", // Uses the proxy in package.json for development
});

// ─── Request Interceptor ──────────────────────────────────────────────────────
// Before every request, check if we have a token in localStorage
// If yes, attach it as a Bearer token in the Authorization header
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ─────────────────────────────────────────────────────
// If server returns 401 (unauthorized), auto-logout the user
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// ─── Auth Endpoints ───────────────────────────────────────────────────────────
export const registerUser = (data) => API.post("/auth/register", data);
export const loginUser = (data) => API.post("/auth/login", data);
export const registerDoctor = (data) => API.post("/auth/doctor/register", data);
export const loginDoctor = (data) => API.post("/auth/doctor/login", data);
export const getMe = () => API.get("/auth/me");

// ─── Doctor Endpoints ─────────────────────────────────────────────────────────
export const getAllDoctors = (params) => API.get("/doctors", { params });
export const getDoctorById = (id) => API.get(`/doctors/${id}`);
export const updateDoctorProfile = (data) => API.put("/doctors/profile/update", data);
export const getDoctorAppointments = () => API.get("/doctors/dashboard/appointments");
export const updateAppointmentStatus = (id, data) => API.put(`/doctors/appointments/${id}/status`, data);

// ─── Appointment Endpoints ────────────────────────────────────────────────────
export const bookAppointment = (data) => API.post("/appointments", data);
export const getMyAppointments = () => API.get("/appointments/my");
export const cancelAppointment = (id) => API.delete(`/appointments/${id}`);

export default API;

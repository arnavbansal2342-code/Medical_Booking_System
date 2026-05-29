# 🏥 MediBook — Medical Appointment Booking System

> A full-stack MERN application for booking doctor appointments online. Built as a college major project / resume showcase.

![Tech Stack](https://img.shields.io/badge/Stack-MERN-teal) ![JWT](https://img.shields.io/badge/Auth-JWT-blue) ![MongoDB](https://img.shields.io/badge/DB-MongoDB-green)

---

## 📸 Features

### 👤 Patient / User
- Register & Login with JWT authentication
- Browse all available doctors
- Search doctors by name or specialization
- View doctor profiles (experience, fees, timings)
- Book appointments (select date, time slot, describe symptoms)
- View all personal appointments with real-time status
- Cancel pending appointments
- Dashboard with appointment statistics

### 👨‍⚕️ Doctor
- Separate doctor registration & login
- Doctor dashboard with all appointment requests
- Approve or Decline appointments with remarks
- View patient details and symptoms
- Update profile, timings, fees, and bio
- Stats overview (pending, approved, declined)

### 🔐 Authentication & Security
- JWT-based stateless authentication
- bcryptjs password hashing (salt rounds: 10)
- Role-based access control (patient / doctor / admin)
- Protected routes on both frontend and backend
- Token auto-attached via Axios interceptors
- Auto-logout on token expiry (401 response)

---

## 🗂️ Project Structure

```
medical-booking/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js  # Register, Login logic
│   │   ├── doctorController.js
│   │   └── appointmentController.js
│   ├── middleware/
│   │   └── authMiddleware.js  # JWT verify + role check
│   ├── models/
│   │   ├── User.js            # Patient schema
│   │   ├── Doctor.js          # Doctor schema
│   │   └── Appointment.js     # Appointment schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── doctorRoutes.js
│   │   └── appointmentRoutes.js
│   ├── .env                   # Environment variables
│   ├── server.js              # Express app entry point
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   └── common/
    │   │       ├── Navbar.js
    │   │       ├── Spinner.js
    │   │       └── ProtectedRoute.js
    │   ├── context/
    │   │   └── AuthContext.js   # Global auth state
    │   ├── pages/
    │   │   ├── Home.js
    │   │   ├── auth/
    │   │   │   ├── Login.js
    │   │   │   ├── Register.js
    │   │   │   └── DoctorRegister.js
    │   │   ├── patient/
    │   │   │   ├── DoctorsList.js
    │   │   │   ├── BookAppointment.js
    │   │   │   └── PatientAppointments.js
    │   │   └── doctor/
    │   │       └── DoctorDashboard.js
    │   ├── utils/
    │   │   └── api.js           # Axios instance + all API calls
    │   ├── App.js               # Routes definition
    │   ├── index.js             # React entry point
    │   └── index.css            # Global styles
    └── package.json
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js v16+ installed
- MongoDB installed locally OR a MongoDB Atlas account (free)
- npm or yarn

---

### 🖥️ Step 1: Clone the Repository

```bash
git clone https://github.com/yourusername/medical-booking.git
cd medical-booking
```

---

### 🔧 Step 2: Backend Setup

```bash
cd backend
npm install
```

**Create your `.env` file** (copy from the template):
```bash
cp .env .env.local
```

Edit `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/medical_booking
JWT_SECRET=your_very_secret_key_change_this_please
JWT_EXPIRE=7d
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

> 💡 **Using MongoDB Atlas?** Replace MONGO_URI with:
> `MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/medical_booking`

**Start the backend:**
```bash
npm run dev      # With nodemon (auto-restart on changes)
# OR
npm start        # Without nodemon
```

Backend runs on: `http://localhost:5000`
Test: Visit `http://localhost:5000/api/health` — should return `{"status":"OK"}`

---

### 💻 Step 3: Frontend Setup

```bash
cd ../frontend
npm install
npm start
```

Frontend runs on: `http://localhost:3000`

> The `"proxy": "http://localhost:5000"` in `package.json` forwards all `/api` requests to the backend automatically. No CORS issues in development!

---

## 🔑 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Backend port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/medical_booking` |
| `JWT_SECRET` | Secret key for signing tokens | `mysecretkey123` |
| `JWT_EXPIRE` | Token expiry duration | `7d` |
| `NODE_ENV` | Environment | `development` |
| `FRONTEND_URL` | Frontend URL for CORS | `http://localhost:3000` |

---

## 🌐 API Endpoints Reference

### Auth Routes `/api/auth`
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/register` | Register new patient | Public |
| POST | `/login` | Patient/Admin login | Public |
| POST | `/doctor/register` | Register new doctor | Public |
| POST | `/doctor/login` | Doctor login | Public |
| GET | `/me` | Get logged-in user | 🔐 Required |

### Doctor Routes `/api/doctors`
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | Get all doctors (with filters) | Public |
| GET | `/:id` | Get single doctor | Public |
| PUT | `/profile/update` | Update doctor profile | 🔐 Doctor |
| GET | `/dashboard/appointments` | Doctor's appointments | 🔐 Doctor |
| PUT | `/appointments/:id/status` | Approve/Decline | 🔐 Doctor |

### Appointment Routes `/api/appointments`
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/` | Book appointment | 🔐 Patient |
| GET | `/my` | Patient's appointments | 🔐 Patient |
| DELETE | `/:id` | Cancel appointment | 🔐 Patient |

---

## 🔐 How JWT Authentication Works

```
1. User registers/logs in → Server creates JWT token with {id, role}
2. Token is returned to frontend and stored in localStorage
3. Every request → Axios interceptor adds "Authorization: Bearer <token>"
4. Server middleware verifies token → extracts user id & role
5. If token expired or invalid → 401 response → auto-logout
6. Role check: patient routes reject doctors, doctor routes reject patients
```

**Token Payload Structure:**
```json
{
  "id": "64abc123...",
  "role": "patient",
  "iat": 1706000000,
  "exp": 1706604800
}
```

---

## 🎭 Role-Based Access System

```
PUBLIC     → Home, Doctor listing, Doctor profile
PATIENT    → Book appointments, View/Cancel own appointments
DOCTOR     → View all their appointments, Approve/Decline, Update profile
ADMIN      → View all appointments (extend as needed)
```

---

## 🏗️ Database Relationships

```
User (Patient)          Appointment              Doctor
─────────────           ────────────             ──────────────
_id ──────────────────► patientId                _id ◄─────────── doctorId
name                    patientName (copy)        doctorName
email                   doctorName (copy)         specialization
phone                   appointmentDate           experience
role                    appointmentTime           fees
                        symptoms                  timings
                        status                    availableDays
                        doctorRemarks
```
> Note: Patient name and doctor name are stored in Appointment directly (denormalized). This avoids JOIN-like lookups and keeps queries fast.

---

## 🚀 Deployment Guide

### Option 1: Deploy to Render (Free)

**Backend:**
1. Push code to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo, select `backend` folder
4. Set Build Command: `npm install`
5. Set Start Command: `npm start`
6. Add environment variables in Render dashboard

**Frontend:**
1. Render → New Static Site
2. Connect repo, select `frontend` folder
3. Build Command: `npm run build`
4. Publish Directory: `build`
5. Add env variable: `REACT_APP_API_URL=https://your-backend.onrender.com`

### Option 2: Railway + Vercel

- **Backend**: Deploy to [Railway](https://railway.app)
- **Frontend**: Deploy to [Vercel](https://vercel.com)

### Option 3: Local Docker (Optional)
Use MongoDB Atlas for DB + deploy backend to any Node.js host.

---

## 🧪 Testing the App Locally

1. Start MongoDB: `mongod` (or use Atlas)
2. Start backend: `cd backend && npm run dev`
3. Start frontend: `cd frontend && npm start`
4. Register a patient account
5. Register a doctor account
6. As patient: Find doctor → Book appointment
7. As doctor: Login → Dashboard → Approve/Decline appointment

---

## 📦 Tech Stack Summary

| Layer | Technology |
|-------|-----------|
| Frontend | React.js, React Router v6, Axios |
| Styling | Pure CSS with CSS Variables |
| State | React Context API |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose ODM |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Notifications | react-hot-toast |
| Dev Tools | nodemon, morgan |

---

## 👨‍💻 Author

Made with ❤️ as a college major project.

Feel free to fork, star ⭐, and use for your portfolio!

---

## 📄 License

MIT License — free to use for educational and portfolio purposes.

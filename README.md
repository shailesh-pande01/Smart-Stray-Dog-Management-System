# 🐾 Smart Stray Dog Management System

A MERN stack demo application for NGOs to manage stray dog sterilization,
vaccination records, QR-based identification, and citizen reports.

---

## 📁 Project Structure

```
stray-dog-management/
│
├── package.json              ← root scripts (run both servers together)
│
├── server/                   ← Node.js + Express backend
│   ├── index.js              ← server entry point
│   ├── seed.js               ← demo data loader
│   ├── .env                  ← environment variables
│   ├── models/
│   │   ├── Admin.js          ← admin login model
│   │   ├── Dog.js            ← dog profile model
│   │   ├── QR.js             ← QR code model
│   │   └── Report.js         ← citizen report model
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── dogController.js
│   │   ├── qrController.js
│   │   └── reportController.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── dogRoutes.js
│   │   ├── qrRoutes.js
│   │   └── reportRoutes.js
│   └── middleware/
│       └── auth.js           ← JWT protection middleware
│
└── client/                   ← React + Vite frontend
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.jsx          ← React entry
        ├── App.jsx           ← Router + Auth context
        ├── index.css         ← all global styles
        ├── components/
        │   ├── Navbar.jsx
        │   ├── AdminNav.jsx  ← bottom tab bar for admin
        │   └── LocationVerifier.jsx ← GPS comparison
        └── pages/
            ├── Home.jsx            ← public landing page
            ├── DogProfile.jsx      ← shown when QR is scanned
            ├── CitizenReport.jsx   ← public issue report form
            └── admin/
                ├── Login.jsx
                ├── Dashboard.jsx
                ├── RegisterDog.jsx
                ├── DogManagement.jsx
                └── QRManagement.jsx
```

---

## ⚙️ Prerequisites

- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- npm

---

## 🚀 Setup & Run

### Step 1 — Clone / extract project
```bash
cd stray-dog-management
```

### Step 2 — Configure environment
Edit `server/.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/stray-dog-db
JWT_SECRET=your_secret_key_here
```

If using MongoDB Atlas, replace MONGO_URI with your Atlas connection string.

### Step 3 — Install all dependencies
```bash
# Install root tools
npm install

# Install server dependencies
cd server && npm install && cd ..

# Install client dependencies
cd client && npm install && cd ..
```

### Step 4 — Seed demo data
```bash
cd server && node seed.js
```

This creates:
- **Admin account**: `admin@ngo.org` / `admin123`
- **Demo dog**: `DOG001` linked to `QR-2024-001`
- **Unused QR codes**: `QR-2024-002`, `QR-2024-003`
- **Sample report**: `RPT001`

### Step 5 — Run both servers
```bash
# From the project root
npm run dev
```

Or run separately:
```bash
# Terminal 1 — backend
cd server && npm run dev

# Terminal 2 — frontend
cd client && npm run dev
```

### Step 6 — Open in browser
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **Admin login**: http://localhost:5173/admin/login
- **Demo dog QR**: http://localhost:5173/dog/QR-2024-001

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/admin/login` | ❌ | Admin login |
| GET | `/api/admin/dashboard` | ✅ | Dashboard stats |

### QR Codes
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/qr/generate` | ✅ | Generate QR codes |
| GET | `/api/qr` | ✅ | List all QR codes |
| GET | `/api/qr/:qrId/status` | ❌ | Check QR status |

### Dogs
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/dogs/register` | ✅ | Register new dog |
| GET | `/api/dogs` | ✅ | List all dogs |
| GET | `/api/dogs/by-qr/:qrId` | ❌ | Get dog by QR (public) |
| GET | `/api/dogs/:dogId` | ❌ | Get dog by ID (public) |
| PUT | `/api/dogs/:dogId/sterilize` | ✅ | Mark sterilized |
| POST | `/api/dogs/:dogId/vaccinate` | ✅ | Add vaccination |

### Reports
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/reports` | ❌ | Submit report (public) |
| GET | `/api/reports` | ✅ | List all reports |
| PUT | `/api/reports/:reportId/status` | ✅ | Update report status |

---

## 🔑 User Roles

| Role | Access |
|------|--------|
| **Public** | Scan QR → view dog profile, submit report |
| **Admin** | Login → manage all data, generate QR, update records |

---

## 🌟 Key Features

### QR Code Workflow
1. Admin generates QR codes on QR Management page
2. QR printed and attached to dog collar
3. Anyone scans QR with phone camera
4. If **unused** → redirects admin to dog registration
5. If **assigned** → shows full dog profile

### Location Verification
On dog profile page, field workers can tap "Verify Release Location".
The app compares current GPS to stored capture location:
- ✅ **Green**: Within 100m → safe to release
- ⛔ **Red**: More than 100m away → wrong location

### Citizen Reports
Anyone can report issues (aggressive dog, injured, sick, lost collar).
GPS is auto-captured. Reports appear in admin dashboard.

---

## 🧪 Demo Data (after seed)

```
Admin:    admin@ngo.org / admin123
Dog:      DOG001  |  Female  |  2 years  |  Ward 7
QR:       QR-2024-001 (assigned to DOG001)
          QR-2024-002 (unused)
          QR-2024-003 (unused)
Status:   Sterilized ✅  |  Vaccinated ✅
Report:   RPT001 - injured - pending
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Vite |
| Styling | Plain CSS (mobile-first) |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| QR Codes | qrcode npm package |
| GPS | Browser Geolocation API |

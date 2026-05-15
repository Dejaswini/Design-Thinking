# 🏥 UDHCP — Unified Digital Healthcare Platform

A full-stack MERN application for managing patient health records across Primary Health Centres (PHCs) with QR-based Aarogya CareCard identification.

## ✨ Features

| Feature | Status |
|---------|--------|
| 🔐 JWT Authentication + Role-Based Access Control | ✅ |
| 📱 QR-based Aarogya CareCard | ✅ |
| 📅 Hybrid Appointment System (Online + Walk-in) | ✅ |
| 🚨 Emergency Triage Alert System | ✅ |
| 🤖 AI Clinical Documentation (Speech-to-Text) | ✅ |
| 💊 Pharmacy Dashboard (Real-time Prescriptions) | ✅ |
| 📊 Real-time Queue Management (Socket.IO) | ✅ |
| 🛡️ Insurance & Government Scheme Integration | ✅ |
| 📋 Longitudinal Patient Records | ✅ |
| 🏥 Multi-PHC Support | ✅ |

## 👥 Roles

| Role | Access |
|------|--------|
| **Patient** | Dashboard, Book Appointments, QR CareCard, Medical Records, Prescriptions, Insurance |
| **Doctor** | Patient List, QR Scan, Visit Form, Queue Manager, AI Documentation |
| **Staff** | Patient Registration, QR Check-in, Queue Management |
| **Admin** | Full access + Insurance Scheme Management, Doctor/Patient overview |
| **Pharmacy** | Real-time Prescriptions, Mark as Dispensed |

## 🚀 Getting Started

### Prerequisites
- Node.js >= 18
- MongoDB running locally (`mongodb://localhost:27017/udhcp`)

### 1. Start Backend
```bash
cd server
npm install
node server.js
```
Server runs on: http://localhost:5000

### 2. Start Frontend
```bash
cd client
npm install
npm run dev
```
Frontend runs on: http://localhost:5173

## 🔑 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login (returns JWT) |
| GET | `/api/patients/:id` | Get patient record |
| GET | `/api/patients/qr/:qrToken` | Get patient by QR |
| GET | `/api/qr/generate/:patientId` | Generate QR code |
| POST | `/api/qr/scan` | Process QR scan |
| POST | `/api/appointments` | Book appointment |
| POST | `/api/appointments/walk-in` | Register walk-in |
| GET | `/api/appointments/slots/:doctorId/:date` | Get available slots |
| POST | `/api/visits` | Create visit record |
| POST | `/api/prescriptions` | Create prescription (auto-notifies pharmacy) |
| GET | `/api/prescriptions/pending` | Pharmacy: get pending |
| PATCH | `/api/prescriptions/:id/dispense` | Mark dispensed |
| GET | `/api/queue/:doctorId/:date` | Get queue |
| POST | `/api/queue/check-in` | Patient check-in |
| PATCH | `/api/queue/next` | Move to next patient |
| POST | `/api/ai/process-transcript` | Extract medical data from speech |

## 🏗️ Architecture

```
server/          ← Express.js + Socket.IO
├── models/      ← 8 Mongoose schemas
├── controllers/ ← 10 business logic files
├── routes/      ← 10 route files
├── middleware/  ← JWT auth + RBAC
└── utils/       ← QR generator + Triage engine

client/          ← React (Vite)
├── context/     ← Auth context
├── components/  ← Reusable UI components
│   ├── dashboard/   ← 5 role dashboards
│   ├── qr/          ← QR generator + scanner
│   ├── visits/      ← Visit form
│   ├── ai/          ← Clinical documentation
│   ├── triage/      ← Emergency alerts
│   └── insurance/   ← Scheme display
└── pages/       ← Route-level pages
```

## 🔌 Real-time Events (Socket.IO)

| Event | Direction | Description |
|-------|-----------|-------------|
| `new-prescription` | Server → Pharmacy | Auto-sent when doctor prescribes |
| `prescription-dispensed` | Server → All | When pharmacy marks dispensed |
| `queue-update` | Server → Staff/Doctor | Queue changes in real-time |
| `appointment-update` | Server → All | Appointment status changes |

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import Layout from './components/layout/Layout';

// Public pages
import Login from './pages/Login';
import Register from './pages/Register';

// Protected pages
import Dashboard from './pages/Dashboard';
import PatientProfile from './pages/PatientProfile';
import Appointments from './pages/Appointments';
import QRScan from './pages/QRScan';
import Insurance from './pages/Insurance';
import PatientsPage from './pages/PatientsPage';
import RegisterPatient from './pages/RegisterPatient';
import MyPrescriptions from './pages/MyPrescriptions';
import QueuePage from './pages/QueuePage';
import DoctorsPage from './pages/DoctorsPage';
import QRGenerator from './components/qr/QRGenerator';
import VisitForm from './components/visits/VisitForm';
import PharmacyDashboard from './components/dashboard/PharmacyDashboard';

function AuthLayout() {
  return (
    <ProtectedRoute>
      <Layout />
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Navigate to="/dashboard" />} />

          {/* All authenticated routes share the Layout */}
          <Route element={<AuthLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />

            {/* Patient */}
            <Route path="/appointments" element={<Appointments />} />
            <Route path="/my-records" element={<PatientProfile />} />
            <Route path="/my-prescriptions" element={<MyPrescriptions />} />
            <Route path="/my-qr" element={<QRGenerator />} />
            <Route path="/insurance" element={<Insurance />} />

            {/* Doctor */}
            <Route path="/visit/:patientId" element={<VisitForm />} />
            <Route path="/visit/:patientId/:appointmentId" element={<VisitForm />} />

            {/* Shared */}
            <Route path="/qr-scan" element={<QRScan />} />
            <Route path="/queue" element={<QueuePage />} />
            <Route path="/patients" element={<PatientsPage />} />
            <Route path="/patient/:id" element={<PatientProfile />} />
            <Route path="/register-patient" element={<RegisterPatient />} />
            <Route path="/doctors" element={<DoctorsPage />} />

            {/* Pharmacy */}
            <Route path="/prescriptions" element={<PharmacyDashboard />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

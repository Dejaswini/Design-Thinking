import { useAuth } from '../context/AuthContext';
import PatientDashboard from '../components/dashboard/PatientDashboard';
import DoctorDashboard from '../components/dashboard/DoctorDashboard';
import AdminDashboard from '../components/dashboard/AdminDashboard';
import StaffDashboard from '../components/dashboard/StaffDashboard';
import PharmacyDashboard from '../components/dashboard/PharmacyDashboard';

export default function Dashboard() {
  const { user } = useAuth();
  switch (user?.role) {
    case 'patient':   return <PatientDashboard />;
    case 'doctor':    return <DoctorDashboard />;
    case 'admin':     return <AdminDashboard />;
    case 'staff':     return <StaffDashboard />;
    case 'pharmacy':  return <PharmacyDashboard />;
    default:          return <div>Unknown role</div>;
  }
}

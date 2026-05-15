import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiHome, FiCalendar, FiUsers, FiCreditCard, FiFileText, FiActivity, FiSettings, FiLogOut, FiCamera, FiShield, FiPackage, FiHeart } from 'react-icons/fi';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const navItems = {
    patient: [
      { to: '/dashboard', icon: <FiHome />, label: 'Dashboard' },
      { to: '/appointments', icon: <FiCalendar />, label: 'Appointments' },
      { to: '/my-records', icon: <FiFileText />, label: 'Medical Records' },
      { to: '/my-prescriptions', icon: <FiPackage />, label: 'Prescriptions' },
      { to: '/my-qr', icon: <FiCreditCard />, label: 'Aarogya CareCard' },
      { to: '/insurance', icon: <FiShield />, label: 'Insurance' },
    ],
    doctor: [
      { to: '/dashboard', icon: <FiHome />, label: 'Dashboard' },
      { to: '/appointments', icon: <FiCalendar />, label: 'Appointments' },
      { to: '/queue', icon: <FiUsers />, label: 'Queue Manager' },
      { to: '/qr-scan', icon: <FiCamera />, label: 'Scan QR' },
      { to: '/patients', icon: <FiHeart />, label: 'Patients' },
    ],
    staff: [
      { to: '/dashboard', icon: <FiHome />, label: 'Dashboard' },
      { to: '/qr-scan', icon: <FiCamera />, label: 'Scan & Check-in' },
      { to: '/register-patient', icon: <FiUsers />, label: 'Register Patient' },
      { to: '/queue', icon: <FiActivity />, label: 'Queue Overview' },
      { to: '/appointments', icon: <FiCalendar />, label: 'Appointments' },
    ],
    admin: [
      { to: '/dashboard', icon: <FiHome />, label: 'Dashboard' },
      { to: '/patients', icon: <FiUsers />, label: 'All Patients' },
      { to: '/doctors', icon: <FiHeart />, label: 'Doctors' },
      { to: '/appointments', icon: <FiCalendar />, label: 'Appointments' },
      { to: '/insurance', icon: <FiShield />, label: 'Insurance Schemes' },
      { to: '/settings', icon: <FiSettings />, label: 'Settings' },
    ],
    pharmacy: [
      { to: '/dashboard', icon: <FiHome />, label: 'Dashboard' },
      { to: '/prescriptions', icon: <FiPackage />, label: 'Prescriptions' },
      { to: '/qr-scan', icon: <FiCamera />, label: 'Scan QR' },
    ],
  };

  const items = navItems[user?.role] || [];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">🏥</div>
        <div>
          <h2>UDHCP</h2>
          <span>Healthcare Platform</span>
        </div>
      </div>
      <nav className="sidebar-nav">
        <div className="nav-section">Main Menu</div>
        {items.map(item => (
          <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            {item.icon} {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div style={{ padding: '8px 14px', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px' }}>
          {user?.name} • <span className="badge badge-info" style={{ fontSize: '11px' }}>{user?.role}</span>
        </div>
        <button className="nav-item" onClick={handleLogout}><FiLogOut /> Logout</button>
      </div>
    </aside>
  );
}

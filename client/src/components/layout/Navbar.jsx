import { useAuth } from '../../context/AuthContext';
import { FiBell } from 'react-icons/fi';

export default function Navbar({ title }) {
  const { user } = useAuth();
  return (
    <header className="topbar">
      <h1>{title || 'Dashboard'}</h1>
      <div className="topbar-right">
        <div className="notification-bell">
          <FiBell />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), #00b894)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '14px', color: '#000' }}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <span style={{ fontSize: '14px', fontWeight: 500 }}>{user?.name}</span>
        </div>
      </div>
    </header>
  );
}

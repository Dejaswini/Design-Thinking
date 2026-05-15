import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import { FiUsers, FiCalendar, FiActivity, FiClock } from 'react-icons/fi';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState({ today: 0, total: 0, walkins: 0, completed: 0 });

  useEffect(() => {
    if (user?.linkedDoctorId) {
      const did = user.linkedDoctorId._id || user.linkedDoctorId;
      const today = new Date().toISOString().split('T')[0];
      API.get(`/appointments/doctor/${did}?date=${today}`).then(r => {
        const appts = r.data.appointments || [];
        setAppointments(appts);
        setStats({ today: appts.length, total: appts.length, walkins: appts.filter(a => a.type === 'walk-in').length, completed: appts.filter(a => a.status === 'completed').length });
      }).catch(() => {});
    }
  }, [user]);

  return (
    <div>
      <h2 style={{ marginBottom: '24px' }}>Good {new Date().getHours() < 12 ? 'Morning' : 'Afternoon'},{user?.name} 👋</h2>
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-icon teal"><FiCalendar /></div><h3>{stats.today}</h3><p>Today's Appointments</p></div>
        <div className="stat-card"><div className="stat-icon blue"><FiUsers /></div><h3>{stats.walkins}</h3><p>Walk-in Patients</p></div>
        <div className="stat-card"><div className="stat-icon purple"><FiActivity /></div><h3>{stats.completed}</h3><p>Completed Today</p></div>
        <div className="stat-card"><div className="stat-icon orange"><FiClock /></div><h3>{stats.today - stats.completed}</h3><p>Remaining</p></div>
      </div>

      <div className="glass-card" style={{ marginBottom: '24px' }}>
        <div className="section-header">
          <h2>Today's Patients</h2>
          <div style={{ display: 'flex', gap: '8px' }}>
            <Link to="/qr-scan" className="btn btn-primary btn-sm">📷 Scan QR</Link>
            <Link to="/queue" className="btn btn-secondary btn-sm">Queue Manager</Link>
          </div>
        </div>
        {appointments.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No appointments for today.</p> :
          <table className="data-table">
            <thead><tr><th>Patient</th><th>Type</th><th>Time</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {appointments.map(a => (
                <tr key={a._id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{a.patientId?.userId?.name || 'Unknown'}</td>
                  <td><span className={`badge ${a.type === 'online' ? 'badge-info' : 'badge-purple'}`}>{a.type}</span></td>
                  <td>{a.timeSlot?.start || 'Walk-in'}</td>
                  <td><span className={`badge ${a.status === 'completed' ? 'badge-success' : a.status === 'in-progress' ? 'badge-warning' : 'badge-info'}`}>{a.status}</span></td>
                  <td>
                    {a.status !== 'completed' && (
                      <Link to={`/visit/${a.patientId?._id || a.patientId}/${a._id}`} className="btn btn-primary btn-sm">Start Visit</Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        }
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import { FiCalendar, FiFileText, FiCreditCard, FiClock } from 'react-icons/fi';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ appointments: 0, visits: 0, prescriptions: 0 });
  const [appointments, setAppointments] = useState([]);
  const [visits, setVisits] = useState([]);

  useEffect(() => {
    if (user?.linkedPatientId) {
      const pid = user.linkedPatientId._id || user.linkedPatientId;
      API.get(`/appointments/patient/${pid}`).then(r => { setAppointments(r.data.appointments?.slice(0, 5) || []); setStats(p => ({ ...p, appointments: r.data.count || 0 })); }).catch(() => {});
      API.get(`/visits/patient/${pid}`).then(r => { setVisits(r.data.visits?.slice(0, 5) || []); setStats(p => ({ ...p, visits: r.data.count || 0 })); }).catch(() => {});
      API.get(`/prescriptions/patient/${pid}`).then(r => setStats(p => ({ ...p, prescriptions: r.data.count || 0 }))).catch(() => {});
    }
  }, [user]);

  return (
    <div>
      <h2 style={{ marginBottom: '24px' }}>Welcome back, {user?.name} 👋</h2>
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-icon teal"><FiCalendar /></div><h3>{stats.appointments}</h3><p>Appointments</p></div>
        <div className="stat-card"><div className="stat-icon blue"><FiFileText /></div><h3>{stats.visits}</h3><p>Total Visits</p></div>
        <div className="stat-card"><div className="stat-icon purple"><FiCreditCard /></div><h3>{stats.prescriptions}</h3><p>Prescriptions</p></div>
        <div className="stat-card"><div className="stat-icon orange"><FiClock /></div><h3>{appointments.filter(a => a.status === 'scheduled').length}</h3><p>Upcoming</p></div>
      </div>

      <div className="two-col">
        <div className="glass-card">
          <div className="section-header">
            <h2>Upcoming Appointments</h2>
            <Link to="/appointments" className="btn btn-secondary btn-sm">View All</Link>
          </div>
          {appointments.length === 0 ? <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>No appointments yet.</p> :
            appointments.filter(a => a.status !== 'cancelled').slice(0, 3).map(a => (
              <div key={a._id} style={{ padding: '12px 0', borderBottom: '1px solid var(--border-glass)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ fontWeight: 600, fontSize: '14px' }}>{a.doctorId?.userId?.name || 'Unknown'}</p>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(a.date).toLocaleDateString()} • {a.timeSlot?.start || 'Walk-in'}</p>
                </div>
                <span className={`badge ${a.status === 'scheduled' ? 'badge-info' : a.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>{a.status}</span>
              </div>
            ))
          }
        </div>

        <div className="glass-card">
          <div className="section-header">
            <h2>Recent Visits</h2>
            <Link to="/my-records" className="btn btn-secondary btn-sm">View All</Link>
          </div>
          {visits.length === 0 ? <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>No visit records yet.</p> :
            visits.slice(0, 3).map(v => (
              <div key={v._id} style={{ padding: '12px 0', borderBottom: '1px solid var(--border-glass)' }}>
                <p style={{ fontWeight: 600, fontSize: '14px' }}>{v.diagnosis?.join(', ') || 'General Checkup'}</p>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(v.visitDate).toLocaleDateString()} • {v.phcName} • Dr. {v.doctorId?.userId?.name || 'Unknown'}</p>
              </div>
            ))
          }
        </div>
      </div>

      <div style={{ marginTop: '24px', display: 'flex', gap: '12px' }}>
        <Link to="/appointments" className="btn btn-primary">📅 Book Appointment</Link>
        <Link to="/my-qr" className="btn btn-secondary">📱 View Aarogya CareCard</Link>
      </div>
    </div>
  );
}

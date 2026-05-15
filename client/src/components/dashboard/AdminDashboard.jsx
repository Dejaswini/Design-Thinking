import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { Link } from 'react-router-dom';
import { FiUsers, FiCalendar, FiActivity, FiShield } from 'react-icons/fi';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ patients: 0, doctors: 0, schemes: 0 });

  useEffect(() => {
    API.get('/patients').then(r => setStats(p => ({ ...p, patients: r.data.count || 0 }))).catch(() => {});
    API.get('/doctors').then(r => setStats(p => ({ ...p, doctors: r.data.count || 0 }))).catch(() => {});
    API.get('/insurance/schemes').then(r => setStats(p => ({ ...p, schemes: r.data.schemes?.length || 0 }))).catch(() => {});
  }, []);

  return (
    <div>
      <h2 style={{ marginBottom: '24px' }}>Admin Dashboard 🔑</h2>
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-icon teal"><FiUsers /></div><h3>{stats.patients}</h3><p>Total Patients</p></div>
        <div className="stat-card"><div className="stat-icon blue"><FiActivity /></div><h3>{stats.doctors}</h3><p>Doctors</p></div>
        <div className="stat-card"><div className="stat-icon purple"><FiShield /></div><h3>{stats.schemes}</h3><p>Insurance Schemes</p></div>
        <div className="stat-card"><div className="stat-icon orange"><FiCalendar /></div><h3>1</h3><p>Active PHCs</p></div>
      </div>
      <div className="two-col">
        <div className="glass-card">
          <h2 style={{ marginBottom: '16px' }}>Quick Actions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Link to="/register-patient" className="btn btn-secondary">Register New Patient</Link>
            <Link to="/patients" className="btn btn-secondary">View All Patients</Link>
            <Link to="/doctors" className="btn btn-secondary">View All Doctors</Link>
            <Link to="/insurance" className="btn btn-secondary">Manage Insurance Schemes</Link>
          </div>
        </div>
        <div className="glass-card">
          <h2 style={{ marginBottom: '16px' }}>System Info</h2>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 2 }}>
            <p>🏥 Platform: UDHCP v1.0</p>
            <p>📡 Database: MongoDB (Connected)</p>
            <p>🔐 Auth: JWT + RBAC</p>
            <p>📱 QR System: Active</p>
            <p>🤖 AI Documentation: Enabled</p>
          </div>
        </div>
      </div>
    </div>
  );
}

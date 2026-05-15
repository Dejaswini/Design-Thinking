import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiCamera, FiUsers, FiCalendar, FiActivity } from 'react-icons/fi';

export default function StaffDashboard() {
  return (
    <div>
      <h2 style={{ marginBottom: '24px' }}>Staff Dashboard 📋</h2>
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-icon teal"><FiCamera /></div><h3>QR</h3><p>Scan & Check-in</p></div>
        <div className="stat-card"><div className="stat-icon blue"><FiUsers /></div><h3>+</h3><p>Register Patient</p></div>
        <div className="stat-card"><div className="stat-icon purple"><FiActivity /></div><h3>Queue</h3><p>Manage Queue</p></div>
        <div className="stat-card"><div className="stat-icon orange"><FiCalendar /></div><h3>Appts</h3><p>Appointments</p></div>
      </div>
      <div className="two-col">
        <div className="glass-card">
          <h2 style={{ marginBottom: '16px' }}>Quick Actions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Link to="/qr-scan" className="btn btn-primary">📷 Scan Patient QR</Link>
            <Link to="/register-patient" className="btn btn-secondary">👤 Register New Patient</Link>
            <Link to="/queue" className="btn btn-secondary">📊 View Queue</Link>
            <Link to="/appointments" className="btn btn-secondary">📅 Manage Appointments</Link>
          </div>
        </div>
        <div className="glass-card">
          <h2 style={{ marginBottom: '16px' }}>Instructions</h2>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
            <p>1️⃣ Scan patient QR for quick check-in</p>
            <p>2️⃣ Register walk-in patients</p>
            <p>3️⃣ Add patients to doctor queue</p>
            <p>4️⃣ Monitor queue and wait times</p>
          </div>
        </div>
      </div>
    </div>
  );
}

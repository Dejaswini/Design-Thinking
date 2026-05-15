import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';

export default function MyPrescriptions() {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const pid = user?.linkedPatientId?._id || user?.linkedPatientId;
    if (pid) {
      API.get(`/prescriptions/patient/${pid}`)
        .then(r => { setPrescriptions(r.data.prescriptions || []); setLoading(false); })
        .catch(() => setLoading(false));
    } else setLoading(false);
  }, [user]);

  if (loading) return <div className="spinner"></div>;

  return (
    <div>
      <h2 style={{ marginBottom: '24px' }}>My Prescriptions 💊</h2>
      {prescriptions.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '48px' }}>
          <p style={{ fontSize: '40px', marginBottom: '12px' }}>💊</p>
          <p style={{ color: 'var(--text-muted)' }}>No prescriptions yet.</p>
        </div>
      ) : (
        prescriptions.map(rx => (
          <div key={rx._id} className="rx-card">
            <div className="rx-header">
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Dr. {rx.doctorName}</h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(rx.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              </div>
              <span className={`badge ${rx.status === 'dispensed' ? 'badge-success' : rx.status === 'partially-dispensed' ? 'badge-purple' : 'badge-warning'}`}>
                {rx.status === 'dispensed' ? '✅ Dispensed' : rx.status === 'partially-dispensed' ? '⚡ Partial' : '⏳ Pending'}
              </span>
            </div>
            <div className="rx-meds">
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '8px' }}>MEDICATIONS</p>
              {rx.medications?.map((m, i) => (
                <div key={i} className="rx-med-item">
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>💊 {m.name}</span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{m.dosage} • {m.frequency} • {m.duration}</span>
                </div>
              ))}
            </div>
            {rx.notes && <p style={{ marginTop: '12px', fontSize: '13px', color: 'var(--text-muted)', borderTop: '1px solid var(--border-glass)', paddingTop: '8px' }}>📝 {rx.notes}</p>}
          </div>
        ))
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import API from '../api/axios';
import { FiActivity } from 'react-icons/fi';

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/doctors')
      .then(r => { setDoctors(r.data.doctors || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2 style={{ marginBottom: '24px' }}>Doctors 👨‍⚕️</h2>
      <div className="glass-card">
        {loading ? <div className="spinner"></div> : (
          <table className="data-table">
            <thead>
              <tr><th>Name</th><th>Specialization</th><th>Department</th><th>PHC</th><th>License</th><th>Status</th></tr>
            </thead>
            <tbody>
              {doctors.map(d => (
                <tr key={d._id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}> {d.userId?.name || 'N/A'}</td>
                  <td>{d.specialization}</td>
                  <td>{d.department}</td>
                  <td>{d.assignedPHC}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{d.licenseNumber}</td>
                  <td><span className={`badge ${d.isAvailable ? 'badge-success' : 'badge-danger'}`}>{d.isAvailable ? 'Available' : 'Unavailable'}</span></td>
                </tr>
              ))}
              {doctors.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px' }}>No doctors registered</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import BookAppointment from '../components/appointments/BookAppointment';

export default function Appointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [view, setView] = useState('list');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = user?.linkedPatientId?._id || user?.linkedPatientId || user?.linkedDoctorId?._id || user?.linkedDoctorId;
    if (!id) { setLoading(false); return; }
    const endpoint = user?.role === 'patient' ? `/appointments/patient/${id}` : `/appointments/doctor/${id}`;
    API.get(endpoint)
      .then(r => { setAppointments(r.data.appointments || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [user]);

  const handleCancel = async (apptId) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await API.patch(`/appointments/${apptId}/status`, { status: 'cancelled' });
      setAppointments(prev => prev.map(a => a._id === apptId ? { ...a, status: 'cancelled' } : a));
    } catch (err) { alert('Failed to cancel'); }
  };

  const statusColor = { scheduled: 'badge-info', 'checked-in': 'badge-warning', 'in-progress': 'badge-warning', completed: 'badge-success', cancelled: 'badge-danger' };

  return (
    <div>
      <div className="section-header">
        <h2>Appointments 📅</h2>
        {user?.role === 'patient' && (
          <div className="tabs" style={{ margin: 0 }}>
            <button className={`tab ${view === 'list' ? 'active' : ''}`} onClick={() => setView('list')}>My Appointments</button>
            <button className={`tab ${view === 'book' ? 'active' : ''}`} onClick={() => setView('book')}>Book New</button>
          </div>
        )}
      </div>

      {view === 'book' ? <BookAppointment /> : (
        <>
          {loading ? <div className="spinner"></div> : (
            <div className="glass-card">
              {appointments.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '48px' }}>
                  <p style={{ fontSize: '40px', marginBottom: '12px' }}>📅</p>
                  <p style={{ color: 'var(--text-muted)' }}>No appointments found.</p>
                  {user?.role === 'patient' && <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={() => setView('book')}>Book Appointment</button>}
                </div>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{user?.role === 'patient' ? 'Doctor' : 'Patient'}</th>
                      <th>Type</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Status</th>
                      {user?.role === 'patient' && <th>Action</th>}
                      {user?.role === 'doctor' && <th>Action</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map(a => (
                      <tr key={a._id}>
                        <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {user?.role === 'patient' ? `Dr. ${a.doctorId?.userId?.name || 'N/A'}` : a.patientId?.userId?.name || 'N/A'}
                        </td>
                        <td><span className={`badge ${a.type === 'online' ? 'badge-info' : 'badge-purple'}`}>{a.type}</span></td>
                        <td>{new Date(a.date).toLocaleDateString()}</td>
                        <td>{a.timeSlot?.start || 'Walk-in'}</td>
                        <td><span className={`badge ${statusColor[a.status] || 'badge-info'}`}>{a.status}</span></td>
                        {user?.role === 'patient' && (
                          <td>{a.status === 'scheduled' && <button className="btn btn-danger btn-sm" onClick={() => handleCancel(a._id)}>Cancel</button>}</td>
                        )}
                        {user?.role === 'doctor' && (
                          <td>{a.status !== 'completed' && a.status !== 'cancelled' && (
                            <a href={`/visit/${a.patientId?._id}/${a._id}`} className="btn btn-primary btn-sm">Start Visit</a>
                          )}</td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

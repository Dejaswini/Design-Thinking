import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../api/axios';
import { io } from 'socket.io-client';

export default function QueueManager() {
  const { user } = useAuth();
  const [queue, setQueue] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');

  useEffect(() => {
    API.get('/doctors').then(r => {
      setDoctors(r.data.doctors || []);
      if (user?.role === 'doctor' && user?.linkedDoctorId) {
        const did = user.linkedDoctorId._id || user.linkedDoctorId;
        setSelectedDoctor(did);
      }
    }).catch(() => {});

    const socket = io('http://localhost:5000');
    socket.on('queue-update', (data) => { setQueue(data.queue); });
    return () => socket.disconnect();
  }, [user]);

  useEffect(() => {
    if (selectedDoctor) {
      const today = new Date().toISOString().split('T')[0];
      API.get(`/queue/${selectedDoctor}/${today}`).then(r => setQueue(r.data.queue)).catch(() => {});
    }
  }, [selectedDoctor]);

  const handleNext = async () => {
    try {
      const res = await API.patch('/queue/next', { doctorId: selectedDoctor });
      setQueue(res.data.queue);
    } catch (err) { console.error(err); }
  };

  const entries = queue?.entries || [];
  const currentPos = queue?.currentlyServing || 0;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2>Queue Manager 📊</h2>
        {user?.role === 'doctor' && <button className="btn btn-primary" onClick={handleNext}>⏭️ Next Patient</button>}
      </div>

      {user?.role !== 'doctor' && (
        <div className="form-group" style={{ maxWidth: '400px', marginBottom: '24px' }}>
          <label>Select Doctor</label>
          <select className="form-control" value={selectedDoctor} onChange={e => setSelectedDoctor(e.target.value)}>
            <option value="">Choose doctor...</option>
            {doctors.map(d => <option key={d._id} value={d._id}>Dr. {d.userId?.name}</option>)}
          </select>
        </div>
      )}

      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
          <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Total in queue: {entries.length}</span>
          <span style={{ fontSize: '14px', color: 'var(--accent)' }}>Serving: #{currentPos}</span>
        </div>
        <div className="queue-list">
          {entries.length === 0 ? <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '32px' }}>Queue is empty</p> :
            entries.map((entry, i) => (
              <div key={i} className={`queue-item ${entry.status === 'in-progress' ? 'current' : ''}`}>
                <div className="position">{entry.position}</div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, fontSize: '14px' }}>{entry.patientName || 'Patient'}</p>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Check-in: {new Date(entry.checkInTime).toLocaleTimeString()}</p>
                </div>
                <span className={`badge ${entry.status === 'in-progress' ? 'badge-success' : entry.status === 'completed' ? 'badge-info' : entry.status === 'skipped' ? 'badge-danger' : 'badge-warning'}`}>
                  {entry.status}
                </span>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  );
}

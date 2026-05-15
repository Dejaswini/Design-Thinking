import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../api/axios';
import { io } from 'socket.io-client';
import { FiPackage, FiBell, FiCheck, FiSearch } from 'react-icons/fi';

export default function PharmacyDashboard() {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState([]);
  const [filter, setFilter] = useState('pending');
  const [search, setSearch] = useState('');
  const [newCount, setNewCount] = useState(0);

  useEffect(() => {
    loadPrescriptions();
    const socket = io('http://localhost:5000');
    const phc = user?.assignedPHC || 'PHC-Main';
    socket.emit('join-pharmacy', phc);
    socket.on('new-prescription', (data) => {
      setPrescriptions(prev => [{ ...data, _id: data.prescriptionId, createdAt: new Date().toISOString() }, ...prev]);
      setNewCount(prev => prev + 1);
    });
    socket.on('prescription-dispensed', (data) => {
      setPrescriptions(prev => prev.map(p => p._id === data.prescriptionId ? { ...p, status: data.status } : p));
    });
    return () => socket.disconnect();
  }, [user]);

  const loadPrescriptions = async () => {
    try {
      const phc = user?.assignedPHC || 'PHC-Main';
      const statusParam = filter === 'all' ? '' : filter;
      const res = await API.get(`/prescriptions/pending?status=${statusParam}&phcName=${phc}`);
      setPrescriptions(res.data.prescriptions || []);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { loadPrescriptions(); }, [filter]);

  const handleDispense = async (id, status) => {
    try {
      await API.patch(`/prescriptions/${id}/dispense`, { status });
      setPrescriptions(prev => prev.map(p => p._id === id ? { ...p, status, dispensedAt: new Date().toISOString() } : p));
    } catch (err) { console.error(err); }
  };

  const filtered = prescriptions.filter(p => {
    if (search) {
      const s = search.toLowerCase();
      return p.patientName?.toLowerCase().includes(s) || p.patientUHID?.toLowerCase().includes(s);
    }
    return true;
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <h2>Pharmacy Dashboard 💊</h2>
        <div className="notification-bell" onClick={() => setNewCount(0)}>
          <FiBell />
          {newCount > 0 && <span className="notification-count">{newCount}</span>}
        </div>
      </div>
      <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '24px' }}>
        Managing prescriptions for: <strong>{user?.assignedPHC || 'PHC-Main'}</strong>
      </p>

      <div className="stats-grid">
        <div className="stat-card"><div className="stat-icon orange"><FiPackage /></div><h3>{prescriptions.filter(p => p.status === 'pending').length}</h3><p>Pending</p></div>
        <div className="stat-card"><div className="stat-icon teal"><FiCheck /></div><h3>{prescriptions.filter(p => p.status === 'dispensed').length}</h3><p>Dispensed</p></div>
        <div className="stat-card"><div className="stat-icon purple"><FiPackage /></div><h3>{prescriptions.length}</h3><p>Total Today</p></div>
      </div>

      <div className="glass-card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="tabs">
            {['pending', 'dispensed', 'partially-dispensed', 'all'].map(f => (
              <button key={f} className={`tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
                {f === 'partially-dispensed' ? 'Partial' : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <FiSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input className="form-control" placeholder="Search by patient name or UHID..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '36px' }} />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '48px' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '16px' }}>No prescriptions found</p>
        </div>
      ) : (
        filtered.map(rx => (
          <div key={rx._id} className="rx-card">
            <div className="rx-header">
              <div className="rx-patient">
                <div className="rx-avatar">{rx.patientName?.charAt(0) || '?'}</div>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 600 }}>{rx.patientName || 'Unknown'}</h3>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>UHID: {rx.patientUHID || 'N/A'} • {rx.doctorName || 'Unknown'}</p>
                </div>
              </div>
              <span className={`badge ${rx.status === 'pending' ? 'badge-warning' : rx.status === 'dispensed' ? 'badge-success' : 'badge-purple'}`}>
                {rx.status}
              </span>
            </div>
            <div className="rx-meds">
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: 600 }}>MEDICATIONS</p>
              {(rx.medications || []).map((med, i) => (
                <div key={i} className="rx-med-item">
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>💊 {med.name}</span>
                  <span>{med.dosage} • {med.frequency} • {med.duration}</span>
                </div>
              ))}
            </div>
            {rx.status === 'pending' && (
              <div style={{ marginTop: '16px', display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button className="btn btn-secondary btn-sm" onClick={() => handleDispense(rx._id, 'partially-dispensed')}>Partial Dispense</button>
                <button className="btn btn-primary btn-sm" onClick={() => handleDispense(rx._id, 'dispensed')}>✓ Mark Dispensed</button>
              </div>
            )}
            {rx.dispensedAt && <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '8px', textAlign: 'right' }}>Dispensed: {new Date(rx.dispensedAt).toLocaleString()}</p>}
          </div>
        ))
      )}
    </div>
  );
}

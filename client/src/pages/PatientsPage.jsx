import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { FiSearch } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

export default function PatientsPage() {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/patients')
      .then(r => { setPatients(r.data.patients || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = patients.filter(p => {
    const name = p.userId?.name?.toLowerCase() || '';
    const uhid = p.uhid?.toLowerCase() || '';
    const s = search.toLowerCase();
    return name.includes(s) || uhid.includes(s);
  });

  return (
    <div>
      <div className="section-header">
        <h2>Patients 👥</h2>
        <div style={{ position: 'relative', width: '300px' }}>
          <FiSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="form-control" placeholder="Search by name or UHID..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '36px' }} />
        </div>
      </div>
      <div className="glass-card">
        {loading ? <div className="spinner"></div> : (
          <table className="data-table">
            <thead>
              <tr><th>Name</th><th>UHID</th><th>Blood</th><th>PHC</th><th>Risk</th><th>Action</th></tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p._id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{p.userId?.name || 'N/A'}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{p.uhid}</td>
                  <td><span className="badge badge-info">{p.bloodGroup}</span></td>
                  <td>{p.registeredPHC}</td>
                  <td>
                    {p.riskFlags?.isChild && <span className="badge badge-warning" style={{ marginRight: '4px' }}>👶</span>}
                    {p.riskFlags?.isElderly && <span className="badge badge-warning" style={{ marginRight: '4px' }}>👴</span>}
                    {p.riskFlags?.isCritical && <span className="badge badge-danger">🔴</span>}
                    {!p.riskFlags?.isChild && !p.riskFlags?.isElderly && !p.riskFlags?.isCritical && <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Normal</span>}
                  </td>
                  <td>
                    <button className="btn btn-primary btn-sm" onClick={() => navigate(`/patient/${p._id}`)}>View</button>
                    {user?.role === 'doctor' && (
                      <button className="btn btn-secondary btn-sm" style={{ marginLeft: '6px' }} onClick={() => navigate(`/visit/${p._id}`)}>Start Visit</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

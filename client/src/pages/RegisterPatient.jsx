import { useState } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function RegisterPatient() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', password: 'Patient@123', phone: '', role: 'patient',
    dateOfBirth: '', gender: 'male', bloodGroup: 'Unknown', aadhaarNumber: '',
    address: { street: '', city: '', state: '', pincode: '' },
    allergies: [], chronicConditions: [],
    emergencyName: '', emergencyPhone: '', emergencyRelation: '',
    newAllergy: '', newAllergyLevel: 'mild', newCondition: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('address.')) setForm(p => ({ ...p, address: { ...p.address, [name.split('.')[1]]: value } }));
    else setForm(p => ({ ...p, [name]: value }));
  };

  const addAllergy = () => {
    if (form.newAllergy.trim()) {
      setForm(p => ({ ...p, allergies: [...p.allergies, { name: p.newAllergy.trim(), severity: p.newAllergyLevel }], newAllergy: '' }));
    }
  };

  const addCondition = () => {
    if (form.newCondition.trim()) {
      setForm(p => ({ ...p, chronicConditions: [...p.chronicConditions, p.newCondition.trim()], newCondition: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setSuccess('');
    try {
      await API.post('/auth/register', {
        name: form.name, email: form.email, password: form.password, phone: form.phone, role: 'patient',
        dateOfBirth: form.dateOfBirth, gender: form.gender, bloodGroup: form.bloodGroup,
        aadhaarNumber: form.aadhaarNumber, address: form.address,
        allergies: form.allergies, chronicConditions: form.chronicConditions,
        emergencyContact: { name: form.emergencyName, phone: form.emergencyPhone, relation: form.emergencyRelation },
        assignedPHC: user?.assignedPHC || 'PHC-Main'
      });
      setSuccess('Patient registered successfully! ✅');
      setTimeout(() => navigate('/patients'), 2000);
    } catch (err) { setError(err.response?.data?.message || 'Registration failed'); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <h2 style={{ marginBottom: '24px' }}>Register New Patient 👤</h2>
      {success && <div style={{ background: 'var(--success-bg)', color: 'var(--success)', padding: '12px 16px', borderRadius: 'var(--radius-sm)', marginBottom: '16px' }}>{success}</div>}
      {error && <div className="error-msg">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="glass-card" style={{ marginBottom: '20px' }}>
          <h3 style={{ marginBottom: '16px' }}>Personal Information</h3>
          <div className="two-col">
            <div className="form-group"><label>Full Name *</label><input className="form-control" name="name" value={form.name} onChange={handleChange} required /></div>
            <div className="form-group"><label>Email *</label><input className="form-control" type="email" name="email" value={form.email} onChange={handleChange} required /></div>
            <div className="form-group"><label>Phone</label><input className="form-control" name="phone" value={form.phone} onChange={handleChange} /></div>
            <div className="form-group"><label>Aadhaar Number</label><input className="form-control" name="aadhaarNumber" value={form.aadhaarNumber} onChange={handleChange} /></div>
            <div className="form-group"><label>Date of Birth</label><input className="form-control" type="date" name="dateOfBirth" value={form.dateOfBirth} onChange={handleChange} /></div>
            <div className="form-group"><label>Gender</label>
              <select className="form-control" name="gender" value={form.gender} onChange={handleChange}>
                <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
              </select>
            </div>
            <div className="form-group"><label>Blood Group</label>
              <select className="form-control" name="bloodGroup" value={form.bloodGroup} onChange={handleChange}>
                {['A+','A-','B+','B-','AB+','AB-','O+','O-','Unknown'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ marginBottom: '20px' }}>
          <h3 style={{ marginBottom: '16px' }}>Address</h3>
          <div className="two-col">
            <div className="form-group"><label>Street</label><input className="form-control" name="address.street" value={form.address.street} onChange={handleChange} /></div>
            <div className="form-group"><label>City</label><input className="form-control" name="address.city" value={form.address.city} onChange={handleChange} /></div>
            <div className="form-group"><label>State</label><input className="form-control" name="address.state" value={form.address.state} onChange={handleChange} /></div>
            <div className="form-group"><label>Pincode</label><input className="form-control" name="address.pincode" value={form.address.pincode} onChange={handleChange} /></div>
          </div>
        </div>

        <div className="glass-card" style={{ marginBottom: '20px' }}>
          <h3 style={{ marginBottom: '16px' }}>Emergency Contact</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div className="form-group"><label>Name</label><input className="form-control" name="emergencyName" value={form.emergencyName} onChange={handleChange} /></div>
            <div className="form-group"><label>Phone</label><input className="form-control" name="emergencyPhone" value={form.emergencyPhone} onChange={handleChange} /></div>
            <div className="form-group"><label>Relation</label><input className="form-control" name="emergencyRelation" value={form.emergencyRelation} onChange={handleChange} placeholder="Father / Mother / Spouse" /></div>
          </div>
        </div>

        <div className="two-col" style={{ marginBottom: '20px' }}>
          <div className="glass-card">
            <h3 style={{ marginBottom: '12px' }}>Allergies ⚠️</h3>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
              <input className="form-control" placeholder="Allergy name..." value={form.newAllergy} onChange={e => setForm(p => ({ ...p, newAllergy: e.target.value }))} />
              <select className="form-control" style={{ width: '120px' }} value={form.newAllergyLevel} onChange={e => setForm(p => ({ ...p, newAllergyLevel: e.target.value }))}>
                <option value="mild">Mild</option><option value="moderate">Moderate</option><option value="severe">Severe</option>
              </select>
              <button type="button" className="btn btn-primary btn-sm" onClick={addAllergy}>+</button>
            </div>
            <div className="tag-list">
              {form.allergies.map((a, i) => (
                <span key={i} className="tag" style={{ background: a.severity === 'severe' ? 'var(--danger-bg)' : 'var(--warning-bg)', color: a.severity === 'severe' ? 'var(--danger)' : 'var(--warning)' }}>
                  {a.name} ({a.severity}) <span className="remove" onClick={() => setForm(p => ({ ...p, allergies: p.allergies.filter((_, j) => j !== i) }))}>×</span>
                </span>
              ))}
            </div>
          </div>
          <div className="glass-card">
            <h3 style={{ marginBottom: '12px' }}>Chronic Conditions</h3>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
              <input className="form-control" placeholder="Add condition..." value={form.newCondition} onChange={e => setForm(p => ({ ...p, newCondition: e.target.value }))} />
              <button type="button" className="btn btn-primary btn-sm" onClick={addCondition}>+</button>
            </div>
            <div className="tag-list">
              {form.chronicConditions.map((c, i) => (
                <span key={i} className="tag">{c} <span className="remove" onClick={() => setForm(p => ({ ...p, chronicConditions: p.chronicConditions.filter((_, j) => j !== i) }))}>×</span></span>
              ))}
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ marginBottom: '20px' }}>
          <div className="form-group">
            <label>Default Password for Patient</label>
            <input className="form-control" name="password" value={form.password} onChange={handleChange} />
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Patient can change this on first login.</p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-primary btn-lg" type="submit" disabled={loading}>
            {loading ? 'Registering...' : '✓ Register Patient'}
          </button>
          <button type="button" className="btn btn-secondary btn-lg" onClick={() => navigate(-1)}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

import InsurancePanel from '../components/insurance/InsurancePanel';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import API from '../api/axios';

export default function Insurance() {
  const { user } = useAuth();
  const [schemes, setSchemes] = useState([]);
  const [newScheme, setNewScheme] = useState({ name: '', type: 'government', description: '', maxCoverage: '', eligibilityCriteria: '' });
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const patientId = user?.role === 'patient' ? (user?.linkedPatientId?._id || user?.linkedPatientId) : null;

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await API.post('/insurance/schemes', { ...newScheme, maxCoverage: Number(newScheme.maxCoverage), validStates: [] });
      setShowForm(false);
      setNewScheme({ name: '', type: 'government', description: '', maxCoverage: '', eligibilityCriteria: '' });
    } catch (err) { alert('Failed to create scheme'); }
    finally { setSaving(false); }
  };

  return (
    <div>
      {user?.role === 'admin' && (
        <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Add Scheme'}
          </button>
        </div>
      )}
      {showForm && (
        <div className="glass-card" style={{ marginBottom: '24px' }}>
          <h3 style={{ marginBottom: '16px' }}>New Insurance Scheme</h3>
          <form onSubmit={handleCreate}>
            <div className="two-col">
              <div className="form-group">
                <label>Scheme Name</label>
                <input className="form-control" value={newScheme.name} onChange={e => setNewScheme(p => ({ ...p, name: e.target.value }))} required placeholder="Ayushman Bharat" />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select className="form-control" value={newScheme.type} onChange={e => setNewScheme(p => ({ ...p, type: e.target.value }))}>
                  <option value="government">Government</option>
                  <option value="private">Private</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea className="form-control" rows={2} value={newScheme.description} onChange={e => setNewScheme(p => ({ ...p, description: e.target.value }))} required />
            </div>
            <div className="two-col">
              <div className="form-group">
                <label>Max Coverage (₹)</label>
                <input className="form-control" type="number" value={newScheme.maxCoverage} onChange={e => setNewScheme(p => ({ ...p, maxCoverage: e.target.value }))} placeholder="500000" />
              </div>
              <div className="form-group">
                <label>Eligibility Criteria</label>
                <input className="form-control" value={newScheme.eligibilityCriteria} onChange={e => setNewScheme(p => ({ ...p, eligibilityCriteria: e.target.value }))} placeholder="BPL families, annual income < 2.5L" />
              </div>
            </div>
            <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Create Scheme'}</button>
          </form>
        </div>
      )}
      <InsurancePanel patientId={patientId} />
    </div>
  );
}

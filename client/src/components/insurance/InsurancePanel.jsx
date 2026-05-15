import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { FiShield } from 'react-icons/fi';

export default function InsurancePanel({ patientId }) {
  const [schemes, setSchemes] = useState([]);
  const [insurance, setInsurance] = useState(null);

  useEffect(() => {
    if (patientId) {
      API.get(`/insurance/eligible/${patientId}`).then(r => {
        setSchemes(r.data.eligible || []);
        setInsurance(r.data.insuranceDetails);
      }).catch(() => {});
    } else {
      API.get('/insurance/schemes').then(r => setSchemes(r.data.schemes || [])).catch(() => {});
    }
  }, [patientId]);

  return (
    <div>
      <h2 style={{ marginBottom: '24px' }}>Insurance & Schemes <FiShield style={{ verticalAlign: 'middle' }} /></h2>
      {insurance?.provider && (
        <div className="glass-card" style={{ marginBottom: '24px' }}>
          <h3 style={{ marginBottom: '12px' }}>Current Insurance</h3>
          <div style={{ fontSize: '14px', lineHeight: 2 }}>
            <p><strong>Provider:</strong> {insurance.provider}</p>
            <p><strong>Policy:</strong> {insurance.policyNumber}</p>
            <p><strong>Coverage:</strong> ₹{insurance.coverageAmount?.toLocaleString()}</p>
            <p><strong>Valid Till:</strong> {insurance.validTill ? new Date(insurance.validTill).toLocaleDateString() : 'N/A'}</p>
          </div>
        </div>
      )}
      <h3 style={{ marginBottom: '16px' }}>Eligible Schemes</h3>
      {schemes.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>No schemes available.</p>
      ) : (
        <div style={{ display: 'grid', gap: '16px' }}>
          {schemes.map(s => (
            <div key={s._id} className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: '16px', marginBottom: '4px' }}>{s.name}</h3>
                  <span className={`badge ${s.type === 'government' ? 'badge-success' : 'badge-info'}`}>{s.type}</span>
                </div>
                <span style={{ fontSize: '18px', fontWeight: 700, color: 'var(--accent)' }}>₹{s.maxCoverage?.toLocaleString()}</span>
              </div>
              <p style={{ marginTop: '12px', fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{s.description}</p>
              {s.eligibilityCriteria && <p style={{ marginTop: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>Eligibility: {s.eligibilityCriteria}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

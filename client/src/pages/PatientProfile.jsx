import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import TriageAlert from '../components/triage/TriageAlert';
import InsurancePanel from '../components/insurance/InsurancePanel';
import { FiFileText, FiHeart, FiShield, FiCalendar } from 'react-icons/fi';

export default function PatientProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const [patient, setPatient] = useState(null);
  const [visits, setVisits] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [triageAlerts, setTriageAlerts] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const patientId = id || (user?.linkedPatientId?._id || user?.linkedPatientId);

  useEffect(() => {
    if (!patientId) return;
    Promise.all([
      API.get(`/patients/${patientId}/history`),
      API.get(`/visits/patient/${patientId}`),
      API.get(`/prescriptions/patient/${patientId}`)
    ]).then(([histRes, visitsRes, rxRes]) => {
      setPatient(histRes.data.patient);
      setTriageAlerts(histRes.data.triageAlerts || []);
      setVisits(visitsRes.data.visits || []);
      setPrescriptions(rxRes.data.prescriptions || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [patientId]);

  if (loading) return <div className="spinner"></div>;
  if (!patient) return <div className="glass-card"><p style={{ color: 'var(--text-muted)' }}>Patient not found.</p></div>;

  const info = patient.userId || {};

  return (
    <div>
      {/* Header */}
      <div className="glass-card" style={{ marginBottom: '24px', display: 'flex', gap: '20px', alignItems: 'center' }}>
        <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), #00b894)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', fontWeight: 700, color: '#000', flexShrink: 0 }}>
          {info.name?.charAt(0)}
        </div>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontSize: '22px', fontWeight: 700 }}>{info.name}</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>UHID: {patient.uhid} • {info.gender} • Blood: {patient.bloodGroup}</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{info.phone} • {info.email}</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span className="badge badge-info">{patient.registeredPHC}</span>
          {patient.riskFlags?.isChild && <span className="badge badge-warning" style={{ marginLeft: '6px' }}>👶 Child</span>}
          {patient.riskFlags?.isElderly && <span className="badge badge-warning" style={{ marginLeft: '6px' }}>👴 Elderly</span>}
          {patient.riskFlags?.isCritical && <span className="badge badge-danger" style={{ marginLeft: '6px' }}>🔴 Critical</span>}
        </div>
      </div>

      {/* Triage Alerts */}
      {triageAlerts.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          {triageAlerts.map((a, i) => <TriageAlert key={i} alert={a} />)}
        </div>
      )}

      {/* Tabs */}
      <div className="tabs">
        {[['overview', <FiHeart />, 'Overview'], ['visits', <FiFileText />, 'Visit History'], ['prescriptions', <FiHeart />, 'Prescriptions'], ['insurance', <FiShield />, 'Insurance']].map(([key, icon, label]) => (
          <button key={key} className={`tab ${activeTab === key ? 'active' : ''}`} onClick={() => setActiveTab(key)}>{label}</button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === 'overview' && (
        <div className="two-col">
          <div className="glass-card">
            <h3 style={{ marginBottom: '16px' }}>Medical Profile</h3>
            <div style={{ fontSize: '14px', lineHeight: 2.2 }}>
              <p><strong>Address:</strong> {info.address?.city}, {info.address?.state} — {info.address?.pincode}</p>
              <p><strong>Emergency Contact:</strong> {patient.emergencyContact?.name} ({patient.emergencyContact?.relation}) — {patient.emergencyContact?.phone}</p>
            </div>
            {patient.chronicConditions?.length > 0 && (
              <div style={{ marginTop: '16px' }}>
                <strong style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Chronic Conditions</strong>
                <div className="tag-list">{patient.chronicConditions.map((c, i) => <span key={i} className="tag">{c}</span>)}</div>
              </div>
            )}
            {patient.allergies?.length > 0 && (
              <div style={{ marginTop: '16px' }}>
                <strong style={{ fontSize: '13px', color: 'var(--danger)' }}>⚠️ Allergies</strong>
                <div className="tag-list">{patient.allergies.map((a, i) => (
                  <span key={i} className="tag" style={{ background: 'var(--danger-bg)', color: 'var(--danger)' }}>{a.name} ({a.severity})</span>
                ))}</div>
              </div>
            )}
          </div>
          <div className="glass-card">
            <h3 style={{ marginBottom: '16px' }}>Current Medications</h3>
            {patient.currentMedications?.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No active medications.</p> :
              patient.currentMedications?.map((m, i) => (
                <div key={i} className="rx-med-item" style={{ marginBottom: '6px' }}>
                  <span style={{ fontWeight: 600 }}>💊 {m.name}</span>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{m.dosage} • {m.frequency}</span>
                </div>
              ))
            }
          </div>
        </div>
      )}

      {/* Visits */}
      {activeTab === 'visits' && (
        <div>
          {visits.length === 0 ? <div className="glass-card"><p style={{ color: 'var(--text-muted)' }}>No visits recorded.</p></div> :
            visits.map(v => (
              <div key={v._id} className="glass-card" style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <div>
                    <h3 style={{ fontSize: '16px' }}>{v.diagnosis?.join(', ') || 'General Checkup'}</h3>
                    <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{new Date(v.visitDate).toLocaleDateString()} • Dr. {v.doctorId?.userId?.name} • {v.phcName}</p>
                  </div>
                  {v.followUpDate && <span className="badge badge-info">Follow-up: {new Date(v.followUpDate).toLocaleDateString()}</span>}
                </div>
                {v.symptoms?.length > 0 && <div className="tag-list" style={{ marginBottom: '8px' }}>{v.symptoms.map((s, i) => <span key={i} className="tag">{s}</span>)}</div>}
                {v.vitals?.bp && <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>BP: {v.vitals.bp} | HR: {v.vitals.heartRate} | Temp: {v.vitals.temperature}°F | SpO2: {v.vitals.spo2}%</p>}
                {v.notes && <p style={{ marginTop: '8px', fontSize: '13px', color: 'var(--text-secondary)', borderTop: '1px solid var(--border-glass)', paddingTop: '8px' }}>{v.notes}</p>}
              </div>
            ))
          }
        </div>
      )}

      {/* Prescriptions */}
      {activeTab === 'prescriptions' && (
        <div>
          {prescriptions.length === 0 ? <div className="glass-card"><p style={{ color: 'var(--text-muted)' }}>No prescriptions.</p></div> :
            prescriptions.map(rx => (
              <div key={rx._id} className="rx-card">
                <div className="rx-header">
                  <div>
                    <h3 style={{ fontSize: '15px' }}>Dr. {rx.doctorName}</h3>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(rx.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span className={`badge ${rx.status === 'dispensed' ? 'badge-success' : rx.status === 'partially-dispensed' ? 'badge-purple' : 'badge-warning'}`}>{rx.status}</span>
                </div>
                <div className="rx-meds">
                  {rx.medications?.map((m, i) => (
                    <div key={i} className="rx-med-item">
                      <span style={{ fontWeight: 600 }}>💊 {m.name}</span>
                      <span>{m.dosage} • {m.frequency} • {m.duration}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          }
        </div>
      )}

      {/* Insurance */}
      {activeTab === 'insurance' && <InsurancePanel patientId={patientId} />}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import API from '../../api/axios';
import ClinicalDocumentation from '../ai/ClinicalDocumentation';
import TriageAlert from '../triage/TriageAlert';

export default function VisitForm() {
  const { patientId, appointmentId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [prefill, setPrefill] = useState(null);
  const [appointment, setAppointment] = useState(null);
  const [triageAlerts, setTriageAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [form, setForm] = useState({
    vitals: { bp: '', heartRate: '', temperature: '', weight: '', height: '', spo2: '' },
    symptoms: [], diagnosis: [], notes: '', consentForRecording: false, followUpDate: '',
    newSymptom: '', newDiagnosis: '',
    prescription: [{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }]
  });

  useEffect(() => {
    if (patientId) {
      API.get(`/visits/prefill/${patientId}`).then(r => {
        setPrefill(r.data.prefillData);
        setLoading(false);
      }).catch(() => setLoading(false));
      API.get(`/patients/${patientId}/history`).then(r => {
        setTriageAlerts(r.data.triageAlerts || []);
      }).catch(() => {});
    }
    if (appointmentId) {
      API.get(`/appointments/${appointmentId}`).then(r => {
        setAppointment(r.data.appointment);
      }).catch(() => {});
    }
  }, [patientId, appointmentId]);

  const handleVitals = (field, value) => {
    setForm(prev => ({ ...prev, vitals: { ...prev.vitals, [field]: value } }));
  };

  const addSymptom = () => {
    if (form.newSymptom.trim()) {
      setForm(prev => ({ ...prev, symptoms: [...prev.symptoms, prev.newSymptom.trim()], newSymptom: '' }));
    }
  };

  const addDiagnosis = () => {
    if (form.newDiagnosis.trim()) {
      setForm(prev => ({ ...prev, diagnosis: [...prev.diagnosis, prev.newDiagnosis.trim()], newDiagnosis: '' }));
    }
  };

  const addMedRow = () => {
    setForm(prev => ({ ...prev, prescription: [...prev.prescription, { name: '', dosage: '', frequency: '', duration: '', instructions: '' }] }));
  };

  const updateMed = (i, field, value) => {
    setForm(prev => {
      const meds = [...prev.prescription];
      meds[i] = { ...meds[i], [field]: value };
      return { ...prev, prescription: meds };
    });
  };

  const handleAIResult = (extracted) => {
    setForm(prev => ({
      ...prev,
      symptoms: [...new Set([...prev.symptoms, ...extracted.symptoms])],
      diagnosis: [...new Set([...prev.diagnosis, ...extracted.diagnoses])],
      notes: prev.notes + '\n\nAI Summary: ' + extracted.summary
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const doctorId = user?.linkedDoctorId?._id || user?.linkedDoctorId;
      const phcName = appointment?.preferredPharmacy || user?.assignedPHC || 'PHC-Main';
      const visitRes = await API.post('/visits', {
        patientId, doctorId, appointmentId, phcName,
        vitals: form.vitals, symptoms: form.symptoms, diagnosis: form.diagnosis,
        notes: form.notes, consentForRecording: form.consentForRecording, followUpDate: form.followUpDate || undefined
      });
      // Create prescription if medications exist
      const validMeds = form.prescription.filter(m => m.name.trim());
      if (validMeds.length > 0) {
        await API.post('/prescriptions', {
          visitId: visitRes.data.visit._id,
          patientId, doctorId, phcName,
          patientName: prefill?.patientInfo?.name || 'Unknown',
          patientUHID: prefill?.patientInfo?.uhid || 'N/A',
          doctorName: user?.name || 'Doctor',
          medications: validMeds
        });
      }
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      alert('Error saving visit');
    } finally { setSaving(false); }
  };

  if (loading) return <div className="spinner"></div>;

  return (
    <div>
      <h2 style={{ marginBottom: '24px' }}>Visit Form ✍️</h2>
      {triageAlerts.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          {triageAlerts.map((a, i) => <TriageAlert key={i} alert={a} />)}
        </div>
      )}

      {prefill && (
        <div className="glass-card" style={{ marginBottom: '24px' }}>
          <h3 style={{ marginBottom: '12px' }}>Patient Info (Pre-filled)</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', fontSize: '14px' }}>
            <p><strong>Name:</strong> {prefill.patientInfo?.name}</p>
            <p><strong>UHID:</strong> {prefill.patientInfo?.uhid}</p>
            <p><strong>Blood:</strong> {prefill.patientInfo?.bloodGroup}</p>
            <p><strong>Gender:</strong> {prefill.patientInfo?.gender}</p>
            <p><strong>DOB:</strong> {prefill.patientInfo?.dateOfBirth ? new Date(prefill.patientInfo.dateOfBirth).toLocaleDateString() : 'N/A'}</p>
            <p><strong>Phone:</strong> {prefill.patientInfo?.phone}</p>
          </div>
          {appointment?.preferredPharmacy && (
            <div style={{ marginTop: '12px', padding: '8px 12px', background: 'var(--info-bg)', color: 'var(--info)', borderRadius: 'var(--radius-sm)', fontSize: '13px', display: 'inline-block' }}>
              📍 Patient prefers pharmacy at: <strong>{appointment.preferredPharmacy}</strong>
            </div>
          )}
          {prefill.existingConditions?.length > 0 && (
            <div style={{ marginTop: '12px' }}>
              <strong style={{ fontSize: '13px' }}>Chronic Conditions:</strong>
              <div className="tag-list">{prefill.existingConditions.map((c, i) => <span key={i} className="tag">{c}</span>)}</div>
            </div>
          )}
          {prefill.allergies?.length > 0 && (
            <div style={{ marginTop: '12px' }}>
              <strong style={{ fontSize: '13px', color: 'var(--danger)' }}>Allergies:</strong>
              <div className="tag-list">{prefill.allergies.map((a, i) => <span key={i} className="tag" style={{ background: 'var(--danger-bg)', color: 'var(--danger)' }}>⚠️ {a.name} ({a.severity})</span>)}</div>
            </div>
          )}
        </div>
      )}

      <div className="glass-card" style={{ marginBottom: '24px' }}>
        <h3 style={{ marginBottom: '16px' }}>Vitals</h3>
        <div className="visit-form">
          <div className="vitals-grid">
            {[['bp', 'BP (mmHg)', '120/80'], ['heartRate', 'Heart Rate', '72'], ['temperature', 'Temp (°F)', '98.6'], ['weight', 'Weight (kg)', '70'], ['height', 'Height (cm)', '170'], ['spo2', 'SpO2 (%)', '98']].map(([key, label, ph]) => (
              <div className="form-group" key={key}>
                <label>{label}</label>
                <input className="form-control" placeholder={ph} value={form.vitals[key]} onChange={e => handleVitals(key, e.target.value)} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="two-col" style={{ marginBottom: '24px' }}>
        <div className="glass-card">
          <h3 style={{ marginBottom: '12px' }}>Symptoms</h3>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input className="form-control" placeholder="Add symptom..." value={form.newSymptom} onChange={e => setForm(p => ({ ...p, newSymptom: e.target.value }))} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSymptom())} />
            <button className="btn btn-primary btn-sm" type="button" onClick={addSymptom}>+</button>
          </div>
          <div className="tag-list">{form.symptoms.map((s, i) => <span key={i} className="tag">{s} <span className="remove" onClick={() => setForm(p => ({ ...p, symptoms: p.symptoms.filter((_, j) => j !== i) }))}>×</span></span>)}</div>
        </div>
        <div className="glass-card">
          <h3 style={{ marginBottom: '12px' }}>Diagnosis</h3>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input className="form-control" placeholder="Add diagnosis..." value={form.newDiagnosis} onChange={e => setForm(p => ({ ...p, newDiagnosis: e.target.value }))} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addDiagnosis())} />
            <button className="btn btn-primary btn-sm" type="button" onClick={addDiagnosis}>+</button>
          </div>
          <div className="tag-list">{form.diagnosis.map((d, i) => <span key={i} className="tag">{d} <span className="remove" onClick={() => setForm(p => ({ ...p, diagnosis: p.diagnosis.filter((_, j) => j !== i) }))}>×</span></span>)}</div>
        </div>
      </div>

      <div className="glass-card" style={{ marginBottom: '24px' }}>
        <div className="section-header">
          <h3>Prescription 💊</h3>
          <button className="btn btn-secondary btn-sm" onClick={addMedRow}>+ Add Medication</button>
        </div>
        {form.prescription.map((med, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr', gap: '8px', marginBottom: '8px' }}>
            <input className="form-control" placeholder="Medicine name" value={med.name} onChange={e => updateMed(i, 'name', e.target.value)} />
            <input className="form-control" placeholder="Dosage" value={med.dosage} onChange={e => updateMed(i, 'dosage', e.target.value)} />
            <input className="form-control" placeholder="Frequency" value={med.frequency} onChange={e => updateMed(i, 'frequency', e.target.value)} />
            <input className="form-control" placeholder="Duration" value={med.duration} onChange={e => updateMed(i, 'duration', e.target.value)} />
            <input className="form-control" placeholder="Instructions" value={med.instructions} onChange={e => updateMed(i, 'instructions', e.target.value)} />
          </div>
        ))}
      </div>

      <div className="glass-card" style={{ marginBottom: '24px' }}>
        <div className="section-header">
          <h3>AI Documentation 🤖</h3>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowAI(!showAI)}>{showAI ? 'Hide' : 'Show'} AI Panel</button>
        </div>
        {showAI && <ClinicalDocumentation onResult={handleAIResult} />}
      </div>

      <div className="glass-card" style={{ marginBottom: '24px' }}>
        <div className="form-group">
          <label>Notes</label>
          <textarea className="form-control" rows={3} value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} placeholder="Additional notes..." />
        </div>
        <div className="form-group">
          <label>Follow-up Date</label>
          <input className="form-control" type="date" value={form.followUpDate} onChange={e => setForm(p => ({ ...p, followUpDate: e.target.value }))} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <button className="btn btn-primary btn-lg" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : '✓ Save Visit & Prescription'}
        </button>
        <button className="btn btn-secondary btn-lg" onClick={() => navigate(-1)}>Cancel</button>
      </div>
    </div>
  );
}

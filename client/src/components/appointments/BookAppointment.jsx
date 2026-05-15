import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../api/axios';

export default function BookAppointment() {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [reason, setReason] = useState('');
  const [preferredPharmacy, setPreferredPharmacy] = useState('PHC-Main');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Mock list of PHCs/Pharmacies - in a real app this would come from an API
  const pharmacies = ['PHC-Main', 'PHC-City-North', 'PHC-Rural-East', 'PHC-West-Block'];

  useEffect(() => { API.get('/doctors').then(r => setDoctors(r.data.doctors || [])).catch(() => {}); }, []);

  useEffect(() => {
    if (selectedDoctor && date) {
      API.get(`/appointments/slots/${selectedDoctor}/${date}`)
        .then(r => setSlots(r.data.slots || []))
        .catch(() => setSlots([]));
    }
  }, [selectedDoctor, date]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const pid = user?.linkedPatientId?._id || user?.linkedPatientId;
      const slot = slots.find(s => s.start === selectedSlot);
      await API.post('/appointments', {
        patientId: pid,
        doctorId: selectedDoctor,
        date,
        timeSlot: { start: slot.start, end: slot.end },
        reason,
        preferredPharmacy
      });
      setSuccess('Appointment booked successfully! ✅');
      setSelectedSlot('');
      setReason('');
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed');
    } finally { setLoading(false); }
  };

  return (
    <div>
      <h2 style={{ marginBottom: '24px' }}>Book Appointment 📅</h2>
      <div className="glass-card" style={{ maxWidth: '700px' }}>
        {success && <div style={{ background: 'var(--success-bg)', color: 'var(--success)', padding: '12px 16px', borderRadius: 'var(--radius-sm)', marginBottom: '16px' }}>{success}</div>}
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Select Doctor</label>
            <select className="form-control" value={selectedDoctor} onChange={e => setSelectedDoctor(e.target.value)} required>
              <option value="">Choose a doctor...</option>
              {doctors.map(d => (
                <option key={d._id} value={d._id}>Dr. {d.userId?.name} — {d.specialization} ({d.department})</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Date</label>
            <input className="form-control" type="date" value={date} onChange={e => setDate(e.target.value)} min={new Date().toISOString().split('T')[0]} required />
          </div>
          {slots.length > 0 && (
            <div className="form-group">
              <label>Available Slots</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
                {slots.map((slot, i) => (
                  <button key={i} type="button" className={`btn btn-sm ${selectedSlot === slot.start ? 'btn-primary' : slot.available ? 'btn-secondary' : ''}`}
                    onClick={() => slot.available && setSelectedSlot(slot.start)}
                    disabled={!slot.available}
                    style={!slot.available ? { opacity: 0.3, textDecoration: 'line-through' } : {}}>
                    {slot.start} - {slot.end}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="form-group">
            <label>Reason for Visit</label>
            <input className="form-control" value={reason} onChange={e => setReason(e.target.value)} placeholder="Brief description..." />
          </div>
          <div className="form-group">
            <label>Preferred Pharmacy (Collection Point)</label>
            <select className="form-control" value={preferredPharmacy} onChange={e => setPreferredPharmacy(e.target.value)}>
              {pharmacies.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Your prescription will be sent to this pharmacy for collection.
            </p>
          </div>
          <button className="btn btn-primary" type="submit" disabled={!selectedSlot || loading}>
            {loading ? 'Booking...' : '✓ Confirm Appointment'}
          </button>
        </form>
      </div>
    </div>
  );
}

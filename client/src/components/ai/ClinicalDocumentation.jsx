import { useState } from 'react';
import API from '../../api/axios';

export default function ClinicalDocumentation({ onResult }) {
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [extracted, setExtracted] = useState(null);
  const [consent, setConsent] = useState(false);
  const [processing, setProcessing] = useState(false);

  const startRecording = () => {
    if (!consent) { alert('Please enable patient consent before recording.'); return; }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { alert('Speech recognition not supported. Try Chrome.'); return; }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let text = '';
      for (let i = 0; i < event.results.length; i++) text += event.results[i][0].transcript + ' ';
      setTranscript(text.trim());
    };
    recognition.onerror = () => { setRecording(false); };
    recognition.onend = () => { setRecording(false); };
    recognition.start();
    setRecording(true);
    window._recognition = recognition;
  };

  const stopRecording = () => {
    if (window._recognition) window._recognition.stop();
    setRecording(false);
  };

  const processTranscript = async () => {
    if (!transcript.trim()) return;
    setProcessing(true);
    try {
      const res = await API.post('/ai/process-transcript', { transcript });
      setExtracted(res.data.extracted);
      if (onResult) onResult(res.data.extracted);
    } catch (err) { console.error(err); }
    finally { setProcessing(false); }
  };

  return (
    <div className="ai-panel">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px' }}>
          <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />
          Patient consent for recording
        </label>
      </div>

      <button className={`recording-btn ${recording ? 'active' : ''}`} onClick={recording ? stopRecording : startRecording}>
        {recording ? '⏹️' : '🎤'}
      </button>
      <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-muted)' }}>
        {recording ? '🔴 Recording... Click to stop' : 'Click to start recording'}
      </p>

      <div className="transcript-box">
        {transcript || 'Transcript will appear here...'}
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <textarea className="form-control" rows={3} value={transcript} onChange={e => setTranscript(e.target.value)} placeholder="Or type/paste transcript manually..." />
      </div>

      <button className="btn btn-primary" onClick={processTranscript} disabled={!transcript.trim() || processing}>
        {processing ? 'Processing...' : '🤖 Extract Medical Data'}
      </button>

      {extracted && (
        <div style={{ marginTop: '20px' }}>
          <h4 style={{ marginBottom: '12px' }}>Extracted Data</h4>
          <div style={{ display: 'grid', gap: '12px' }}>
            {extracted.symptoms?.length > 0 && (
              <div><strong style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Symptoms:</strong>
                <div className="tag-list">{extracted.symptoms.map((s, i) => <span key={i} className="tag">{s}</span>)}</div>
              </div>
            )}
            {extracted.diagnoses?.length > 0 && (
              <div><strong style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Diagnoses:</strong>
                <div className="tag-list">{extracted.diagnoses.map((d, i) => <span key={i} className="tag" style={{ background: 'var(--info-bg)', color: 'var(--info)' }}>{d}</span>)}</div>
              </div>
            )}
            {extracted.medications?.length > 0 && (
              <div><strong style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Medications:</strong>
                <div className="tag-list">{extracted.medications.map((m, i) => <span key={i} className="tag" style={{ background: 'var(--success-bg)', color: 'var(--success)' }}>💊 {m}</span>)}</div>
              </div>
            )}
          </div>
          <div style={{ marginTop: '12px', padding: '12px', background: 'var(--bg-glass)', borderRadius: 'var(--radius-sm)', fontSize: '13px', color: 'var(--text-secondary)' }}>
            <strong>Summary:</strong> {extracted.summary}
          </div>
        </div>
      )}
    </div>
  );
}

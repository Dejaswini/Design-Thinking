import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import TriageAlert from '../triage/TriageAlert';

export default function QRScanner() {
  const [scanning, setScanning] = useState(false);
  const [manualToken, setManualToken] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const scannerRef = useRef(null);
  const html5QrRef = useRef(null);

  const startScanner = async () => {
    setScanning(true);
    setError('');
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const scanner = new Html5Qrcode('qr-reader');
      html5QrRef.current = scanner;
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        async (decodedText) => {
          await scanner.stop();
          setScanning(false);
          handleScan(decodedText);
        },
        () => {}
      );
    } catch (err) {
      setError('Camera access denied or unavailable. Use manual entry.');
      setScanning(false);
    }
  };

  const stopScanner = async () => {
    if (html5QrRef.current) {
      try { await html5QrRef.current.stop(); } catch (e) {}
    }
    setScanning(false);
  };

  const handleScan = async (qrToken) => {
    try {
      const res = await API.post('/qr/scan', { qrToken });
      setResult(res.data);
    } catch (err) {
      setError('Invalid QR code or patient not found');
    }
  };

  const handleManualScan = (e) => {
    e.preventDefault();
    if (manualToken.trim()) handleScan(manualToken.trim());
  };

  useEffect(() => {
    return () => { if (html5QrRef.current) { try { html5QrRef.current.stop(); } catch(e) {} } };
  }, []);

  return (
    <div>
      <h2 style={{ marginBottom: '24px' }}>QR Scanner 📷</h2>
      <div className="two-col">
        <div className="glass-card">
          <h3 style={{ marginBottom: '16px' }}>Camera Scanner</h3>
          <div id="qr-reader" ref={scannerRef} style={{ width: '100%', borderRadius: '8px', overflow: 'hidden', minHeight: scanning ? '300px' : '0' }}></div>
          {!scanning ? (
            <button className="btn btn-primary" onClick={startScanner} style={{ width: '100%', marginTop: '12px' }}>📷 Start Camera</button>
          ) : (
            <button className="btn btn-danger" onClick={stopScanner} style={{ width: '100%', marginTop: '12px' }}>Stop Scanner</button>
          )}
          <div style={{ margin: '24px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>— or enter token manually —</div>
          <form onSubmit={handleManualScan} style={{ display: 'flex', gap: '8px' }}>
            <input className="form-control" placeholder="Enter QR token..." value={manualToken} onChange={e => setManualToken(e.target.value)} />
            <button className="btn btn-primary" type="submit">Search</button>
          </form>
          {error && <div className="error-msg" style={{ marginTop: '12px' }}>{error}</div>}
        </div>

        <div>
          {result && (
            <>
              {result.triageAlerts?.length > 0 && (
                <div style={{ marginBottom: '20px' }}>
                  <h3 style={{ marginBottom: '12px', color: 'var(--danger)' }}>⚠️ TRIAGE ALERTS</h3>
                  {result.triageAlerts.map((alert, i) => <TriageAlert key={i} alert={alert} />)}
                </div>
              )}
              <div className="glass-card">
                <h3 style={{ marginBottom: '16px' }}>Patient Information</h3>
                <div style={{ fontSize: '14px', lineHeight: 2 }}>
                  <p><strong>Name:</strong> {result.patient?.userId?.name}</p>
                  <p><strong>UHID:</strong> {result.patient?.uhid}</p>
                  <p><strong>Blood Group:</strong> {result.patient?.bloodGroup}</p>
                  <p><strong>Gender:</strong> {result.patient?.userId?.gender}</p>
                  <p><strong>Phone:</strong> {result.patient?.userId?.phone}</p>
                  <p><strong>PHC:</strong> {result.patient?.registeredPHC}</p>
                </div>
                <div style={{ marginTop: '16px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button className="btn btn-primary btn-sm" onClick={() => navigate(`/visit/${result.patient._id}`)}>Start Visit</button>
                  <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/patient/${result.patient._id}`)}>Full Records</button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

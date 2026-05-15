import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../api/axios';
import { QRCodeSVG } from 'qrcode.react';

export default function QRGenerator() {
  const { user } = useAuth();
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const pid = user?.linkedPatientId?._id || user?.linkedPatientId;
    if (pid) {
      API.get(`/qr/generate/${pid}`)
        .then(r => { setQrData(r.data); setLoading(false); })
        .catch(() => setLoading(false));
    } else { setLoading(false); }
  }, [user]);

  if (loading) return <div className="spinner"></div>;

  return (
    <div>
      <h2 style={{ marginBottom: '24px' }}>Aarogya CareCard 📱</h2>
      <div className="glass-card" style={{ maxWidth: '500px', margin: '0 auto' }}>
        <div className="qr-card">
          <div style={{ marginBottom: '16px' }}>
            <h3>🏥 UDHCP</h3>
            <p style={{ fontSize: '11px', color: '#8b9dc3' }}>Unified Digital Healthcare Platform</p>
          </div>
          {qrData?.qrToken ? (
            <>
              <QRCodeSVG value={qrData.qrToken} size={220} level="H" includeMargin bgColor="#ffffff" fgColor="#0a1628" />
              <div className="uhid">{qrData.uhid}</div>
              <p style={{ marginTop: '8px', fontSize: '16px', fontWeight: 600, color: '#0a1628' }}>{qrData.patientName}</p>
              <p style={{ marginTop: '16px', fontSize: '11px', color: '#8b9dc3' }}>Scan this QR at any PHC for instant check-in</p>
            </>
          ) : (
            <p style={{ color: '#666', padding: '40px' }}>QR code not available. Please contact staff.</p>
          )}
        </div>
        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '12px' }}>
            This card can be printed and carried by the patient or guardian.
          </p>
          <button className="btn btn-primary" onClick={() => window.print()}>🖨️ Print CareCard</button>
        </div>
      </div>
    </div>
  );
}

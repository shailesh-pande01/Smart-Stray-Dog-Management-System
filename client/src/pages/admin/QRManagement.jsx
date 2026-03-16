// QRManagement — admin page to generate and download QR codes
import React, { useEffect, useState } from 'react';
import Navbar   from '../../components/Navbar.jsx';
import AdminNav from '../../components/AdminNav.jsx';
import { useAuth } from '../../App.jsx';
import QRCode from 'qrcode';

export default function QRManagement() {
  const { token } = useAuth();
  const [qrList, setQrList]   = useState([]);
  const [qrImages, setQrImages] = useState({}); // qrId → base64 image
  const [count, setCount]     = useState(1);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [msg, setMsg]         = useState('');

  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  // Load existing QR codes from server
  const loadQRList = async () => {
    setLoading(true);
    const res  = await fetch('/api/qr', { headers });
    const data = await res.json();
    setQrList(data);

    // Generate QR images on the client side for display
    const images = {};
    for (const qr of data) {
      const url = `${window.location.origin}/dog/${qr.qrId}`;
      images[qr.qrId] = await QRCode.toDataURL(url, {
        width: 200, margin: 2,
        color: { dark: '#1c3a2f', light: '#ffffff' }
      });
    }
    setQrImages(images);
    setLoading(false);
  };

  useEffect(() => { loadQRList(); }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    setMsg('');
    const res = await fetch('/api/qr/generate', {
      method: 'POST',
      headers,
      body: JSON.stringify({ count }),
    });
    if (res.ok) {
      setMsg(`✅ ${count} QR code(s) generated`);
      await loadQRList();
    } else {
      setMsg('❌ Failed to generate QR codes');
    }
    setGenerating(false);
  };

  // Download single QR as PNG
  const downloadQR = (qrId) => {
    const img    = qrImages[qrId];
    if (!img) return;
    const link   = document.createElement('a');
    link.href    = img;
    link.download = `${qrId}.png`;
    link.click();
  };

  // Print all QR codes
  const printAll = () => window.print();

  return (
    <>
      <Navbar isAdmin />
      <div className="container page">

        <h1 className="section-title">📷 QR Code Management</h1>

        {/* Generate panel */}
        <div className="card">
          <h2 className="section-title" style={{ marginBottom: 12, fontSize: '1rem' }}>
            Generate New QR Codes
          </h2>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
              <input
                type="number"
                min="1" max="20"
                value={count}
                onChange={e => setCount(Number(e.target.value))}
              />
            </div>
            <button
              className="btn btn-primary btn-sm"
              onClick={handleGenerate}
              disabled={generating}
              style={{ flexShrink: 0 }}
            >
              {generating ? 'Generating...' : '✨ Generate'}
            </button>
          </div>
          {msg && <div className="msg msg-success" style={{ marginTop: 10 }}>{msg}</div>}
        </div>

        {/* Summary */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
          <div className="stat-card stat-green" style={{ flex: 1 }}>
            <div className="stat-num">{qrList.filter(q => q.status === 'unused').length}</div>
            <div className="stat-label">Unused</div>
          </div>
          <div className="stat-card" style={{ flex: 1 }}>
            <div className="stat-num">{qrList.filter(q => q.status === 'assigned').length}</div>
            <div className="stat-label">Assigned</div>
          </div>
        </div>

        {/* Print button */}
        {qrList.length > 0 && (
          <button className="btn btn-outline no-print" onClick={printAll} style={{ marginBottom: 16 }}>
            🖨️ Print All QR Codes
          </button>
        )}

        {/* QR code list */}
        {loading ? (
          <div className="center"><div className="spinner" /></div>
        ) : (
          <div className="qr-grid">
            {qrList.map(qr => (
              <div key={qr.qrId} className="qr-card">
                {qrImages[qr.qrId]
                  ? <img src={qrImages[qr.qrId]} alt={qr.qrId} />
                  : <div style={{ width: 140, height: 140, background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>⏳</div>
                }
                <div className="qr-id">{qr.qrId}</div>
                <div style={{ margin: '6px 0' }}>
                  <span className={`badge badge-${qr.status === 'unused' ? 'green' : 'gray'}`}>
                    {qr.status}
                  </span>
                  {qr.dogId && (
                    <span style={{ marginLeft: 6, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      → {qr.dogId}
                    </span>
                  )}
                </div>
                <button
                  className="btn btn-outline btn-sm no-print"
                  onClick={() => downloadQR(qr.qrId)}
                  style={{ display: 'inline-block', marginTop: 6 }}
                >
                  ⬇️ Download
                </button>
              </div>
            ))}
          </div>
        )}

        {!loading && qrList.length === 0 && (
          <div className="center" style={{ color: 'var(--text-muted)' }}>
            No QR codes yet. Generate some above.
          </div>
        )}

      </div>
      <AdminNav />
    </>
  );
}

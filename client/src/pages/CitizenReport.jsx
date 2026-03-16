// CitizenReport — public form for anyone to report a dog issue
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';

export default function CitizenReport() {
  const { dogId }     = useParams();
  const navigate      = useNavigate();
  const [form, setForm] = useState({
    issueType:   '',
    description: '',
    photo:       '',
  });
  const [location, setLocation] = useState(null);
  const [msg, setMsg]     = useState('');
  const [loading, setLoading] = useState(false);

  // Auto-get GPS location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(pos => {
        setLocation({
          latitude:  pos.coords.latitude,
          longitude: pos.coords.longitude,
          address:   `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`,
        });
      });
    }
  }, []);

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setForm(f => ({ ...f, photo: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!form.issueType) { setMsg('Please select an issue type'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, dogId: dogId || null, location }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setMsg('success');
    } catch (err) {
      setMsg('Error: ' + err.message);
    }
    setLoading(false);
  };

  if (msg === 'success') {
    return (
      <>
        <Navbar />
        <div className="container page" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '4rem', margin: '32px 0 16px' }}>✅</div>
          <h2 className="section-title">Report Submitted!</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
            Thank you. The NGO team will review your report shortly.
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/')}>
            ← Back to Home
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="container page">

        <h1 className="section-title">🚨 Report an Issue</h1>
        {dogId && (
          <p className="section-sub">Reporting for dog: <strong>{dogId}</strong></p>
        )}

        {msg && <div className="msg msg-error">{msg}</div>}

        <div className="card">
          <div className="form-group">
            <label>Issue Type *</label>
            <select
              value={form.issueType}
              onChange={e => setForm(f => ({ ...f, issueType: e.target.value }))}
            >
              <option value="">— Select issue —</option>
              <option value="aggressive">Aggressive behaviour</option>
              <option value="injured">Injured dog</option>
              <option value="sick">Sick / unwell</option>
              <option value="lost_collar">Lost collar / QR</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              placeholder="Describe what you observed..."
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <label>Photo (optional)</label>
            <input type="file" accept="image/*" capture="environment" onChange={handlePhoto} />
            {form.photo && (
              <img src={form.photo} alt="Preview" style={{ width: '100%', marginTop: 8, borderRadius: 8 }} />
            )}
          </div>

          <div className="form-group">
            <label>📍 Your Location</label>
            <input
              type="text"
              readOnly
              value={location ? location.address : 'Getting location...'}
              style={{ background: '#f5f0e8' }}
            />
          </div>
        </div>

        <button className="btn btn-danger" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Submitting...' : '🚨 Submit Report'}
        </button>
      </div>
    </>
  );
}

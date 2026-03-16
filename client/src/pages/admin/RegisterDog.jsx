// RegisterDog — admin form to register a dog after scanning unused QR
// Changes:
//  1. Auto ward lookup from GPS via OpenStreetMap Nominatim (free, no API key)
//  2. Gender picked via big icon buttons (no reading needed)
//  3. Color picker with visual swatches instead of breed text field
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar   from '../../components/Navbar.jsx';
import AdminNav from '../../components/AdminNav.jsx';
import { useAuth } from '../../App.jsx';

// ── Dog coat colors with hex swatches ────────────────────────────────────────
const DOG_COLORS = [
  { id: 'black',       label: 'Black',   hex: '#1a1a1a' },
  { id: 'white',       label: 'White',   hex: '#f5f5f0', border: true },
  { id: 'brown',       label: 'Brown',   hex: '#7b4c2a' },
  { id: 'golden',      label: 'Golden',  hex: '#d4a837' },
  { id: 'gray',        label: 'Gray',    hex: '#8a8a8a' },
  { id: 'cream',       label: 'Cream',   hex: '#e8d5a3' },
  { id: 'reddish',     label: 'Reddish', hex: '#b34a2a' },
  { id: 'spotted',     label: 'Spotted', hex: null },
  { id: 'black_white', label: 'B & W',   hex: null },
  { id: 'brown_white', label: 'Br & W',  hex: null },
];

function swatchBg(color) {
  if (color.id === 'spotted')     return 'radial-gradient(circle at 30% 40%, #1a1a1a 20%, transparent 21%), radial-gradient(circle at 65% 60%, #7b4c2a 20%, transparent 21%), #e8d5a3';
  if (color.id === 'black_white') return 'linear-gradient(90deg, #1a1a1a 50%, #f5f5f0 50%)';
  if (color.id === 'brown_white') return 'linear-gradient(90deg, #7b4c2a 50%, #f5f5f0 50%)';
  return color.hex;
}

function ColorSwatch({ color, selected, onToggle }) {
  const isSelected = selected.includes(color.id);
  return (
    <button type="button" onClick={() => onToggle(color.id)} style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
      padding: 8, borderRadius: 10, minWidth: 64, position: 'relative',
      border: isSelected ? '3px solid var(--green)' : '2px solid var(--border)',
      background: isSelected ? 'var(--green-light)' : 'var(--surface)',
      cursor: 'pointer', transition: 'all 0.15s',
    }}>
      {isSelected && <span style={{ position:'absolute', top:2, right:5, fontSize:'0.7rem', color:'var(--green)', fontWeight:900 }}>✓</span>}
      <div style={{ width:40, height:40, borderRadius:'50%', background: swatchBg(color), border: color.border ? '1px solid #ccc' : 'none', boxShadow:'0 1px 4px rgba(0,0,0,0.2)' }} />
      <span style={{ fontSize:'0.65rem', fontWeight:600, color:'var(--text-muted)', textAlign:'center', lineHeight:1.2 }}>{color.label}</span>
    </button>
  );
}

export default function RegisterDog() {
  const { qrId }  = useParams();
  const navigate  = useNavigate();
  const { token } = useAuth();

  const [form, setForm] = useState({ gender:'unknown', age:'', colors:[], ward:'', photo:'', healthStatus:'Normal', healthNotes:'' });
  const [location, setLocation]       = useState({ latitude:null, longitude:null, address:'' });
  const [wardLoading, setWardLoading] = useState(false);
  const [msg, setMsg]     = useState('');
  const [loading, setLoading] = useState(false);

  // ── 1. Auto GPS + reverse-geocode ward via OpenStreetMap (free, no key) ──
  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;
      setLocation({ latitude, longitude, address: `${latitude.toFixed(5)}, ${longitude.toFixed(5)}` });
      setWardLoading(true);
      try {
        const res  = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
          { headers: { 'Accept-Language': 'en' } }
        );
        const data = await res.json();
        const a    = data.address || {};
        const ward = a.quarter || a.suburb || a.neighbourhood || a.city_district || a.village || a.town || a.county || '';
        const city = a.city || a.state_district || a.state || '';
        const label = ward ? `${ward}${city ? ', ' + city : ''}` : city;
        if (label) setForm(f => ({ ...f, ward: label }));
        setLocation(l => ({ ...l, address: data.display_name?.split(',').slice(0,3).join(',') || l.address }));
      } catch { /* silent — user can type manually */ }
      setWardLoading(false);
    });
  }, []);

  const toggleColor = (id) => setForm(f => ({
    ...f, colors: f.colors.includes(id) ? f.colors.filter(c => c !== id) : [...f.colors, id],
  }));

  const handlePhoto = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const scale  = Math.min(1, 800 / Math.max(img.width, img.height));
      canvas.width = img.width * scale; canvas.height = img.height * scale;
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      setForm(f => ({ ...f, photo: canvas.toDataURL('image/jpeg', 0.7) }));
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const handleSubmit = async () => {
    if (!form.ward)               { setMsg('Ward / location is required'); return; }
    if (form.colors.length === 0) { setMsg('Please select at least one colour'); return; }
    setLoading(true); setMsg('');
    try {
      const res = await fetch('/api/dogs/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...form, qrId, captureLocation: location }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      navigate(`/dog/${qrId}`);
    } catch (err) { setMsg('Error: ' + err.message); }
    setLoading(false);
  };

  return (
    <>
      <Navbar isAdmin />
      <div className="container page">

        <div style={{ background:'var(--yellow-light)', border:'2px solid var(--yellow)', borderRadius:'var(--radius)', padding:'14px 16px', marginBottom:20 }}>
          <div style={{ fontFamily:'Syne, sans-serif', fontWeight:700, color:'var(--yellow)' }}>📷 Unused QR Scanned</div>
          <div style={{ fontSize:'0.85rem', marginTop:4, color:'var(--text-muted)' }}>QR Code: <strong>{qrId}</strong> — Fill in dog details below</div>
        </div>

        <h1 className="section-title">Register Dog</h1>
        {msg && <div className="msg msg-error">{msg}</div>}

        <div className="card">

          {/* Photo */}
          <div className="form-group">
            <label>📸 Dog Photo</label>
            <input type="file" accept="image/*" capture="environment" onChange={handlePhoto} />
            {form.photo && <img src={form.photo} alt="Preview" style={{ width:'100%', marginTop:8, borderRadius:8, maxHeight:200, objectFit:'cover' }} />}
          </div>

          {/* 2. Gender — big icon buttons, no reading needed */}
          <div className="form-group">
            <label>Gender *</label>
            <div style={{ display:'flex', gap:12 }}>
              {[
                { value:'male',    emoji:'♂️',  label:'Male',    color:'#1a56db', bg:'#e8f0fe' },
                { value:'female',  emoji:'♀️',  label:'Female',  color:'#c0392b', bg:'#fdecea' },
                { value:'unknown', emoji:'❓',  label:'Unknown', color:'#6b6560', bg:'#f0ece4' },
              ].map(g => (
                <button key={g.value} type="button" onClick={() => setForm(f => ({ ...f, gender: g.value }))} style={{
                  flex:1, padding:'14px 8px', borderRadius:12, cursor:'pointer',
                  border: form.gender === g.value ? `3px solid ${g.color}` : '2px solid var(--border)',
                  background: form.gender === g.value ? g.bg : 'var(--surface)',
                  display:'flex', flexDirection:'column', alignItems:'center', gap:6, transition:'all 0.15s',
                  boxShadow: form.gender === g.value ? `0 0 0 1px ${g.color}` : 'none',
                }}>
                  <span style={{ fontSize:'2.2rem', lineHeight:1 }}>{g.emoji}</span>
                  <span style={{ fontSize:'0.8rem', fontWeight:700, fontFamily:'Syne, sans-serif', color: form.gender === g.value ? g.color : 'var(--text-muted)' }}>{g.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Age dropdown */}
          <div className="form-group">
            <label>Estimated Age</label>
            <select value={form.age} onChange={e => setForm(f => ({ ...f, age: e.target.value }))}>
              <option value="">— Select age range —</option>
              <option value="Puppy (0-6 months)">🐶 Puppy (0–6 months)</option>
              <option value="Young (6-18 months)">🐕 Young (6–18 months)</option>
              <option value="Adult (1.5-5 years)">🐕 Adult (1.5–5 years)</option>
              <option value="Senior (5+ years)">🦮 Senior (5+ years)</option>
            </select>
          </div>

          {/* 3. Color visual picker */}
          <div className="form-group">
            <label>
              Dog Colour(s) *
              <span style={{ fontWeight:400, textTransform:'none', fontSize:'0.75rem', marginLeft:6 }}>tap all that match</span>
            </label>
            <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginTop:6 }}>
              {DOG_COLORS.map(c => <ColorSwatch key={c.id} color={c} selected={form.colors} onToggle={toggleColor} />)}
            </div>
            {form.colors.length > 0 && (
              <div style={{ marginTop:8, fontSize:'0.82rem', color:'var(--green)', fontWeight:600 }}>
                ✓ Selected: {form.colors.map(id => DOG_COLORS.find(c => c.id === id)?.label).join(', ')}
              </div>
            )}
          </div>

          {/* 1. Ward — auto-detected from GPS */}
          <div className="form-group">
            <label>
              📍 Ward / Area *
              {wardLoading && <span style={{ marginLeft:8, fontSize:'0.72rem', color:'var(--yellow)', fontWeight:400 }}>detecting from GPS...</span>}
            </label>
            <input
              type="text"
              placeholder={wardLoading ? 'Detecting...' : 'e.g. Shivajinagar, Pune'}
              value={form.ward}
              onChange={e => setForm(f => ({ ...f, ward: e.target.value }))}
            />
            <div style={{ fontSize:'0.72rem', color:'var(--text-muted)', marginTop:3 }}>Auto-detected · Edit if incorrect</div>
          </div>

          {/* GPS coords readonly */}
          <div className="form-group">
            <label>📡 GPS Coordinates</label>
            <input type="text" readOnly style={{ background:'#f5f0e8', fontSize:'0.85rem' }}
              value={location.latitude ? `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}` : 'Getting location...'} />
          </div>

          {/* Health Status */}
          <div className="form-group">
            <label>🏥 Health Status</label>
            <select value={form.healthStatus} onChange={e => setForm(f => ({ ...f, healthStatus: e.target.value }))}>
              <option value="Normal">Normal</option>
              <option value="Skin Infection">Skin Infection</option>
              <option value="Injury">Injury</option>
              <option value="Pregnant">Pregnant</option>
              <option value="Suspected Rabies">Suspected Rabies</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Health Notes */}
          <div className="form-group">
            <label>📝 Health Notes <span style={{ fontWeight:400, textTransform:'none', fontSize:'0.75rem' }}>optional</span></label>
            <textarea
              placeholder="e.g. Hair loss near neck, limping on left leg..."
              value={form.healthNotes}
              onChange={e => setForm(f => ({ ...f, healthNotes: e.target.value }))}
            />
          </div>
        </div>

        <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Registering...' : '✅ Register Dog'}
        </button>

      </div>
      <AdminNav />
    </>
  );
}

// DogProfile — public page shown when a QR code is scanned
// Change 4: "Edit / Add Vaccination" button on public page — pops a login modal,
//           then shows inline edit panel without leaving the page.
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import LocationVerifier from '../components/LocationVerifier.jsx';

// ── Colour display helper ─────────────────────────────────────────────────────
const COLOR_MAP = {
  black:'#1a1a1a', white:'#f5f5f0', brown:'#7b4c2a', golden:'#d4a837',
  gray:'#8a8a8a',  cream:'#e8d5a3', reddish:'#b34a2a',
  spotted:null, black_white:null, brown_white:null,
};
const COLOR_LABELS = {
  black:'Black', white:'White', brown:'Brown', golden:'Golden', gray:'Gray',
  cream:'Cream', reddish:'Reddish', spotted:'Spotted', black_white:'B & W', brown_white:'Br & W',
};
function colorBg(id) {
  if (id === 'spotted')     return 'radial-gradient(circle at 30% 40%, #1a1a1a 20%, transparent 21%), radial-gradient(circle at 65% 60%, #7b4c2a 20%, transparent 21%), #e8d5a3';
  if (id === 'black_white') return 'linear-gradient(90deg, #1a1a1a 50%, #f5f5f0 50%)';
  if (id === 'brown_white') return 'linear-gradient(90deg, #7b4c2a 50%, #f5f5f0 50%)';
  return COLOR_MAP[id] || '#ccc';
}

// ── Login modal component ─────────────────────────────────────────────────────
function LoginModal({ onSuccess, onClose }) {
  const [creds, setCreds]   = useState({ email:'', password:'' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true); setError('');
    try {
      const res  = await fetch('/api/admin/login', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify(creds),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      onSuccess(data.token);
    } catch (e) { setError(e.message); }
    setLoading(false);
  };

  return (
    <div style={{
      position:'fixed', inset:0, background:'rgba(0,0,0,0.55)',
      display:'flex', alignItems:'center', justifyContent:'center',
      zIndex:200, padding:20,
    }}>
      <div style={{ background:'#fff', borderRadius:16, padding:24, width:'100%', maxWidth:380, boxShadow:'0 8px 40px rgba(0,0,0,0.25)' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
          <h2 style={{ fontFamily:'Syne, sans-serif', fontSize:'1.2rem', margin:0 }}>🔐 Admin Login</h2>
          <button onClick={onClose} style={{ background:'none', border:'none', fontSize:'1.3rem', cursor:'pointer', color:'#666' }}>×</button>
        </div>
        <p style={{ fontSize:'0.85rem', color:'var(--text-muted)', marginBottom:16 }}>
          Enter admin credentials to edit this dog profile.
        </p>
        {error && <div className="msg msg-error">{error}</div>}
        <div className="form-group">
          <label>Email</label>
          <input type="email" value={creds.email} placeholder="admin@ngo.org"
            onChange={e => setCreds(c => ({ ...c, email:e.target.value }))} />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input type="password" value={creds.password} placeholder="••••••••"
            onChange={e => setCreds(c => ({ ...c, password:e.target.value }))}
            onKeyDown={e => e.key === 'Enter' && handleLogin()} />
        </div>
        <button className="btn btn-primary" onClick={handleLogin} disabled={loading}>
          {loading ? 'Signing in...' : '✅ Sign In & Edit'}
        </button>
      </div>
    </div>
  );
}

// ── Inline edit panel ─────────────────────────────────────────────────────────
const DOG_COLORS = [
  { id:'black',       label:'Black',   hex:'#1a1a1a' },
  { id:'white',       label:'White',   hex:'#f5f5f0', border:true },
  { id:'brown',       label:'Brown',   hex:'#7b4c2a' },
  { id:'golden',      label:'Golden',  hex:'#d4a837' },
  { id:'gray',        label:'Gray',    hex:'#8a8a8a' },
  { id:'cream',       label:'Cream',   hex:'#e8d5a3' },
  { id:'reddish',     label:'Reddish', hex:'#b34a2a' },
  { id:'spotted',     label:'Spotted', hex:null },
  { id:'black_white', label:'B & W',   hex:null },
  { id:'brown_white', label:'Br & W',  hex:null },
];

function EditPanel({ dog, token, onUpdated, onClose }) {
  const [tab, setTab]   = useState('profile'); // 'profile' | 'vaccinate' | 'sterilize'
  const [profile, setProfile] = useState({
    gender: dog.gender, age: dog.age, colors: dog.colors || [], ward: dog.ward,
    healthStatus: dog.healthStatus || 'Normal', healthNotes: dog.healthNotes || '',
  });
  const [vac, setVac]   = useState({ vaccineName:'', date:'', nextDueDate:'', notes:'' });
  const [msg, setMsg]   = useState('');
  const [loading, setLoading] = useState(false);

  const headers = { 'Content-Type':'application/json', Authorization:`Bearer ${token}` };

  const toggleColor = (id) => setProfile(p => ({
    ...p, colors: p.colors.includes(id) ? p.colors.filter(c=>c!==id) : [...p.colors, id],
  }));

  const saveProfile = async () => {
    setLoading(true); setMsg('');
    try {
      const res  = await fetch(`/api/dogs/${dog.dogId}/profile`, { method:'PUT', headers, body:JSON.stringify(profile) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      onUpdated(data);
      setMsg('✅ Profile updated!');
    } catch(e) { setMsg('❌ '+e.message); }
    setLoading(false);
  };

  const saveVac = async () => {
    if (!vac.vaccineName || !vac.date) { setMsg('Vaccine name and date are required'); return; }
    setLoading(true); setMsg('');
    try {
      const res  = await fetch(`/api/dogs/${dog.dogId}/vaccinate`, { method:'POST', headers, body:JSON.stringify(vac) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      onUpdated(data);
      setVac({ vaccineName:'', date:'', nextDueDate:'', notes:'' });
      setMsg('✅ Vaccination added!');
    } catch(e) { setMsg('❌ '+e.message); }
    setLoading(false);
  };

  const saveSterilize = async () => {
    if (!confirm('Mark this dog as sterilized?')) return;
    setLoading(true); setMsg('');
    try {
      const res  = await fetch(`/api/dogs/${dog.dogId}/sterilize`, { method:'PUT', headers, body:JSON.stringify({ sterilizationDate: new Date() }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      onUpdated(data);
      setMsg('✅ Sterilization recorded!');
    } catch(e) { setMsg('❌ '+e.message); }
    setLoading(false);
  };

  return (
    <div style={{ border:'2px solid var(--green)', borderRadius:'var(--radius)', marginBottom:16, overflow:'hidden' }}>
      {/* Panel header */}
      <div style={{ background:'var(--green)', padding:'12px 16px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <span style={{ fontFamily:'Syne, sans-serif', fontWeight:700, color:'#fff', fontSize:'0.95rem' }}>✏️ Edit Dog Record</span>
        <button onClick={onClose} style={{ background:'rgba(255,255,255,0.2)', border:'none', color:'#fff', borderRadius:6, padding:'4px 10px', cursor:'pointer', fontSize:'0.8rem' }}>Close</button>
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', borderBottom:'2px solid var(--border)' }}>
        {[['profile','📝 Profile'],['vaccinate','💉 Vaccinate'],['sterilize','✂️ Sterilize']].map(([key,label]) => (
          <button key={key} onClick={() => { setTab(key); setMsg(''); }} style={{
            flex:1, padding:'10px 4px', border:'none', cursor:'pointer', fontSize:'0.75rem',
            fontFamily:'Syne, sans-serif', fontWeight:700,
            background: tab===key ? 'var(--green-light)' : '#fff',
            color: tab===key ? 'var(--green)' : 'var(--text-muted)',
            borderBottom: tab===key ? '3px solid var(--green)' : '3px solid transparent',
          }}>{label}</button>
        ))}
      </div>

      <div style={{ padding:16 }}>
        {msg && <div className={`msg ${msg.startsWith('✅') ? 'msg-success' : 'msg-error'}`} style={{ marginBottom:12 }}>{msg}</div>}

        {/* ── Profile tab ── */}
        {tab === 'profile' && (
          <>
            <div className="form-group">
              <label>Gender</label>
              <div style={{ display:'flex', gap:10 }}>
                {[{ v:'male',emoji:'♂️',label:'Male',color:'#1a56db',bg:'#e8f0fe' },
                  { v:'female',emoji:'♀️',label:'Female',color:'#c0392b',bg:'#fdecea' },
                  { v:'unknown',emoji:'❓',label:'Unknown',color:'#6b6560',bg:'#f0ece4' }].map(g => (
                  <button key={g.v} type="button" onClick={() => setProfile(p=>({...p,gender:g.v}))} style={{
                    flex:1, padding:'10px 4px', borderRadius:10, cursor:'pointer',
                    border: profile.gender===g.v ? `2px solid ${g.color}` : '2px solid var(--border)',
                    background: profile.gender===g.v ? g.bg : '#fff',
                    display:'flex', flexDirection:'column', alignItems:'center', gap:4,
                  }}>
                    <span style={{ fontSize:'1.6rem' }}>{g.emoji}</span>
                    <span style={{ fontSize:'0.7rem', fontWeight:700, color: profile.gender===g.v ? g.color : 'var(--text-muted)' }}>{g.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>Age</label>
              <select value={profile.age} onChange={e => setProfile(p=>({...p,age:e.target.value}))}>
                <option value="">— Select age —</option>
                <option value="Puppy (0-6 months)">🐶 Puppy (0–6 months)</option>
                <option value="Young (6-18 months)">🐕 Young (6–18 months)</option>
                <option value="Adult (1.5-5 years)">🐕 Adult (1.5–5 years)</option>
                <option value="Senior (5+ years)">🦮 Senior (5+ years)</option>
              </select>
            </div>

            <div className="form-group">
              <label>Colours <span style={{ fontWeight:400, fontSize:'0.72rem' }}>tap all that match</span></label>
              <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginTop:4 }}>
                {DOG_COLORS.map(c => {
                  const sel = profile.colors.includes(c.id);
                  return (
                    <button key={c.id} type="button" onClick={() => toggleColor(c.id)} style={{
                      display:'flex', flexDirection:'column', alignItems:'center', gap:4,
                      padding:6, borderRadius:8, minWidth:54, position:'relative',
                      border: sel ? '2px solid var(--green)' : '1px solid var(--border)',
                      background: sel ? 'var(--green-light)' : '#fff', cursor:'pointer',
                    }}>
                      {sel && <span style={{ position:'absolute', top:1, right:3, fontSize:'0.6rem', color:'var(--green)' }}>✓</span>}
                      <div style={{ width:32, height:32, borderRadius:'50%', background:colorBg(c.id), border:c.border?'1px solid #ccc':'none', boxShadow:'0 1px 3px rgba(0,0,0,0.2)' }} />
                      <span style={{ fontSize:'0.6rem', fontWeight:600, color:'var(--text-muted)', textAlign:'center' }}>{c.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="form-group">
              <label>Ward / Area</label>
              <input type="text" value={profile.ward} onChange={e => setProfile(p=>({...p,ward:e.target.value}))} />
            </div>

            <div className="form-group">
              <label>🏥 Health Status</label>
              <select value={profile.healthStatus} onChange={e => setProfile(p=>({...p,healthStatus:e.target.value}))}>
                <option value="Normal">Normal</option>
                <option value="Skin Infection">Skin Infection</option>
                <option value="Injury">Injury</option>
                <option value="Pregnant">Pregnant</option>
                <option value="Suspected Rabies">Suspected Rabies</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>📝 Health Notes <span style={{ fontWeight:400, fontSize:'0.72rem' }}>optional</span></label>
              <textarea
                placeholder="e.g. Hair loss near neck..."
                value={profile.healthNotes}
                onChange={e => setProfile(p=>({...p,healthNotes:e.target.value}))}
              />
            </div>

            <button className="btn btn-primary" onClick={saveProfile} disabled={loading}>
              {loading ? 'Saving...' : '💾 Save Profile'}
            </button>
          </>
        )}

        {/* ── Vaccinate tab ── */}
        {tab === 'vaccinate' && (
          <>
            <div className="form-group">
              <label>Vaccine Name *</label>
              <input type="text" placeholder="e.g. Anti-Rabies" value={vac.vaccineName} onChange={e => setVac(v=>({...v,vaccineName:e.target.value}))} />
            </div>
            <div className="form-group">
              <label>Date Given *</label>
              <input type="date" value={vac.date} onChange={e => setVac(v=>({...v,date:e.target.value}))} />
            </div>
            <div className="form-group">
              <label>Next Due Date</label>
              <input type="date" value={vac.nextDueDate} onChange={e => setVac(v=>({...v,nextDueDate:e.target.value}))} />
            </div>
            <div className="form-group">
              <label>Notes</label>
              <input type="text" placeholder="Optional notes" value={vac.notes} onChange={e => setVac(v=>({...v,notes:e.target.value}))} />
            </div>
            <button className="btn btn-primary" onClick={saveVac} disabled={loading}>
              {loading ? 'Saving...' : '💉 Add Vaccination'}
            </button>
          </>
        )}

        {/* ── Sterilize tab ── */}
        {tab === 'sterilize' && (
          <>
            {dog.sterilized ? (
              <div className="msg msg-success">
                ✅ Already sterilized on {new Date(dog.sterilizationDate).toLocaleDateString()}
              </div>
            ) : (
              <>
                <p style={{ fontSize:'0.9rem', color:'var(--text-muted)', marginBottom:16 }}>
                  This will mark the dog as sterilized with today's date.
                </p>
                <button className="btn btn-warning" onClick={saveSterilize} disabled={loading}>
                  {loading ? 'Saving...' : '✂️ Mark as Sterilized'}
                </button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ── Main DogProfile page ──────────────────────────────────────────────────────
export default function DogProfile() {
  const { qrId }   = useParams();
  const navigate   = useNavigate();
  const [dog, setDog]         = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [showLogin, setShowLogin] = useState(false);
  const [editToken, setEditToken] = useState('');  // set after successful login

  useEffect(() => {
    fetch(`/api/dogs/by-qr/${qrId}`)
      .then(r => r.json())
      .then(data => {
        if (data.status === 'unused') { navigate(`/admin/register/${qrId}`, { replace:true }); return; }
        if (data.message) throw new Error(data.message);
        setDog(data);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [qrId]);

  if (loading) return (<><Navbar /><div className="center"><div className="spinner" /></div></>);
  if (error)   return (<><Navbar /><div className="container page"><div className="msg msg-error">❌ {error}</div><Link to="/" className="btn btn-outline">← Go Home</Link></div></>);

  const lastVac = dog.vaccinationRecords?.[dog.vaccinationRecords.length - 1];
  const isDue   = lastVac?.nextDueDate && new Date(lastVac.nextDueDate) <= new Date();

  return (
    <>
      <Navbar />

      {/* Login modal (shown when edit button clicked) */}
      {showLogin && (
        <LoginModal
          onSuccess={(tok) => { setEditToken(tok); setShowLogin(false); }}
          onClose={() => setShowLogin(false)}
        />
      )}

      <div className="container page">

        {/* Dog photo */}
        {dog.photo
          ? <img src={dog.photo} alt="Dog" className="dog-photo" style={{ marginBottom:16 }} />
          : <div className="dog-photo-placeholder" style={{ marginBottom:16 }}>🐕</div>
        }

        {/* Identity card */}
        <div className="card">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
            <span className="dog-id-tag">{dog.dogId}</span>
            <span className={`badge ${dog.sterilized ? 'badge-green' : 'badge-yellow'}`}>
              {dog.sterilized ? '✂️ Sterilized' : 'Not Sterilized'}
            </span>
          </div>
          <div className="info-row">
            <span className="label">Gender</span>
            <span>{dog.gender === 'male' ? '♂️ Male' : dog.gender === 'female' ? '♀️ Female' : '❓ Unknown'}</span>
          </div>
          <div className="info-row">
            <span className="label">Age</span>
            <span>{dog.age || '—'}</span>
          </div>

          {/* Colour dots */}
          <div className="info-row">
            <span className="label">Colours</span>
            <div style={{ display:'flex', gap:6, flexWrap:'wrap', justifyContent:'flex-end' }}>
              {(dog.colors || []).length > 0 ? dog.colors.map(id => (
                <div key={id} title={COLOR_LABELS[id]} style={{
                  display:'flex', alignItems:'center', gap:4,
                  fontSize:'0.78rem', color:'var(--text-muted)',
                }}>
                  <div style={{ width:16, height:16, borderRadius:'50%', background:colorBg(id), border:'1px solid #ccc', flexShrink:0 }} />
                  {COLOR_LABELS[id]}
                </div>
              )) : <span>—</span>}
            </div>
          </div>

          <div className="info-row">
            <span className="label">Ward</span>
            <span>{dog.ward || '—'}</span>
          </div>
          <div className="info-row">
            <span className="label">Status</span>
            <span className={`badge badge-${dog.status === 'released' ? 'green' : 'yellow'}`} style={{ textTransform:'capitalize' }}>
              {dog.status}
            </span>
          </div>
        </div>

        {/* 4. Edit button on public page — requires credentials */}
        {!editToken ? (
          <button
            className="btn btn-outline"
            style={{ marginBottom:16, borderColor:'var(--green)', display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}
            onClick={() => setShowLogin(true)}
          >
            ✏️ Edit Dog Record / Add Vaccination
          </button>
        ) : (
          <EditPanel
            dog={dog}
            token={editToken}
            onUpdated={(updated) => setDog(updated)}
            onClose={() => setEditToken('')}
          />
        )}

        {/* Vaccination records */}
        {/* Health Information */}
        <div className="card">
          <h2 className="section-title">Health Information</h2>
          <div className="info-row">
            <span className="label">Health Status</span>
            <span className={`badge ${
              dog.healthStatus === 'Normal'           ? 'badge-green'  :
              dog.healthStatus === 'Suspected Rabies' ? 'badge-red'    : 'badge-yellow'
            }`}>
              {dog.healthStatus === 'Normal'           ? '✅ ' :
               dog.healthStatus === 'Suspected Rabies' ? '⛔ ' : '⚠️ '}
              {dog.healthStatus || 'Normal'}
            </span>
          </div>
          {dog.healthNotes ? (
            <div className="info-row" style={{ alignItems: 'flex-start' }}>
              <span className="label">Notes</span>
              <span style={{ fontSize: '0.9rem', textAlign: 'right', maxWidth: '65%' }}>{dog.healthNotes}</span>
            </div>
          ) : null}
        </div>

        {/* Vaccination records */}
        <div className="card">
          <h2 className="section-title">Vaccination Records</h2>
          {dog.vaccinationRecords.length === 0 ? (
            <p style={{ color:'var(--text-muted)', fontSize:'0.9rem' }}>No vaccination records yet</p>
          ) : (
            dog.vaccinationRecords.map((vac, i) => {
              const due = vac.nextDueDate && new Date(vac.nextDueDate) <= new Date();
              return (
                <div key={i} className={`vac-row ${due ? 'vac-due' : ''}`}>
                  <div className="vac-name">💉 {vac.vaccineName} {due && '⚠️'}</div>
                  <div className="vac-meta">
                    Date: {new Date(vac.date).toLocaleDateString()}&nbsp;&nbsp;
                    {vac.nextDueDate && `Next due: ${new Date(vac.nextDueDate).toLocaleDateString()}`}
                  </div>
                  {vac.notes && <div className="vac-meta">Note: {vac.notes}</div>}
                </div>
              );
            })
          )}
          {isDue && (
            <div className="msg" style={{ background:'var(--yellow-light)', color:'var(--yellow)', marginTop:8 }}>
              ⚠️ Vaccination overdue — please contact the NGO
            </div>
          )}
        </div>

        {/* Location verify */}
        {dog.captureLocation?.latitude && (
          <div className="card">
            <h2 className="section-title">Release Location Check</h2>
            <p style={{ fontSize:'0.85rem', color:'var(--text-muted)', marginBottom:12 }}>
              For field workers: verify you are at the correct release point
            </p>
            <LocationVerifier captureLocation={dog.captureLocation} />
          </div>
        )}

        {/* Report button */}
        <Link to={`/report/${dog.dogId}`} className="btn btn-danger">
          🚨 Report an Issue with This Dog
        </Link>
        <div style={{ height:16 }} />
        <Link to="/" className="btn btn-outline">← Back to Home</Link>
      </div>
    </>
  );
}

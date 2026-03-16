// DogManagement — admin page to search dogs, update sterilization & vaccination
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar   from '../../components/Navbar.jsx';
import AdminNav from '../../components/AdminNav.jsx';
import { useAuth } from '../../App.jsx';

export default function DogManagement() {
  const { token } = useAuth();
  const [dogs, setDogs]       = useState([]);
  const [search, setSearch]   = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null); // currently expanded dog
  const [vacForm, setVacForm] = useState({ vaccineName: '', date: '', nextDueDate: '', notes: '' });
  const [msg, setMsg]         = useState('');

  const headers = { Authorization: `Bearer ${token}` };

  const loadDogs = async (q = '') => {
    setLoading(true);
    const res = await fetch(`/api/dogs${q ? `?search=${q}` : ''}`, { headers });
    const data = await res.json();
    setDogs(data);
    setLoading(false);
  };

  useEffect(() => { loadDogs(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadDogs(search);
  };

  const handleSterilize = async (dogId) => {
    if (!confirm('Mark this dog as sterilized?')) return;
    const res = await fetch(`/api/dogs/${dogId}/sterilize`, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ sterilizationDate: new Date() }),
    });
    const data = await res.json();
    if (res.ok) {
      setDogs(ds => ds.map(d => d.dogId === dogId ? data : d));
      setSelected(data);
      setMsg('✅ Sterilization recorded');
    }
  };

  const handleVaccinate = async (dogId) => {
    if (!vacForm.vaccineName || !vacForm.date) {
      setMsg('Please fill vaccine name and date');
      return;
    }
    const res = await fetch(`/api/dogs/${dogId}/vaccinate`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify(vacForm),
    });
    const data = await res.json();
    if (res.ok) {
      setDogs(ds => ds.map(d => d.dogId === dogId ? data : d));
      setSelected(data);
      setVacForm({ vaccineName: '', date: '', nextDueDate: '', notes: '' });
      setMsg('✅ Vaccination record added');
    }
  };

  return (
    <>
      <Navbar isAdmin />
      <div className="container page">

        <h1 className="section-title">🐕 Dog Management</h1>

        {/* Search */}
        <form onSubmit={handleSearch} className="search-bar">
          <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
            <input
              type="text"
              placeholder="Search by Dog ID, Ward, QR..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary btn-sm" style={{ alignSelf: 'center' }}>
            Search
          </button>
        </form>

        {msg && (
          <div className="msg msg-success" onClick={() => setMsg('')}>
            {msg} <span style={{ float: 'right', cursor: 'pointer' }}>×</span>
          </div>
        )}

        {loading && <div className="center"><div className="spinner" /></div>}

        {/* Dog list */}
        {!loading && dogs.map(dog => (
          <div key={dog.dogId}>
            {/* Dog card header */}
            <div
              className="card"
              style={{ cursor: 'pointer', marginBottom: selected?.dogId === dog.dogId ? 0 : 16 }}
              onClick={() => setSelected(selected?.dogId === dog.dogId ? null : dog)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span className="dog-id-tag">{dog.dogId}</span>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    {dog.gender} · {dog.age} · {dog.ward}
                    {dog.colors?.length > 0 && ` · ${dog.colors.join(', ')}`}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  <span className={`badge badge-${dog.sterilized ? 'green' : 'yellow'}`}>
                    {dog.sterilized ? '✂️ Sterilized' : 'Not Sterilized'}
                  </span>
                  <span style={{ fontSize: '0.85rem' }}>
                    {selected?.dogId === dog.dogId ? '▲' : '▼'}
                  </span>
                </div>
              </div>
            </div>

            {/* Expanded dog panel */}
            {selected?.dogId === dog.dogId && (
              <div className="card" style={{ borderTop: '1px solid var(--border)', borderRadius: '0 0 var(--radius) var(--radius)', marginBottom: 16 }}>

                {/* View Profile link */}
                <Link
                  to={`/dog/${dog.qrId}`}
                  className="btn btn-outline btn-sm"
                  style={{ marginBottom: 16, display: 'inline-block' }}
                >
                  👁️ View Public Profile
                </Link>

                {/* Sterilization */}
                <div className="divider" />
                <h3 style={{ fontFamily: 'Syne, sans-serif', marginBottom: 10 }}>Sterilization</h3>
                {dog.sterilized ? (
                  <div className="msg msg-success">
                    ✅ Sterilized on {new Date(dog.sterilizationDate).toLocaleDateString()}
                  </div>
                ) : (
                  <button className="btn btn-warning" onClick={() => handleSterilize(dog.dogId)}>
                    ✂️ Mark as Sterilized
                  </button>
                )}

                {/* Vaccination */}
                <div className="divider" />
                <h3 style={{ fontFamily: 'Syne, sans-serif', marginBottom: 10 }}>Add Vaccination</h3>

                <div className="form-group">
                  <label>Vaccine Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Anti-Rabies"
                    value={vacForm.vaccineName}
                    onChange={e => setVacForm(f => ({ ...f, vaccineName: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>Date Given</label>
                  <input type="date" value={vacForm.date} onChange={e => setVacForm(f => ({ ...f, date: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Next Due Date</label>
                  <input type="date" value={vacForm.nextDueDate} onChange={e => setVacForm(f => ({ ...f, nextDueDate: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Notes</label>
                  <input type="text" placeholder="Optional notes" value={vacForm.notes} onChange={e => setVacForm(f => ({ ...f, notes: e.target.value }))} />
                </div>
                <button className="btn btn-primary" onClick={() => handleVaccinate(dog.dogId)}>
                  💉 Add Vaccination Record
                </button>

                {/* Existing vaccination records */}
                {dog.vaccinationRecords?.length > 0 && (
                  <>
                    <div className="divider" />
                    <h3 style={{ fontFamily: 'Syne, sans-serif', marginBottom: 10 }}>Vaccination History</h3>
                    {dog.vaccinationRecords.map((v, i) => (
                      <div key={i} className="vac-row">
                        <div className="vac-name">💉 {v.vaccineName}</div>
                        <div className="vac-meta">
                          {new Date(v.date).toLocaleDateString()}
                          {v.nextDueDate && ` → Next: ${new Date(v.nextDueDate).toLocaleDateString()}`}
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>
        ))}

        {!loading && dogs.length === 0 && (
          <div className="center" style={{ color: 'var(--text-muted)' }}>No dogs found</div>
        )}

      </div>
      <AdminNav />
    </>
  );
}

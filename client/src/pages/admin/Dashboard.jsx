// Admin Dashboard — summary stats + recent reports
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar   from '../../components/Navbar.jsx';
import AdminNav from '../../components/AdminNav.jsx';
import { useAuth } from '../../App.jsx';

export default function Dashboard() {
  const { token } = useAuth();
  const [stats, setStats]     = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/dashboard', { headers }).then(r => r.json()),
      fetch('/api/reports',         { headers }).then(r => r.json()),
    ]).then(([s, r]) => {
      setStats(s);
      setReports(r.slice(0, 5)); // show latest 5
    }).finally(() => setLoading(false));
  }, []);

  const updateReportStatus = async (reportId, status) => {
    await fetch(`/api/reports/${reportId}/status`, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    setReports(rpts => rpts.map(r => r.reportId === reportId ? { ...r, status } : r));
  };

  if (loading) return (
    <>
      <Navbar isAdmin />
      <div className="center"><div className="spinner" /></div>
    </>
  );

  return (
    <>
      <Navbar isAdmin />
      <div className="container page">

        <h1 className="section-title">Dashboard</h1>

        {/* Stats grid */}
        <div className="stats-grid">
          <div className="stat-card stat-green">
            <div className="stat-num">{stats?.totalDogs ?? 0}</div>
            <div className="stat-label">Total Dogs</div>
          </div>
          <div className="stat-card stat-green">
            <div className="stat-num">{stats?.sterilizedDogs ?? 0}</div>
            <div className="stat-label">Sterilized</div>
          </div>
          <div className="stat-card stat-yellow">
            <div className="stat-num">{stats?.vaccinationDue ?? 0}</div>
            <div className="stat-label">Vac Due</div>
          </div>
          <div className="stat-card stat-red">
            <div className="stat-num">{stats?.pendingReports ?? 0}</div>
            <div className="stat-label">Pending Reports</div>
          </div>
        </div>

        {/* Quick actions */}
        <div className="card">
          <h2 className="section-title">Quick Actions</h2>
          <Link to="/admin/qr"   className="btn btn-primary" style={{ marginBottom: 10 }}>
            📷 Generate QR Codes
          </Link>
          <Link to="/admin/dogs" className="btn btn-outline">
            🐕 Manage Dogs
          </Link>
        </div>

        {/* Recent reports */}
        <div className="card">
          <h2 className="section-title">Recent Reports</h2>
          {reports.length === 0 && (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No reports yet</p>
          )}
          {reports.map(r => (
            <div key={r.reportId} className="report-item">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div className="report-type">🚨 {r.issueType.replace('_', ' ')}</div>
                  <div className="report-meta">
                    {r.dogId && `Dog: ${r.dogId}  •  `}
                    {new Date(r.createdAt).toLocaleDateString()}
                  </div>
                  {r.description && (
                    <div className="report-meta" style={{ marginTop: 4 }}>{r.description}</div>
                  )}
                </div>
                <span className={`badge badge-${
                  r.status === 'resolved' ? 'green' :
                  r.status === 'reviewed' ? 'yellow' : 'red'
                }`} style={{ textTransform: 'capitalize', flexShrink: 0 }}>
                  {r.status}
                </span>
              </div>
              {r.status === 'pending' && (
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <button
                    className="btn btn-sm btn-warning"
                    onClick={() => updateReportStatus(r.reportId, 'reviewed')}
                  >Mark Reviewed</button>
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => updateReportStatus(r.reportId, 'resolved')}
                  >Resolve</button>
                </div>
              )}
            </div>
          ))}
        </div>

      </div>
      <AdminNav />
    </>
  );
}

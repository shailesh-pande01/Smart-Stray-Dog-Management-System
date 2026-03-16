// Navbar — top bar with branding and optional admin link
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../App.jsx';

export default function Navbar({ isAdmin }) {
  const { token, adminName, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span>🐾</span> StrayTrack
      </Link>

      <div className="navbar-actions">
        {token && isAdmin ? (
          <>
            <span style={{ fontSize: '0.8rem', opacity: 0.7, alignSelf: 'center' }}>
              {adminName}
            </span>
            <button
              onClick={handleLogout}
              style={{
                background: 'rgba(255,255,255,0.15)',
                border: 'none',
                color: '#fff',
                padding: '6px 12px',
                borderRadius: 6,
                cursor: 'pointer',
                fontSize: '0.8rem',
                fontFamily: 'Syne, sans-serif',
                fontWeight: 600,
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <Link to="/admin/login" className="navbar-link">Admin</Link>
        )}
      </div>
    </nav>
  );
}

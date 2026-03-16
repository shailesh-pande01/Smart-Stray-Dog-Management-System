// Home Page — public landing, explains the system
import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';

export default function Home() {
  return (
    <>
      <Navbar />

      {/* Hero */}
      <div className="hero">
        <div className="container" style={{ padding: '0' }}>
          <h1>🐾 Smart Stray Dog Management</h1>
          <p>
            Helping NGOs track, sterilize, and vaccinate stray dogs.
            Scan any dog collar QR code to view their health profile.
          </p>
        </div>
      </div>

      <div className="container page">

        {/* How it works */}
        <div className="card">
          <h2 className="section-title">How It Works</h2>
          <div className="info-row">
            <span>📷 Scan QR on collar</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Step 1</span>
          </div>
          <div className="info-row">
            <span>🐕 View dog profile</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Step 2</span>
          </div>
          <div className="info-row">
            <span>📋 Check vaccination status</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Step 3</span>
          </div>
          <div className="info-row">
            <span>🚨 Report an issue</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Step 4</span>
          </div>
        </div>

        {/* Quick actions */}
        <div className="card">
          <h2 className="section-title" style={{ marginBottom: 12 }}>Quick Access</h2>
          <Link to="/dog/QR-2024-001" className="btn btn-primary" style={{ marginBottom: 10 }}>
            👁️ View Demo Dog Profile
          </Link>
          <Link to="/report" className="btn btn-outline">
            🚨 Report an Issue
          </Link>
        </div>

        {/* About */}
        <div className="card">
          <h2 className="section-title">About This System</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.7' }}>
            This system helps animal welfare organizations manage the
            entire lifecycle of stray dog care — from initial capture and
            registration, through sterilization and vaccination, to safe
            release back into the community.
          </p>
        </div>

      </div>
    </>
  );
}

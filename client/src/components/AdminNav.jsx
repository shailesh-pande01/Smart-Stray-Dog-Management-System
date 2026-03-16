// AdminNav — bottom tab bar for admin pages (mobile-friendly)
import React from 'react';
import { NavLink } from 'react-router-dom';

export default function AdminNav() {
  return (
    <nav className="bottom-nav">
      <NavLink to="/admin" end className={({ isActive }) => isActive ? 'active' : ''}>
        <span className="nav-icon">📊</span> Dashboard
      </NavLink>
      <NavLink to="/admin/dogs" className={({ isActive }) => isActive ? 'active' : ''}>
        <span className="nav-icon">🐕</span> Dogs
      </NavLink>
      <NavLink to="/admin/qr" className={({ isActive }) => isActive ? 'active' : ''}>
        <span className="nav-icon">📷</span> QR Codes
      </NavLink>
    </nav>
  );
}

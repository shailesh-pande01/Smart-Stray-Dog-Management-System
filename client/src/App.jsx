// App.jsx — main router and auth context
import React, { createContext, useContext, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Public pages
import Home         from './pages/Home.jsx';
import DogProfile   from './pages/DogProfile.jsx';
import CitizenReport from './pages/CitizenReport.jsx';

// Admin pages
import Login        from './pages/admin/Login.jsx';
import Dashboard    from './pages/admin/Dashboard.jsx';
import RegisterDog  from './pages/admin/RegisterDog.jsx';
import DogManagement from './pages/admin/DogManagement.jsx';
import QRManagement from './pages/admin/QRManagement.jsx';

// Auth context — stores token and exposes login/logout
export const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

function PrivateRoute({ children }) {
  const { token } = useAuth();
  return token ? children : <Navigate to="/admin/login" replace />;
}

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [adminName, setAdminName] = useState(localStorage.getItem('adminName') || '');

  const login = (tok, name) => {
    setToken(tok);
    setAdminName(name);
    localStorage.setItem('token', tok);
    localStorage.setItem('adminName', name);
  };

  const logout = () => {
    setToken('');
    setAdminName('');
    localStorage.removeItem('token');
    localStorage.removeItem('adminName');
  };

  return (
    <AuthContext.Provider value={{ token, adminName, login, logout }}>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/"              element={<Home />} />
          <Route path="/dog/:qrId"     element={<DogProfile />} />
          <Route path="/report/:dogId" element={<CitizenReport />} />
          <Route path="/report"        element={<CitizenReport />} />

          {/* Admin */}
          <Route path="/admin/login"   element={<Login />} />
          <Route path="/admin"         element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/admin/register/:qrId" element={<PrivateRoute><RegisterDog /></PrivateRoute>} />
          <Route path="/admin/dogs"    element={<PrivateRoute><DogManagement /></PrivateRoute>} />
          <Route path="/admin/qr"      element={<PrivateRoute><QRManagement /></PrivateRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthContext.Provider>
  );
}

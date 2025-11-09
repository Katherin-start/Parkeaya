// src/App.js - VERSIÓN CORREGIDA
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/login/login';
import AdminDashboard from './components/Dashboards/AdminDashboard';
import OwnerDashboard from './components/Dashboards/OwnerDashboard';

const DashboardRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Cargando...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  console.log('🔍 DEBUG REDIRECCIÓN - Usuario completo:', user);
  console.log('🎯 Rol:', user.rol);
  console.log('👑 is_superuser:', user.is_superuser);
  console.log('💼 is_staff:', user.is_staff);

  // ✅ LÓGICA MEJORADA - Priorizar el rol específico
  if (user.rol === 'owner') {
    console.log('➡️ 🟢 REDIRIGIENDO A OWNER DASHBOARD');
    return <Navigate to="/owner-dashboard" />;
  } else if (user.rol === 'admin' || user.is_superuser || user.is_staff) {
    console.log('➡️ 🔷 REDIRIGIENDO A ADMIN DASHBOARD');
    return <Navigate to="/admin-dashboard" />;
  } else {
    console.log('➡️ 🔴 ROL NO RECONOCIDO - Redirigiendo a login');
    return <Navigate to="/login" />;
  }
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<DashboardRedirect />} />
          <Route path="/admin-dashboard/*" element={<AdminDashboard />} />
          <Route path="/owner-dashboard/*" element={<OwnerDashboard />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
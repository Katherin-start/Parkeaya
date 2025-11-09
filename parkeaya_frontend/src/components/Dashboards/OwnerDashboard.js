// src/components/Dashboards/OwnerDashboard.js
import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import OwnerSidebar from './OwnerSidebar';
import OwnerHeader from './OwnerHeader';
import OwnerHome from '../sectionsOwner/OwnerHome';
import UserManagement from '../sectionsOwner/UserManagement';
import ParkingSpaces from '../sectionsOwner/ParkingSpaces';
import ReservationsOwner from '../sectionsOwner/ReservationsOwner';
import PaymentsOwner from '../sectionsOwner/PaymentsOwner';
import ParkingMap from '../sectionsOwner/ParkingMap';
import SettingsOwner from '../sectionsOwner/SettingsOwner';
import './Dashboard.css';

function OwnerDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    const token = localStorage.getItem('access_token');

    if (userData && token) {
      const userObj = JSON.parse(userData);
      setUser(userObj);
      
      // Verificar que realmente sea un owner
      if (userObj.rol === 'owner') {
        setLoading(false);
      } else {
        console.log('❌ Usuario no es owner, redirigiendo...');
        navigate('/login');
      }
    } else {
      console.log('❌ Redirigiendo a login - falta token o usuario');
      navigate('/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  if (loading) {
    return <div className="loading">Verificando permisos de propietario...</div>;
  }

  if (!user) {
    return <div className="loading">Cargando...</div>;
  }

  return (
    <div className="dashboard owner-dashboard">
      <OwnerSidebar 
        isOpen={sidebarOpen} 
        currentPath={location.pathname}
        onNavigate={navigate}
        user={user}
      />
      
      <div className={`dashboard-main ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <OwnerHeader 
          user={user}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onLogout={handleLogout}
        />
        
        <div className="dashboard-content">
          <Routes>
            <Route 
              path="/" 
              element={<OwnerHome user={user} />} 
            />
            <Route 
              path="/home" 
              element={<OwnerHome user={user} />} 
            />
            <Route path="/users" element={<UserManagement user={user} />} />
            <Route path="/parking-spaces" element={<ParkingSpaces user={user} />} />
            <Route path="/reservations" element={<ReservationsOwner user={user} />} />
            <Route path="/payments" element={<PaymentsOwner user={user} />} />
            <Route path="/parking-map" element={<ParkingMap user={user} />} />
            <Route path="/settings" element={<SettingsOwner user={user} />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

export default OwnerDashboard;
// src/components/Dashboards/OwnerSidebar.js
import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faHome,
  faUsers,
  faParking,
  faCalendarCheck,
  faCreditCard,
  faMap,
  faCog
} from '@fortawesome/free-solid-svg-icons';
import './Sidebar.css';

const OwnerSidebar = ({ isOpen, currentPath, onNavigate, user }) => {
  const menuItems = [
    { path: '/owner-dashboard/home', icon: faHome, label: 'Inicio', exact: true },
    { path: '/owner-dashboard/users', icon: faUsers, label: 'Gestión de Usuarios' },
    { path: '/owner-dashboard/parking-spaces', icon: faParking, label: 'Espacios de Estacionamiento' },
    { path: '/owner-dashboard/reservations', icon: faCalendarCheck, label: 'Reservaciones' },
    { path: '/owner-dashboard/payments', icon: faCreditCard, label: 'Pagos Recibidos' },
    { path: '/owner-dashboard/parking-map', icon: faMap, label: 'Mapa del Estacionamiento' },
    { path: '/owner-dashboard/settings', icon: faCog, label: 'Configuraciones' },
  ];

  const isActive = (path, exact = false) => {
    if (exact) {
      return currentPath === path;
    }
    return currentPath.startsWith(path);
  };

  return (
    <div className={`sidebar ${isOpen ? 'open' : 'closed'} owner-sidebar`}>
      <div className="sidebar-header">
        <div className="brand">
          <div className="brand-icon">
            <FontAwesomeIcon icon={faParking} />
          </div>
          {isOpen && (
            <div className="brand-text">
              <h3>Parking</h3>
              <span>Panel Propietario</span>
            </div>
          )}
        </div>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <button
            key={item.path}
            className={`nav-item ${isActive(item.path, item.exact) ? 'active' : ''}`}
            onClick={() => onNavigate(item.path)}
          >
            <FontAwesomeIcon icon={item.icon} className="nav-icon" />
            {isOpen && <span className="nav-label">{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        {isOpen && user && (
          <div className="user-info">
            <div className="user-avatar">
              {user.username?.charAt(0).toUpperCase()}
            </div>
            <div className="user-details">
              <div className="user-name">{user.username}</div>
              <div className="user-role">Propietario</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OwnerSidebar;
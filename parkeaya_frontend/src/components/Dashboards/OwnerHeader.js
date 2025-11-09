// src/components/Dashboards/OwnerHeader.js
import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUser,
  faSignOutAlt,
  faBars
} from '@fortawesome/free-solid-svg-icons';
import './Header.css';

const OwnerHeader = ({ user, onToggleSidebar, onLogout }) => {
  return (
    <header className="dashboard-header owner-header">
      <div className="header-left">
        <button className="sidebar-toggle" onClick={onToggleSidebar}>
          <FontAwesomeIcon icon={faBars} />
        </button>
        <div className="header-title">
          <h2>Panel de Control - Propietario</h2>
          <p>Gestión de tu estacionamiento</p>
        </div>
      </div>

      <div className="header-actions">
        <div className="user-menu">
          <div className="user-avatar">
            {user?.username?.charAt(0).toUpperCase()}
          </div>
          <div className="user-info">
            <span className="user-name">{user?.username}</span>
            <span className="user-role">Propietario</span>
          </div>
          <button className="logout-btn" onClick={onLogout} title="Cerrar Sesión">
            <FontAwesomeIcon icon={faSignOutAlt} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default OwnerHeader;
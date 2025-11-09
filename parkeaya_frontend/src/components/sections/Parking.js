import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faClock,
  faCheckCircle,
  faBan,
  faMapMarkerAlt,
  faParking,
  faDollarSign,
  faExclamationTriangle
} from "@fortawesome/free-solid-svg-icons";
import "./Parking.css";

function Parking() {
  const [solicitudes, setSolicitudes] = useState([]);
  const [estacionamientos, setEstacionamientos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("solicitudes");

  const API_BASE = 'http://localhost:8000/api';

  const getAuthHeaders = () => {
    const token = localStorage.getItem('access_token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  // ✅ FUNCIÓN SIMPLE CON FETCH
  const makeRequest = async (endpoint, options = {}) => {
    const url = `${API_BASE}${endpoint}`;
    console.log('🌐 Request to:', url);
    
    const response = await fetch(url, {
      headers: getAuthHeaders(),
      ...options,
    });
    
    return response;
  };

  useEffect(() => {
    fetchSolicitudes();
    fetchEstacionamientos();
  }, []);

  const fetchSolicitudes = async () => {
    try {
      setError(null);
      console.log("🔍 Fetching solicitudes...");
      
      // ✅ USAR makeRequest DIRECTAMENTE
      const response = await makeRequest('/parking/approval-requests/');
      
      console.log("📡 Response status:", response.status);
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log("📦 Data received:", data);
      
      // Filtrar solicitudes pendientes
      const solicitudesPendientes = data.results ? 
        data.results.filter(s => s.estado === 'pendiente') : 
        data.filter(s => s.estado === 'pendiente');
      
      setSolicitudes(solicitudesPendientes);
    } catch (error) {
      console.error("❌ Error al cargar solicitudes:", error);
      setError(error.message);
      setSolicitudes([]);
    }
  };

  const fetchEstacionamientos = async () => {
    try {
      console.log("🔍 Fetching estacionamientos...");
      
      const response = await makeRequest('/parking/');
      console.log("📡 Response status:", response.status);

      if (!response.ok) {
        throw new Error(`Error ${response.status} al cargar estacionamientos`);
      }

      const data = await response.json();
      console.log("📦 Estacionamientos data:", data);
      
      let estacionamientosData = [];
      
      if (data.results) {
        estacionamientosData = data.results;
      } else if (Array.isArray(data)) {
        estacionamientosData = data;
      }
      
      const estacionamientosAprobados = estacionamientosData.filter(e => 
        e.aprobado === true || e.estado === 'aprobado'
      );
      
      setEstacionamientos(estacionamientosAprobados);
    } catch (error) {
      console.error("Error al obtener estacionamientos:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // ... (resto de las funciones handleApprove, handleReject, etc.)

  const handleApprove = async (solicitudId) => {
    if (!window.confirm("¿Aprobar este estacionamiento?")) return;

    try {
      const response = await makeRequest(`/parking/approval-requests/${solicitudId}/aprobar/`, {
        method: "POST",
      });

      if (response.ok) {
        alert("✅ Solicitud aprobada correctamente.");
        fetchSolicitudes();
        fetchEstacionamientos();
      } else {
        alert(`Error: ${response.status}`);
      }
    } catch (error) {
      console.error("Error al aprobar:", error);
      alert("Error al aprobar la solicitud.");
    }
  };

  const handleReject = async (solicitudId) => {
    const motivo = prompt("Ingrese motivo de rechazo:");
    if (!motivo) return;

    try {
      const response = await makeRequest(`/parking/approval-requests/${solicitudId}/rechazar/`, {
        method: "POST",
        body: JSON.stringify({ motivo }),
      });

      if (response.ok) {
        alert("🚫 Solicitud rechazada.");
        fetchSolicitudes();
      } else {
        alert(`Error: ${response.status}`);
      }
    } catch (error) {
      console.error("Error al rechazar:", error);
      alert("Error al rechazar la solicitud.");
    }
  };

  const handleBlock = async (id) => {
    try {
      const response = await makeRequest(`/parking/${id}/`, {
        method: "PATCH",
        body: JSON.stringify({ activo: false }),
      });

      if (response.ok) {
        alert("🚫 Estacionamiento bloqueado.");
        fetchEstacionamientos();
      } else {
        alert(`Error: ${response.status}`);
      }
    } catch (error) {
      console.error("Error al bloquear:", error);
      alert("Error al bloquear el estacionamiento.");
    }
  };

  const handleUnblock = async (id) => {
    try {
      const response = await makeRequest(`/parking/${id}/`, {
        method: "PATCH",
        body: JSON.stringify({ activo: true }),
      });

      if (response.ok) {
        alert("✅ Estacionamiento desbloqueado.");
        fetchEstacionamientos();
      } else {
        alert(`Error: ${response.status}`);
      }
    } catch (error) {
      console.error("Error al desbloquear:", error);
      alert("Error al desbloquear el estacionamiento.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Eliminar este estacionamiento permanentemente?")) return;

    try {
      const response = await makeRequest(`/parking/${id}/`, {
        method: "DELETE",
      });

      if (response.ok) {
        alert("🗑 Estacionamiento eliminado.");
        fetchEstacionamientos();
      } else {
        alert(`Error: ${response.status}`);
      }
    } catch (error) {
      console.error("Error al eliminar:", error);
      alert("Error al eliminar el estacionamiento.");
    }
  };

  // ... (resto del JSX)

  return (
    <div className="parking-management">
      <h2><FontAwesomeIcon icon={faParking} /> Gestión de Estacionamientos</h2>
      
      <div className="tabs-navigation">
        <button 
          onClick={() => setActiveTab("solicitudes")} 
          className={activeTab === "solicitudes" ? "active" : ""}
        >
          <FontAwesomeIcon icon={faClock} /> Solicitudes Pendientes ({solicitudes.length})
        </button>
        <button 
          onClick={() => setActiveTab("estacionamientos")} 
          className={activeTab === "estacionamientos" ? "active" : ""}
        >
          <FontAwesomeIcon icon={faCheckCircle} /> Estacionamientos Aprobados ({estacionamientos.length})
        </button>
      </div>

      {activeTab === "solicitudes" ? (
        <div className="solicitudes-container">
          {solicitudes.length === 0 ? (
            <div className="empty-state">
              <FontAwesomeIcon icon={faCheckCircle} size="2x" />
              <p>No hay solicitudes pendientes</p>
            </div>
          ) : (
            solicitudes.map((solicitud) => (
              <div key={solicitud.id} className="solicitud-card">
                <div className="solicitud-header">
                  <h4>{solicitud.nombre || solicitud.nombre_estacionamiento || "Sin nombre"}</h4>
                  <span className="badge pending">Pendiente</span>
                </div>
                <div className="solicitud-details">
                  <p><FontAwesomeIcon icon={faMapMarkerAlt} /> {solicitud.direccion || "Sin dirección"}</p>
                  <p><FontAwesomeIcon icon={faDollarSign} /> ${solicitud.tarifa_hora || 0}/hora</p>
                  {solicitud.descripcion && <p>{solicitud.descripcion}</p>}
                </div>
                <div className="solicitud-actions">
                  <button className="btn-approve" onClick={() => handleApprove(solicitud.id)}>
                    <FontAwesomeIcon icon={faCheckCircle} /> Aprobar
                  </button>
                  <button className="btn-reject" onClick={() => handleReject(solicitud.id)}>
                    <FontAwesomeIcon icon={faBan} /> Rechazar
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="estacionamientos-container">
          {estacionamientos.length === 0 ? (
            <div className="empty-state">
              <FontAwesomeIcon icon={faParking} size="2x" />
              <p>No hay estacionamientos aprobados</p>
            </div>
          ) : (
            estacionamientos.map((estacionamiento) => (
              <div key={estacionamiento.id} className="estacionamiento-card">
                <div className="estacionamiento-header">
                  <h4>{estacionamiento.nombre}</h4>
                  <span className={`badge ${estacionamiento.activo ? 'active' : 'blocked'}`}>
                    {estacionamiento.activo ? 'Activo' : 'Bloqueado'}
                  </span>
                </div>
                <div className="estacionamiento-details">
                  <p><FontAwesomeIcon icon={faMapMarkerAlt} /> {estacionamiento.direccion}</p>
                  <p><FontAwesomeIcon icon={faDollarSign} /> ${estacionamiento.tarifa_hora}/hora</p>
                  <p>Plazas: {estacionamiento.plazas_disponibles || 0}/{estacionamiento.total_plazas || 0}</p>
                </div>
                <div className="estacionamiento-actions">
                  {estacionamiento.activo ? (
                    <button className="btn-warning" onClick={() => handleBlock(estacionamiento.id)}>
                      <FontAwesomeIcon icon={faBan} /> Bloquear
                    </button>
                  ) : (
                    <button className="btn-success" onClick={() => handleUnblock(estacionamiento.id)}>
                      <FontAwesomeIcon icon={faCheckCircle} /> Desbloquear
                    </button>
                  )}
                  <button className="btn-danger" onClick={() => handleDelete(estacionamiento.id)}>
                    <FontAwesomeIcon icon={faBan} /> Eliminar
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default Parking;
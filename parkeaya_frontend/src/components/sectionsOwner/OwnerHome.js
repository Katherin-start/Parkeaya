// src/components/sectionsOwner/OwnerHome.js
import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faParking,
  faCar,
  faDollarSign,
  faCalendarCheck,
  faMap,
  faExclamationTriangle,
  faUsers,
  faClock,
  faChartBar,
  faCog,
  faSync,
  faEye,
  faPlus
} from '@fortawesome/free-solid-svg-icons';
import './OwnerHome.css';

const OwnerHome = ({ user }) => {
  const [loading, setLoading] = useState(true);
  const [parkingData, setParkingData] = useState(null);
  const [reservationsData, setReservationsData] = useState([]);
  const [paymentsData, setPaymentsData] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [stats, setStats] = useState({});
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const API_BASE = 'http://localhost:8000/api';

  const getAuthHeaders = () => {
    const token = localStorage.getItem('access_token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  useEffect(() => {
    loadOwnerData();
  }, []);

  const loadOwnerData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Cargar estacionamientos del owner
      const parkingResponse = await fetch(`${API_BASE}/parking/`, {
        headers: getAuthHeaders()
      });

      if (parkingResponse.ok) {
        const parkingData = await parkingResponse.json();
        console.log('✅ Estacionamientos del owner:', parkingData);
        
        // Para local owner, tomamos el primer estacionamiento
        const ownerParking = Array.isArray(parkingData) ? 
          parkingData[0] : 
          parkingData.results?.[0] || null;
        
        setParkingData(ownerParking);

        // Cargar datos relacionados si hay estacionamiento
        if (ownerParking && ownerParking.id) {
          await Promise.allSettled([
            loadReservationsData(ownerParking.id),
            loadPaymentsData(ownerParking.id)
          ]);
        }

        calculateRealTimeStats();
      } else if (parkingResponse.status === 401) {
        setError('Error de autenticación');
      } else if (parkingResponse.status === 500) {
        setError('Error interno del servidor al cargar estacionamientos');
      } else {
        setError(`Error ${parkingResponse.status} al cargar datos`);
      }
    } catch (error) {
      console.error('💥 Error loading owner data:', error);
      setError('Error de conexión con el servidor');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadReservationsData = async (parkingId) => {
    try {
      console.log('📋 Cargando reservas para parking:', parkingId);
      const response = await fetch(`${API_BASE}/reservations/`, {
        headers: getAuthHeaders()
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Reservas cargadas:', data);
        
        // Filtrar reservas del estacionamiento actual
        let parkingReservations = [];
        
        if (Array.isArray(data)) {
          parkingReservations = data.filter(r => {
            const estacionamientoId = r.estacionamiento?.id || r.estacionamiento || r.parking_lot?.id || r.parking_lot;
            return estacionamientoId === parkingId;
          });
        } else if (data.results && Array.isArray(data.results)) {
          parkingReservations = data.results.filter(r => {
            const estacionamientoId = r.estacionamiento?.id || r.estacionamiento || r.parking_lot?.id || r.parking_lot;
            return estacionamientoId === parkingId;
          });
        }
        
        console.log(`📊 ${parkingReservations.length} reservas encontradas para este parking`);
        setReservationsData(parkingReservations);
        
        // Generar actividad real basada en reservas
        generateRealActivity(parkingReservations);
      } else if (response.status === 500) {
        console.log('ℹ️  Error 500 - No hay reservas en la base de datos');
        setReservationsData([]);
      } else {
        console.warn(`⚠️ Error ${response.status} al cargar reservas`);
        setReservationsData([]);
      }
    } catch (error) {
      console.log('ℹ️  Error cargando reservas');
      setReservationsData([]);
    }
  };

  const loadPaymentsData = async (parkingId) => {
    try {
      console.log('💰 Cargando pagos para parking:', parkingId);
      const response = await fetch(`${API_BASE}/payments/`, {
        headers: getAuthHeaders()
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Pagos cargados:', data);
        
        // Filtrar pagos del estacionamiento actual
        let parkingPayments = [];
        
        if (Array.isArray(data)) {
          parkingPayments = data.filter(p => {
            const estacionamientoId = p.estacionamiento?.id || p.estacionamiento || p.parking_lot?.id || p.parking_lot;
            return estacionamientoId === parkingId;
          });
        } else if (data.results && Array.isArray(data.results)) {
          parkingPayments = data.results.filter(p => {
            const estacionamientoId = p.estacionamiento?.id || p.estacionamiento || p.parking_lot?.id || p.parking_lot;
            return estacionamientoId === parkingId;
          });
        }
        
        console.log(`💰 ${parkingPayments.length} pagos encontrados para este parking`);
        setPaymentsData(parkingPayments);
        
        // Agregar actividad de pagos
        generatePaymentActivity(parkingPayments);
      } else if (response.status === 500) {
        console.log('ℹ️  Error 500 - No hay pagos en la base de datos');
        setPaymentsData([]);
      } else {
        console.warn(`⚠️ Error ${response.status} al cargar pagos`);
        setPaymentsData([]);
      }
    } catch (error) {
      console.log('ℹ️  Error cargando pagos');
      setPaymentsData([]);
    }
  };

  const generateRealActivity = (reservations) => {
    if (!reservations || reservations.length === 0) {
      console.log('📭 No hay reservas reales');
      return;
    }

    const today = new Date();
    const recentReservations = reservations
      .filter(reservation => {
        try {
          const reservationDate = new Date(reservation.fecha_reserva || reservation.reservation_date || reservation.created_at || reservation.fecha_creacion);
          const timeDiff = today - reservationDate;
          const hoursDiff = timeDiff / (1000 * 60 * 60);
          return hoursDiff <= 24;
        } catch (dateError) {
          console.warn('Error procesando fecha de reserva:', reservation);
          return false;
        }
      })
      .slice(0, 4)
      .map(reservation => {
        const reservationDate = new Date(reservation.fecha_reserva || reservation.reservation_date || reservation.created_at || reservation.fecha_creacion);
        const timeDiff = today - reservationDate;
        const hoursDiff = Math.floor(timeDiff / (1000 * 60 * 60));
        const minutesDiff = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
        
        let timeText = '';
        if (hoursDiff > 0) {
          timeText = `Hace ${hoursDiff} h`;
        } else if (minutesDiff > 0) {
          timeText = `Hace ${minutesDiff} min`;
        } else {
          timeText = 'Recién';
        }

        const reservationId = reservation.id ? `#${reservation.id.toString().substring(0, 6)}` : '#Nueva';
        
        return {
          type: 'reservation',
          message: `Reserva ${reservationId}`,
          time: timeText,
          amount: reservation.monto ? `$${reservation.monto}` : null,
          status: reservation.estado || reservation.status || 'confirmada'
        };
      });

    console.log(`📈 Generadas ${recentReservations.length} actividades de reservas`);
    setRecentActivity(prev => [...recentReservations, ...prev].slice(0, 6));
  };

  const generatePaymentActivity = (payments) => {
    if (!payments || payments.length === 0) {
      return;
    }

    const today = new Date();
    const recentPayments = payments
      .filter(payment => {
        try {
          const paymentDate = new Date(payment.fecha || payment.date || payment.created_at || payment.fecha_creacion);
          const timeDiff = today - paymentDate;
          const hoursDiff = timeDiff / (1000 * 60 * 60);
          return hoursDiff <= 24;
        } catch (dateError) {
          console.warn('Error procesando fecha de pago:', payment);
          return false;
        }
      })
      .slice(0, 2)
      .map(payment => {
        const paymentDate = new Date(payment.fecha || payment.date || payment.created_at || payment.fecha_creacion);
        const timeDiff = today - paymentDate;
        const hoursDiff = Math.floor(timeDiff / (1000 * 60 * 60));
        const minutesDiff = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
        
        let timeText = '';
        if (hoursDiff > 0) {
          timeText = `Hace ${hoursDiff} h`;
        } else if (minutesDiff > 0) {
          timeText = `Hace ${minutesDiff} min`;
        } else {
          timeText = 'Recién';
        }

        const amount = payment.monto || payment.amount || 0;
        
        return {
          type: 'payment',
          message: `Pago recibido`,
          time: timeText,
          amount: `$${parseFloat(amount).toFixed(2)}`,
          status: 'completado'
        };
      });

    console.log(`💰 Generadas ${recentPayments.length} actividades de pagos`);
    setRecentActivity(prev => [...recentPayments, ...prev].slice(0, 6));
  };

  const calculateRealTimeStats = () => {
    if (!parkingData) {
      setStats({
        occupancyRate: 0,
        dailyRevenue: 0,
        weeklyRevenue: 0,
        monthlyRevenue: 0,
        activeReservations: 0,
        availableSpaces: 0,
        totalSpaces: 0,
        occupiedSpaces: 0
      });
      return;
    }

    const totalSpaces = parkingData.total_plazas || parkingData.total_spaces || 0;
    const availableSpaces = parkingData.plazas_disponibles || parkingData.available_spaces || 0;
    const occupiedSpaces = totalSpaces - availableSpaces;
    const occupancyRate = totalSpaces > 0 ? (occupiedSpaces / totalSpaces) * 100 : 0;

    // Calcular ingresos reales
    const today = new Date().toDateString();
    const dailyRevenue = paymentsData.length > 0 ? 
      paymentsData
        .filter(p => {
          try {
            return new Date(p.fecha || p.date).toDateString() === today;
          } catch {
            return false;
          }
        })
        .reduce((sum, p) => sum + (parseFloat(p.monto) || parseFloat(p.amount) || 0), 0) : 0;

    const weeklyRevenue = paymentsData.length > 0 ? 
      paymentsData
        .filter(p => {
          try {
            const paymentDate = new Date(p.fecha || p.date);
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            return paymentDate >= weekAgo;
          } catch {
            return false;
          }
        })
        .reduce((sum, p) => sum + (parseFloat(p.monto) || parseFloat(p.amount) || 0), 0) : 0;

    const monthlyRevenue = paymentsData.length > 0 ? 
      paymentsData
        .filter(p => {
          try {
            const paymentDate = new Date(p.fecha || p.date);
            const monthAgo = new Date();
            monthAgo.setMonth(monthAgo.getMonth() - 1);
            return paymentDate >= monthAgo;
          } catch {
            return false;
          }
        })
        .reduce((sum, p) => sum + (parseFloat(p.monto) || parseFloat(p.amount) || 0), 0) : 0;

    const activeReservations = reservationsData.filter(r => 
      r.estado === 'activa' || r.status === 'active' || r.estado === 'confirmada'
    ).length;

    setStats({
      occupancyRate,
      dailyRevenue,
      weeklyRevenue,
      monthlyRevenue,
      activeReservations,
      availableSpaces,
      totalSpaces,
      occupiedSpaces
    });
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setRecentActivity([]);
    loadOwnerData();
  };

  const handleQuickAction = (action) => {
    switch (action) {
      case 'add_space':
        window.location.href = '/owner-dashboard/parking-spaces';
        break;
      case 'view_reservations':
        window.location.href = '/owner-dashboard/reservations';
        break;
      case 'manage_parking':
        window.location.href = '/owner-dashboard/parking-settings';
        break;
      case 'view_reports':
        window.location.href = '/owner-dashboard/reports';
        break;
      default:
        break;
    }
  };

  const quickActions = [
    {
      icon: faPlus,
      label: 'Agregar Espacio',
      description: 'Añadir nuevo espacio de estacionamiento',
      action: 'add_space',
      color: 'primary'
    },
    {
      icon: faCalendarCheck,
      label: 'Ver Reservas',
      description: 'Gestionar reservas activas',
      action: 'view_reservations',
      color: 'success'
    },
    {
      icon: faCog,
      label: 'Configurar',
      description: 'Ajustes del estacionamiento',
      action: 'manage_parking',
      color: 'warning'
    },
    {
      icon: faChartBar,
      label: 'Reportes',
      description: 'Ver reportes detallados',
      action: 'view_reports',
      color: 'info'
    }
  ];

  if (loading) {
    return (
      <div className="loading">
        <FontAwesomeIcon icon={faSync} spin size="2x" />
        <p>Cargando datos del estacionamiento...</p>
      </div>
    );
  }

  return (
    <div className="home-section owner-home">
      {/* Header con controles */}
      <div className="section-header">
        <div className="header-top">
          <div>
            <h2>Panel de Control - Estacionamiento</h2>
            <p>Gestión completa de tu local de estacionamiento</p>
          </div>
          <button 
            className={`refresh-btn ${refreshing ? 'refreshing' : ''}`}
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <FontAwesomeIcon icon={faSync} spin={refreshing} />
            {refreshing ? 'Actualizando...' : 'Actualizar'}
          </button>
        </div>
        
        <div className="user-welcome">
          <strong>{user?.username}</strong> - {parkingData?.nombre || parkingData?.name || 'Mi Estacionamiento'}
          {parkingData?.estado && (
            <span className={`status-badge ${parkingData.estado}`}>
              {parkingData.estado === 'activo' ? '🟢 Activo' : '🔴 Inactivo'}
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="error-message">
          <FontAwesomeIcon icon={faExclamationTriangle} />
          <span>{error}</span>
        </div>
      )}

      {/* Estadísticas principales */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon primary">
            <FontAwesomeIcon icon={faCar} />
          </div>
          <div className="stat-content">
            <h3>Ocupación Actual</h3>
            <div className="stat-number">{stats.occupancyRate?.toFixed(1)}%</div>
            <div className="stat-change">
              {stats.occupiedSpaces} de {stats.totalSpaces} espacios
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon success">
            <FontAwesomeIcon icon={faDollarSign} />
          </div>
          <div className="stat-content">
            <h3>Ingresos Hoy</h3>
            <div className="stat-number">${stats.dailyRevenue?.toFixed(2)}</div>
            <div className="stat-change">
              ${stats.weeklyRevenue?.toFixed(2)} esta semana
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon warning">
            <FontAwesomeIcon icon={faCalendarCheck} />
          </div>
          <div className="stat-content">
            <h3>Reservas Activas</h3>
            <div className="stat-number">{stats.activeReservations}</div>
            <div className="stat-change">
              Reservas en curso
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon revenue">
            <FontAwesomeIcon icon={faParking} />
          </div>
          <div className="stat-content">
            <h3>Espacios Libres</h3>
            <div className="stat-number">{stats.availableSpaces}</div>
            <div className="stat-change">
              Disponibles ahora
            </div>
          </div>
        </div>
      </div>

      {/* Grid de contenido principal */}
      <div className="content-grid">
        {/* Sección de controles rápidos */}
        <div className="quick-actions-section">
          <div className="section-header-inner">
            <h3>Acciones Rápidas</h3>
            <small>Gestión inmediata</small>
          </div>
          <div className="actions-grid">
            {quickActions.map((action, index) => (
              <button
                key={index}
                className={`action-btn ${action.color}`}
                onClick={() => handleQuickAction(action.action)}
              >
                <span className="action-icon">
                  <FontAwesomeIcon icon={action.icon} />
                </span>
                <span className="action-text">
                  <strong>{action.label}</strong>
                  <small>{action.description}</small>
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Actividad reciente - SOLO DATOS REALES */}
        <div className="recent-activity-section">
          <div className="section-header-inner">
            <h3>Actividad Reciente</h3>
            <small>Últimas 24 horas</small>
          </div>
          <div className="activity-list">
            {recentActivity.length > 0 ? (
              recentActivity.map((activity, index) => (
                <div key={index} className="activity-item">
                  <div className={`activity-dot ${activity.type}`}></div>
                  <div className="activity-content">
                    <div className="activity-message">{activity.message}</div>
                    <div className="activity-meta">
                      <span className="activity-time">{activity.time}</span>
                      {activity.amount && (
                        <span className="activity-amount">{activity.amount}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-activity">
                <FontAwesomeIcon icon={faClock} size="2x" />
                <p>No hay actividad reciente</p>
                <small>Las reservas y pagos aparecerán aquí</small>
              </div>
            )}
          </div>
        </div>
      </div>

      
    </div>
  );
};

export default OwnerHome;
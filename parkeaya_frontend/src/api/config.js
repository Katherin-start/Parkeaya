// src/services/api.js
const API_BASE = '/api';

export const apiRequest = async (url, options = {}) => {
    const token = localStorage.getItem('token');
    
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
        ...options,
    };

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}${url}`, config);
    
    if (response.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
        return;
    }
    
    return response;
};

// Servicios para el dashboard de administrador
export const adminAPI = {
    getDashboardData: async () => {
        const response = await apiRequest('/dashboard/stats/');
        return response.json();
    },
    
    getAdminDashboard: async () => {
        const response = await apiRequest('/admin-dashboard-data/');
        return response.json();
    },
    
    getRecentReservations: async () => {
        const response = await apiRequest('/dashboard/recent-reservations/');
        return response.json();
    }
};

// Servicios para el dashboard de propietario
export const ownerAPI = {
    getOwnerDashboard: async () => {
        const response = await apiRequest('/owner-dashboard-data/');
        return response.json();
    },
    
    getParkingStats: async (parkingId) => {
        const response = await apiRequest(`/parking/${parkingId}/stats/`);
        return response.json();
    }
};

// Servicio general para datos del dashboard
export const dashboardAPI = {
    getDashboardData: async () => {
        const response = await apiRequest('/dashboard-data/');
        return response.json();
    }
};
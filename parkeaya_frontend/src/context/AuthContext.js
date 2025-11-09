// src/context/AuthContext.js (Versión corregida)
import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from '../config/axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState(localStorage.getItem('access_token'));

    // Verificar token al cargar
    useEffect(() => {
        const verifyToken = async () => {
            const storedToken = localStorage.getItem('access_token');
            const storedUser = localStorage.getItem('user');
            
            if (storedToken && storedUser) {
                try {
                    // **CORRECCIÓN: Usar un endpoint que SÍ existe**
                    // Intentamos hacer una request a un endpoint que sabemos funciona
                    await axios.get('/parking/', {
                        headers: { Authorization: `Bearer ${storedToken}` }
                    });
                    
                    // Si la request funciona, el token es válido
                    const userData = JSON.parse(storedUser);
                    setUser(userData);
                    setToken(storedToken);
                    console.log('✅ Token verificado correctamente');
                    
                } catch (error) {
                    console.error('❌ Token inválido o expirado:', error);
                    
                    // **CORRECCIÓN: Intentar refresh token si está disponible**
                    const refreshToken = localStorage.getItem('refresh_token');
                    if (refreshToken) {
                        try {
                            console.log('🔄 Intentando refresh token...');
                            const refreshResponse = await axios.post('/token/refresh/', {
                                refresh: refreshToken
                            });
                            
                            const newToken = refreshResponse.data.access;
                            localStorage.setItem('access_token', newToken);
                            setToken(newToken);
                            
                            const userData = JSON.parse(storedUser);
                            setUser(userData);
                            console.log('✅ Token refrescado exitosamente');
                            
                        } catch (refreshError) {
                            console.error('❌ Error refrescando token:', refreshError);
                            // Limpiar todo si el refresh también falla
                            localStorage.removeItem('access_token');
                            localStorage.removeItem('refresh_token');
                            localStorage.removeItem('user');
                            setToken(null);
                            setUser(null);
                        }
                    } else {
                        // Limpiar si no hay refresh token
                        localStorage.removeItem('access_token');
                        localStorage.removeItem('refresh_token');
                        localStorage.removeItem('user');
                        setToken(null);
                        setUser(null);
                    }
                }
            } else {
                // No hay token almacenado
                setToken(null);
                setUser(null);
            }
            setLoading(false);
        };

        verifyToken();
    }, []);

    const login = async (username, password, isAdminLogin = false) => {
        try {
            const endpoint = isAdminLogin ? '/admin-login/' : '/simple-login/';
            
            console.log('🔍 Intentando login en:', endpoint);
            
            const response = await axios.post(endpoint, { username, password });
            const data = response.data;
            
            console.log('✅ Login exitoso, datos:', data);
            
            // Guardar en localStorage
            localStorage.setItem('access_token', data.access);
            if (data.refresh) {
                localStorage.setItem('refresh_token', data.refresh);
            }
            localStorage.setItem('user', JSON.stringify(data.user));
            
            // Actualizar estado
            setToken(data.access);
            setUser(data.user);
            
            return { 
                success: true, 
                user: data.user,
                userType: data.user.rol 
            };
            
        } catch (error) {
            console.error('❌ Error en login:', error);
            const errorMessage = error.response?.data?.error || 
                               error.response?.data?.detail || 
                               error.response?.data?.message ||
                               'Error de conexión con el servidor';
            
            return { 
                success: false, 
                error: errorMessage 
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
        console.log('🚪 Usuario deslogueado');
    };

    const value = {
        user,
        token,
        login,
        logout,
        loading,
        isAuthenticated: !!token
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
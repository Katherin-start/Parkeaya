import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext'; // Ajusta la ruta según tu estructura
import './login.css';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth(); // Usa el contexto de autenticación

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Usa la función login del AuthContext
      const result = await login(username, password, true); // true para admin-login
      
      console.log('🔍 DEBUG LOGIN - Resultado:', result);

      if (result.success) {
        // El AuthContext ya guardó el token y user en localStorage y estado
        console.log('✅ Login exitoso:', result.user);
        
        // ✅ LÓGICA CORREGIDA - Priorizar is_superuser/is_staff
        if (result.user.is_superuser || result.user.is_staff) {
          console.log('➡️ Redirigiendo a ADMIN dashboard');
          navigate('/admin-dashboard');
        } else if (result.user.rol === 'owner') {
          console.log('➡️ Redirigiendo a OWNER dashboard');
          navigate('/owner-dashboard');
        } else if (result.user.rol === 'admin') {
          console.log('➡️ Redirigiendo a ADMIN dashboard');
          navigate('/admin-dashboard');
        } else {
          console.log('➡️ Redirigiendo por defecto');
          navigate('/');
        }
      } else {
        setError(result.error || 'Error en el login');
      }
    } catch (error) {
      setError('Error de conexión con el servidor');
      console.error('❌ Error en login:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="brand-header">
          <div className="brand-name">PARKEAYA</div>
          <div className="brand-tagline">Sistema de Gestión de Estacionamientos</div>
        </div>
        
        <div className="login-form">
          <h2>Iniciar Sesión</h2>
          <p className="welcome-text">Ingresa a tu panel de administración</p>
          
          <form onSubmit={handleSubmit}>
            {error && <div className="error-message">{error}</div>}
            
            <div className="form-group">
              <label htmlFor="username">Usuario</label>
              <input
                id="username"
                type="text"
                placeholder="Ingresa tu usuario"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="password">Contraseña</label>
              <input
                id="password"
                type="password"
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
            
            <button 
              type="submit" 
              className="login-btn"
              disabled={isLoading}
            >
              {isLoading ? 'Ingresando...' : 'Ingresar al Sistema'}
            </button>
          </form>
          
          <div className="admin-note">
            <p>
              <strong>Acceso administrativo</strong> - Sistema de gestión para administradores y propietarios de estacionamientos
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
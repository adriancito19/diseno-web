import React, { useState } from 'react';
import './Modals.css';
import { X, LogIn, UserPlus } from 'lucide-react';

const LoginModal = ({
  isLoginOpen,
  setIsLoginOpen,
  handleLogin,
  handleRegister,
  loginEmail,
  setLoginEmail,
  loginPassword,
  setLoginPassword,
  loginNombre,
  setLoginNombre,
  authError
}) => {
  const [mode, setMode] = useState('login');

  if (!isLoginOpen) return null;

  const handleSubmit = (e) => {
    if (mode === 'login') {
      handleLogin(e);
    } else {
      handleRegister(e);
    }
  };

  return (
    <div className="modal-backdrop" onClick={() => setIsLoginOpen(false)}>
      <div className="login-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="login-header">
          <h3>{mode === 'login' ? 'Ingresar a Nova Gaming' : 'Crear Cuenta'}</h3>
          <button className="btn-close-modal" onClick={() => setIsLoginOpen(false)}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {mode === 'register' && (
            <div className="form-group-modern">
              <label htmlFor="login-nombre-input">Nombre</label>
              <input
                id="login-nombre-input"
                type="text"
                placeholder="Tu nombre completo"
                required
                value={loginNombre}
                onChange={(e) => setLoginNombre(e.target.value)}
              />
            </div>
          )}

          <div className="form-group-modern">
            <label htmlFor="login-email-input">Correo Electrónico</label>
            <input
              id="login-email-input"
              type="email"
              placeholder="ejemplo@correo.com"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
            />
          </div>

          <div className="form-group-modern">
            <label htmlFor="login-pwd-input">Contraseña</label>
            <input
              id="login-pwd-input"
              type="password"
              placeholder="Contraseña"
              required
              minLength={6}
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
            />
          </div>

          {authError && <p style={{ color: '#ff5c5c', fontSize: '14px' }}>{authError}</p>}

          {mode === 'login' && (
            <div className="login-options-row">
              <label className="checkbox-container">
                <input type="checkbox" /> Recordarme
              </label>
              <button type="button" className="btn-link-reset forgot-password" onClick={() => alert('Recuperación de contraseña no disponible en demo')}>¿Olvidaste tu contraseña?</button>
            </div>
          )}

          <button type="submit" className="btn-login-submit">
            {mode === 'login' ? <LogIn size={18} /> : <UserPlus size={18} />}
            {mode === 'login' ? 'Entrar a mi Cuenta' : 'Crear mi Cuenta'}
          </button>
        </form>

        <div className="login-footer">
          {mode === 'login' ? (
            <p>¿No tienes una cuenta? <button className="btn-link-accent" onClick={() => setMode('register')}>Regístrate Ahora</button></p>
          ) : (
            <p>¿Ya tienes cuenta? <button className="btn-link-accent" onClick={() => setMode('login')}>Inicia Sesión</button></p>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginModal;
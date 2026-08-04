import { useState } from 'react';
import './Modals.css';
import { X, LogIn, UserPlus, Mail } from 'lucide-react';

const GoogleIcon = () => (
  <svg className="google-icon" viewBox="0 0 18 18" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M17.64 9.205c0-.638-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.797 2.716v2.258h2.909c1.702-1.567 2.684-3.874 2.684-6.614Z"
    />
    <path
      fill="#34A853"
      d="M9 18c2.43 0 4.468-.806 5.956-2.181l-2.909-2.258c-.806.54-1.836.859-3.047.859-2.344 0-4.328-1.585-5.037-3.714H.956v2.332A9 9 0 0 0 9 18Z"
    />
    <path
      fill="#FBBC05"
      d="M3.963 10.706A5.41 5.41 0 0 1 3.682 9c0-.592.102-1.168.281-1.706V4.962H.956A9 9 0 0 0 0 9c0 1.452.347 2.827.956 4.038l3.007-2.332Z"
    />
    <path
      fill="#EA4335"
      d="M9 3.58c1.321 0 2.507.454 3.441 1.346l2.581-2.581C13.464.892 11.426 0 9 0A9 9 0 0 0 .956 4.962l3.007 2.332C4.672 5.165 6.656 3.58 9 3.58Z"
    />
  </svg>
);

const LoginModal = ({
  isLoginOpen,
  setIsLoginOpen,
  handleLogin,
  handleRegister,
  handleGoogleSignIn,
  handlePasswordReset,
  loginEmail,
  setLoginEmail,
  loginPassword,
  setLoginPassword,
  loginNombre,
  setLoginNombre,
  authMessage,
  setAuthMessage,
  isProcessing,
  isGoogleProcessing,
}) => {
  const [mode, setMode] = useState('login');
  const isBusy = isProcessing || isGoogleProcessing;

  if (!isLoginOpen) return null;

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setAuthMessage({ type: '', message: '' });
  };

  const handleSubmit = (event) => {
    if (mode === 'login') handleLogin(event);
    if (mode === 'register') handleRegister(event);
    if (mode === 'forgot') handlePasswordReset(event);
  };

  const titles = {
    login: 'Ingresar a PC ASSEMBLY',
    register: 'Crear Cuenta',
    forgot: 'Recuperar Contraseña',
  };

  return (
    <div className="modal-backdrop" onClick={() => !isBusy && setIsLoginOpen(false)}>
      <div className="login-modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="login-header">
          <h3>{titles[mode]}</h3>
          <button
            className="btn-close-modal"
            disabled={isBusy}
            onClick={() => setIsLoginOpen(false)}
            aria-label="Cerrar autenticación"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {mode !== 'forgot' && (
            <>
              <button
                type="button"
                className="btn-google-auth"
                onClick={handleGoogleSignIn}
                disabled={isBusy}
                aria-busy={isGoogleProcessing}
              >
                {isGoogleProcessing ? <span className="google-loading-spinner" /> : <GoogleIcon />}
                <span>{isGoogleProcessing ? 'Conectando con Google...' : 'Continuar con Google'}</span>
              </button>

              <div className="auth-divider" aria-hidden="true">
                <span>o usa tu correo</span>
              </div>
            </>
          )}

          {mode === 'register' && (
            <div className="form-group-modern">
              <label htmlFor="login-nombre-input">Nombre</label>
              <input
                id="login-nombre-input"
                type="text"
                placeholder="Tu nombre completo"
                required
                disabled={isBusy}
                value={loginNombre}
                onChange={(event) => setLoginNombre(event.target.value)}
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
              disabled={isBusy}
              value={loginEmail}
              onChange={(event) => setLoginEmail(event.target.value)}
            />
          </div>

          {mode !== 'forgot' && (
            <div className="form-group-modern">
              <label htmlFor="login-pwd-input">Contraseña</label>
              <input
                id="login-pwd-input"
                type="password"
                placeholder="Contraseña"
                required
                minLength={6}
                disabled={isBusy}
                value={loginPassword}
                onChange={(event) => setLoginPassword(event.target.value)}
              />
            </div>
          )}

          {authMessage.message && (
            <p className={`auth-message ${authMessage.type}`} role={authMessage.type === 'error' ? 'alert' : 'status'}>
              {authMessage.message}
            </p>
          )}

          {mode === 'login' && (
            <div className="login-options-row">
              <span>La sesión se mantiene de forma segura en este dispositivo.</span>
              <button
                type="button"
                className="btn-link-reset forgot-password"
                onClick={() => changeMode('forgot')}
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>
          )}

          <button type="submit" className="btn-login-submit" disabled={isBusy}>
            {mode === 'login' && <LogIn size={18} />}
            {mode === 'register' && <UserPlus size={18} />}
            {mode === 'forgot' && <Mail size={18} />}
            {isProcessing && 'Procesando...'}
            {!isProcessing && mode === 'login' && 'Entrar a mi Cuenta'}
            {!isProcessing && mode === 'register' && 'Crear mi Cuenta'}
            {!isProcessing && mode === 'forgot' && 'Enviar enlace de recuperación'}
          </button>
        </form>

        <div className="login-footer">
          {mode === 'login' && (
            <p>
              ¿No tienes una cuenta?{' '}
              <button className="btn-link-accent" onClick={() => changeMode('register')}>
                Regístrate Ahora
              </button>
            </p>
          )}
          {mode === 'register' && (
            <p>
              ¿Ya tienes cuenta?{' '}
              <button className="btn-link-accent" onClick={() => changeMode('login')}>
                Inicia Sesión
              </button>
            </p>
          )}
          {mode === 'forgot' && (
            <p>
              <button className="btn-link-accent" onClick={() => changeMode('login')}>
                Volver al inicio de sesión
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginModal;

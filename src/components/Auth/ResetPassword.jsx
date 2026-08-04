import { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { supabase } from '../../services/supabaseClient';
import './ResetPassword.css';

const ResetPassword = ({ onComplete }) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ type: '', message: '' });

    if (password !== confirmPassword) {
      setStatus({ type: 'error', message: 'Las contraseñas no coinciden.' });
      return;
    }

    setIsProcessing(true);
    const { error } = await supabase.auth.updateUser({ password });
    setIsProcessing(false);

    if (error) {
      setStatus({ type: 'error', message: error.message });
      return;
    }

    setStatus({ type: 'success', message: 'Contraseña actualizada correctamente.' });
    setPassword('');
    setConfirmPassword('');
  };

  return (
    <section className="reset-password-section section-padding-large">
      <div className="reset-password-card">
        <KeyRound size={36} className="text-accent" />
        <h2>Crear nueva contraseña</h2>
        <p>Ingresa una contraseña nueva para tu cuenta de PC ASSEMBLY.</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group-modern">
            <label htmlFor="new-password">Nueva contraseña</label>
            <input
              id="new-password"
              type="password"
              minLength={6}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          <div className="form-group-modern">
            <label htmlFor="confirm-password">Confirmar contraseña</label>
            <input
              id="confirm-password"
              type="password"
              minLength={6}
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </div>

          {status.message && (
            <p className={`form-message ${status.type}`}>{status.message}</p>
          )}

          <button type="submit" className="btn-login-submit" disabled={isProcessing}>
            {isProcessing ? 'Actualizando...' : 'Actualizar contraseña'}
          </button>
        </form>

        {status.type === 'success' && (
          <button type="button" className="btn-link-accent" onClick={onComplete}>
            Volver al inicio
          </button>
        )}
      </div>
    </section>
  );
};

export default ResetPassword;

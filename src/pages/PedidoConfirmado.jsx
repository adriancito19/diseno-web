import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';

const PedidoConfirmado = ({ setCart }) => {
  const [searchParams] = useSearchParams();
  const [limpiado, setLimpiado] = useState(false);
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (!limpiado) {
      setCart([]);
      setLimpiado(true);
    }
  }, [limpiado, setCart]);

  return (
    <div style={{ maxWidth: '480px', margin: '80px auto', textAlign: 'center', padding: '0 20px' }}>
      <h1>¡Pago confirmado!</h1>
      <p>Tu pedido fue procesado correctamente. Te enviaremos los detalles a tu correo.</p>
      {sessionId && (
        <p style={{ fontSize: '0.85rem', color: '#888' }}>
          Referencia: {sessionId.slice(0, 20)}...
        </p>
      )}
      <Link to="/catalogo">Volver al catálogo</Link>
    </div>
  );
};

export default PedidoConfirmado;
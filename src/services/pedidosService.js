import { supabase } from './supabaseClient';

const buildRpcItems = (cart) => cart.map((item) => {
  const quantity = Math.max(1, Number.parseInt(item.quantity, 10) || 1);

  if (item.isCustom) {
    return {
      config_pc: item.configPc,
      cantidad: quantity,
      precio_unitario: Number(item.price),
    };
  }

  return {
    id_producto: Number(item.id),
    cantidad: quantity,
  };
});

export const crearPedido = async (cart) => {
  if (!Array.isArray(cart) || cart.length === 0) {
    return { error: new Error('El carrito está vacío.') };
  }

  const items = buildRpcItems(cart);
  const { data, error } = await supabase.rpc('crear_pedido', {
    p_items: items,
    p_idempotency_key: crypto.randomUUID(),
  });

  if (error) return { error };

  // crear_pedido devuelve una tabla, así que Supabase lo entrega como un array
  const pedido = Array.isArray(data) ? data[0] : data;

  return { data: pedido, error: null };
};

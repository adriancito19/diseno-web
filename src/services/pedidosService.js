import { supabase } from './supabaseClient';

export const crearPedido = async (userId, cart, total) => {
  // 1. Crear el pedido
  const { data: pedido, error: pedidoError } = await supabase
    .from('pedidos')
    .insert({ id_usuario: userId, total, estado_pedido: 'pendiente' })
    .select()
    .single();

  if (pedidoError) {
    return { error: pedidoError };
  }

  // 2. Crear los items del pedido (solo productos del catálogo,
  // los custom del PC Builder no tienen id_producto real todavía)
  const itemsCatalogo = cart.filter(item => !item.isCustom);

  if (itemsCatalogo.length > 0) {
    const itemsToInsert = itemsCatalogo.map(item => ({
      id_pedido: pedido.id_pedido,
      id_producto: item.id,
      cantidad: item.quantity,
      precio_unitario: item.price,
    }));

    const { error: itemsError } = await supabase
      .from('pedidos_items')
      .insert(itemsToInsert);

    if (itemsError) {
      return { error: itemsError };
    }
  }

  return { data: pedido };
};
import { supabase } from './supabaseClient';

export const getProductos = async () => {
  const { data, error } = await supabase
    .from('productos')
    .select('*, categorias(slug)')
    .order('id_producto', { ascending: true });

  if (error) {
    console.error('Error cargando productos:', error);
    return [];
  }

  return data.map((row) => ({
    id: row.id_producto,
    name: row.nombre,
    category: row.categorias?.slug ?? 'otros',
    description: row.descripcion,
    price: Number(row.precio),
    stock: row.stock,
    specs: row.specs ?? [],
    tags: row.tags ?? [],
    image: row.imagen_url,
  }));
};
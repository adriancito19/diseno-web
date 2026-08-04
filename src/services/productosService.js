import { supabase } from './supabaseClient';

export const getProductos = async () => {
  const { data, error } = await supabase
    .from('productos')
    .select('*, categorias(slug)')
    .order('id_producto', { ascending: true });

  if (error) {
    console.error('Error cargando productos:', error);
    throw new Error(error.message || 'No se pudo cargar el catálogo.');
  }

  return (data ?? []).map((row) => ({
    id: row.id_producto,
    name: row.nombre ?? 'Producto sin nombre',
    category: row.categorias?.slug ?? 'otros',
    description: row.descripcion ?? '',
    price: Number(row.precio),
    stock: Number(row.stock ?? 0),
    specs: Array.isArray(row.specs) ? row.specs : [],
    tags: Array.isArray(row.tags) ? row.tags : [],
    image: row.imagen_url ?? '',
  }));
};

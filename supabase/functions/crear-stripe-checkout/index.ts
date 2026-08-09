import { createClient } from 'jsr:@supabase/supabase-js@2';
import Stripe from 'npm:stripe@17';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, {
  apiVersion: '2024-06-20',
  httpClient: Stripe.createFetchHttpClient(),
});

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: { user } } = await createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader ?? '' } } },
    ).auth.getUser();

    if (!user) {
      return new Response(JSON.stringify({ error: 'No autenticado' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { id_pedido } = await req.json();
    if (!id_pedido) {
      return new Response(JSON.stringify({ error: 'id_pedido es requerido' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: pedido, error: pedidoError } = await supabaseAdmin
      .from('pedidos')
      .select(`
        id_pedido, estado_pago, id_usuario,
        pedidos_items(cantidad, precio_unitario, config_pc, productos(nombre))
      `)
      .eq('id_pedido', id_pedido)
      .single();

    if (pedidoError || !pedido) {
      return new Response(JSON.stringify({ error: 'Pedido no encontrado' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (pedido.id_usuario !== user.id) {
      return new Response(JSON.stringify({ error: 'No autorizado' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (pedido.estado_pago !== 'pendiente') {
      return new Response(JSON.stringify({ error: 'Este pedido ya fue procesado' }), {
        status: 409,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const line_items = pedido.pedidos_items.map((item) => ({
      price_data: {
        currency: 'usd',
        product_data: {
          name: item.productos?.nombre ?? 'Nova Gaming PC Personalizada',
        },
        unit_amount: Math.round(item.precio_unitario * 100),
      },
      quantity: item.cantidad,
    }));

    const origin = req.headers.get('origin') ?? Deno.env.get('SITE_URL');

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items,
      success_url: `${origin}/pedido-confirmado?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/pedido-cancelado?id_pedido=${id_pedido}`,
      metadata: { id_pedido: String(id_pedido) },
    });

    await supabaseAdmin
      .from('pedidos')
      .update({ stripe_session_id: session.id })
      .eq('id_pedido', id_pedido);

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
import { createClient } from 'jsr:@supabase/supabase-js@2';
import Stripe from 'npm:stripe@17';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, {
  apiVersion: '2024-06-20',
  httpClient: Stripe.createFetchHttpClient(),
});

const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')!;

Deno.serve(async (req) => {
  const signature = req.headers.get('stripe-signature');
  const body = await req.text();

  let event;
  try {
    event = await stripe.webhooks.constructEventAsync(body, signature!, webhookSecret);
  } catch (err) {
    return new Response(`Webhook error: ${err.message}`, { status: 400 });
  }

  const supabaseAdmin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object;
      await supabaseAdmin
        .from('pedidos')
        .update({
          estado_pago: 'pagado',
          estado_pedido: 'procesando',
          stripe_payment_intent_id: session.payment_intent,
        })
        .eq('stripe_session_id', session.id);
      break;
    }

    case 'checkout.session.expired': {
      const session = event.data.object;
      const idPedido = session.metadata?.id_pedido;
      if (idPedido) {
        await supabaseAdmin.rpc('liberar_stock_pedido', { p_id_pedido: Number(idPedido) });
      }
      break;
    }
  }

  return new Response(JSON.stringify({ received: true }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
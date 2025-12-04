import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const webhookPayload = await req.json();
    
    await supabase.from('payment_webhooks').insert({
      payment_ref: webhookPayload.payment_ref || webhookPayload.paymentRef,
      event_type: webhookPayload.status || webhookPayload.event_type || 'unknown',
      payload: webhookPayload,
      processed: false,
    });

    const paymentRef = webhookPayload.payment_ref || webhookPayload.paymentRef;
    const status = webhookPayload.status;

    if (!paymentRef) {
      console.error('No payment reference in webhook:', webhookPayload);
      return new Response(
        JSON.stringify({ error: 'Invalid webhook payload' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .select('*')
      .eq('payment_ref', paymentRef)
      .single();

    if (paymentError || !payment) {
      console.error('Payment not found:', paymentRef);
      return new Response(
        JSON.stringify({ error: 'Payment not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let paymentStatus = 'pending';
    let subscriptionStatus = 'pending';

    if (status === 'completed' || status === 'success' || status === 'paid') {
      paymentStatus = 'completed';
      subscriptionStatus = 'active';
      
      await supabase
        .from('payments')
        .update({
          status: paymentStatus,
          payment_method: webhookPayload.payment_method || webhookPayload.paymentMethod,
          paid_at: new Date().toISOString(),
          metadata: {
            ...payment.metadata,
            webhook_data: webhookPayload,
          },
        })
        .eq('id', payment.id);

      if (payment.subscription_id) {
        const now = new Date();
        const billingCycle = payment.metadata?.billing_cycle || 'monthly';
        const expiresAt = new Date(now);
        
        if (billingCycle === 'yearly') {
          expiresAt.setFullYear(expiresAt.getFullYear() + 1);
        } else {
          expiresAt.setMonth(expiresAt.getMonth() + 1);
        }

        await supabase
          .from('user_subscriptions')
          .update({
            status: subscriptionStatus,
            started_at: now.toISOString(),
            expires_at: expiresAt.toISOString(),
            updated_at: now.toISOString(),
          })
          .eq('id', payment.subscription_id);
      }
    } else if (status === 'failed' || status === 'cancelled' || status === 'expired') {
      paymentStatus = 'failed';
      subscriptionStatus = 'cancelled';

      await supabase
        .from('payments')
        .update({
          status: paymentStatus,
          metadata: {
            ...payment.metadata,
            webhook_data: webhookPayload,
          },
        })
        .eq('id', payment.id);

      if (payment.subscription_id) {
        await supabase
          .from('user_subscriptions')
          .update({
            status: subscriptionStatus,
            updated_at: new Date().toISOString(),
          })
          .eq('id', payment.subscription_id);
      }
    }

    await supabase
      .from('payment_webhooks')
      .update({ processed: true })
      .eq('payment_ref', paymentRef)
      .eq('processed', false);

    return new Response(
      JSON.stringify({ success: true, message: 'Webhook processed successfully' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in konnect-webhook:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
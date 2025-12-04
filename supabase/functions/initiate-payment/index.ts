import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface PaymentRequest {
  planId: string;
  billingCycle: 'monthly' | 'yearly';
  userEmail?: string;
  userPhone?: string;
}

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
    const konnectApiKey = Deno.env.get('KONNECT_API_KEY');
    const konnectWalletId = Deno.env.get('KONNECT_WALLET_ID');
    const konnectApiUrl = Deno.env.get('KONNECT_API_URL') || 'https://api.sandbox.konnect.network';

    if (!konnectApiKey || !konnectWalletId) {
      return new Response(
        JSON.stringify({ 
          error: 'Konnect payment gateway not configured. Please add KONNECT_API_KEY and KONNECT_WALLET_ID to environment variables.' 
        }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    const authHeader = req.headers.get('Authorization')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { planId, billingCycle, userEmail, userPhone }: PaymentRequest = await req.json();

    const { data: plan, error: planError } = await supabase
      .from('subscription_plans')
      .select('*')
      .eq('id', planId)
      .single();

    if (planError || !plan) {
      return new Response(
        JSON.stringify({ error: 'Invalid subscription plan' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const amount = billingCycle === 'yearly' ? plan.price_yearly : plan.price_monthly;

    if (amount === 0) {
      return new Response(
        JSON.stringify({ error: 'Free plan does not require payment' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const orderId = `ORDER-${Date.now()}-${user.id.substring(0, 8)}`;
    const webhookUrl = `${supabaseUrl}/functions/v1/konnect-webhook`;

    const { data: subscription, error: subError } = await supabase
      .from('user_subscriptions')
      .insert({
        user_id: user.id,
        plan_id: planId,
        billing_cycle: billingCycle,
        status: 'pending',
      })
      .select()
      .single();

    if (subError) {
      return new Response(
        JSON.stringify({ error: 'Failed to create subscription' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const konnectPayload = {
      receiverWalletId: konnectWalletId,
      amount: amount,
      token: 'TND',
      acceptedPaymentMethods: ['wallet', 'bank_card', 'e-DINAR'],
      lifespan: 60,
      checkoutForm: false,
      addPaymentFeesToAmount: true,
      orderId: orderId,
      webhook: webhookUrl,
      email: userEmail || user.email,
      phoneNumber: userPhone || '',
      description: `${plan.name} Plan - ${billingCycle === 'yearly' ? 'Yearly' : 'Monthly'} Subscription`,
      theme: 'dark',
    };

    // Construct the full URL, removing trailing slashes and handling /api/v2
    const cleanUrl = konnectApiUrl.replace(/\/+$/, ''); // Remove trailing slashes
    const baseUrl = cleanUrl.endsWith('/api/v2') ? cleanUrl : `${cleanUrl}/api/v2`;

    console.log('Konnect API URL:', `${baseUrl}/payments/init-payment`);
    console.log('API Key length:', konnectApiKey?.length);
    console.log('API Key first 10 chars:', konnectApiKey?.substring(0, 10) + '...');
    console.log('API Key has whitespace:', konnectApiKey !== konnectApiKey?.trim());
    console.log('Wallet ID:', konnectWalletId);
    console.log('Request payload:', JSON.stringify(konnectPayload, null, 2));

    // Clean the API key of any whitespace
    const cleanApiKey = konnectApiKey?.trim();

    const headers = {
      'Content-Type': 'application/json',
      'x-api-key': cleanApiKey,
    };
    console.log('Request headers keys:', Object.keys(headers));

    const konnectResponse = await fetch(`${baseUrl}/payments/init-payment`, {
      method: 'POST',
      headers,
      body: JSON.stringify(konnectPayload),
    });

    if (!konnectResponse.ok) {
      const errorText = await konnectResponse.text();
      console.error('Konnect API error:', errorText);
      console.error('Konnect API status:', konnectResponse.status);

      await supabase
        .from('user_subscriptions')
        .update({ status: 'cancelled' })
        .eq('id', subscription.id);

      let errorDetails = errorText;
      try {
        const parsedError = JSON.parse(errorText);
        errorDetails = parsedError.message || parsedError.error || errorText;
      } catch (e) {
        errorDetails = errorText;
      }

      return new Response(
        JSON.stringify({
          error: 'Failed to initialize payment with Konnect',
          details: errorDetails,
          status: konnectResponse.status
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const konnectData = await konnectResponse.json();

    const { error: paymentError } = await supabase
      .from('payments')
      .insert({
        user_id: user.id,
        subscription_id: subscription.id,
        plan_id: planId,
        payment_ref: konnectData.paymentRef,
        amount: amount,
        currency: 'TND',
        status: 'pending',
        konnect_payment_url: konnectData.payUrl,
        order_id: orderId,
        metadata: {
          billing_cycle: billingCycle,
          plan_name: plan.name,
        },
      });

    if (paymentError) {
      console.error('Failed to save payment record:', paymentError);
    }

    return new Response(
      JSON.stringify({
        paymentUrl: konnectData.payUrl,
        paymentRef: konnectData.paymentRef,
        orderId: orderId,
        subscriptionId: subscription.id,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in initiate-payment:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
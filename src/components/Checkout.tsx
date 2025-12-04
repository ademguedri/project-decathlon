import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { SubscriptionPlan } from '../types';
import { CreditCard, Shield, ArrowLeft, Loader2, ExternalLink } from 'lucide-react';

interface CheckoutProps {
  plan: SubscriptionPlan;
  billingCycle: 'monthly' | 'yearly';
  onBack: () => void;
  onSuccess?: () => void;
}

export function Checkout({ plan, billingCycle, onBack }: CheckoutProps) {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [paymentUrl, setPaymentUrl] = useState('');

  const price = billingCycle === 'yearly' ? plan.price_yearly : plan.price_monthly;
  const monthlyPrice = billingCycle === 'yearly' ? plan.price_yearly / 12 : price;

  const formatPrice = (millimes: number) => {
    return (millimes / 1000).toFixed(3);
  };

  const handleCheckout = async () => {
    setError('');
    setLoading(true);

    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();

      if (sessionError || !session) {
        setError('Please sign in to continue with payment');
        setLoading(false);
        return;
      }

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/initiate-payment`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          planId: plan.id,
          billingCycle,
          userEmail: email,
          userPhone: phone,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMsg = data.details
          ? `${data.error}: ${data.details}`
          : (data.error || 'Failed to initialize payment');
        throw new Error(errorMsg);
      }

      if (data.paymentUrl) {
        setPaymentUrl(data.paymentUrl);
        window.open(data.paymentUrl, '_blank');
      }
    } catch (err) {
      console.error('Checkout error:', err);
      setError(err instanceof Error ? err.message : 'Failed to process payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={onBack}
          className="mb-8 flex items-center gap-2 text-[#55A0C2] hover:text-blue-200 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Plans
        </button>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-[#0082C3]/20">
            <h2 className="text-2xl font-bold mb-6">Order Summary</h2>

            <div className="bg-slate-700/30 rounded-xl p-6 mb-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold">{plan.name} Plan</h3>
                  <p className="text-blue-200 text-sm mt-1">{plan.description}</p>
                </div>
              </div>

              <div className="border-t border-slate-600 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-blue-200">Billing Cycle</span>
                  <span className="font-semibold capitalize">{billingCycle}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-blue-200">Price per month</span>
                  <span className="font-semibold">{formatPrice(monthlyPrice)} TND</span>
                </div>
                {billingCycle === 'yearly' && (
                  <div className="flex justify-between text-sm text-green-400">
                    <span>Yearly discount</span>
                    <span>17% OFF</span>
                  </div>
                )}
              </div>

              <div className="border-t border-slate-600 pt-4 mt-4">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">Total</span>
                  <div className="text-right">
                    <div className="text-2xl font-bold">{formatPrice(price)} TND</div>
                    {billingCycle === 'yearly' && (
                      <div className="text-xs text-[#55A0C2]">billed annually</div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-3 text-sm text-blue-200">
                <Shield className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <span>Secure payment powered by Konnect Network</span>
              </div>
              <div className="flex items-start gap-3 text-sm text-blue-200">
                <CreditCard className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <span>Multiple payment methods: Cards, Mobile Wallet, e-DINAR</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-[#0082C3]/20">
            <h2 className="text-2xl font-bold mb-6">Contact Information</h2>

            {error && (
              <div className="mb-6 p-4 bg-red-900/20 border border-red-500/30 rounded-lg text-red-200">
                {error}
              </div>
            )}

            {paymentUrl && (
              <div className="mb-6 p-4 bg-green-900/20 border border-green-500/30 rounded-lg">
                <p className="text-green-200 mb-3">Payment window opened in a new tab!</p>
                <a
                  href={paymentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-green-300 hover:text-green-200"
                >
                  Click here if it didn't open automatically
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            )}

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium mb-2 text-blue-200">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg focus:outline-none focus:border-[#0082C3] transition-colors"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-blue-200">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+216 XX XXX XXX"
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg focus:outline-none focus:border-[#0082C3] transition-colors"
                  required
                />
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={loading || !email || !phone}
              className={`w-full py-4 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
                loading || !email || !phone
                  ? 'bg-slate-700 cursor-not-allowed opacity-50'
                  : 'bg-gradient-to-r from-[#0082C3] to-[#006BA6] hover:from-[#55A0C2] hover:to-[#0082C3] shadow-lg shadow-[#0082C3]/50'
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="w-5 h-5" />
                  Proceed to Payment
                </>
              )}
            </button>

            <p className="text-xs text-[#55A0C2] text-center mt-4">
              By proceeding, you agree to our terms of service and privacy policy
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

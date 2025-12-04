import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { SubscriptionPlan } from '../types';
import { Check, Crown, Sparkles, Zap, Moon, Star } from 'lucide-react';

interface PricingPageProps {
  onSelectPlan: (plan: SubscriptionPlan, billingCycle: 'monthly' | 'yearly') => void;
  onBack: () => void;
}

export function PricingPage({ onSelectPlan, onBack }: PricingPageProps) {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const { data, error } = await supabase
        .from('subscription_plans')
        .select('*')
        .eq('is_active', true)
        .order('price_monthly', { ascending: true });

      if (error) throw error;
      setPlans(data || []);
    } catch (error) {
      console.error('Error loading plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (millimes: number) => {
    return (millimes / 1000).toFixed(3);
  };

  const getPlanIcon = (planName: string) => {
    switch (planName.toLowerCase()) {
      case 'free':
        return <Moon className="w-12 h-12 text-purple-300" />;
      case 'basic':
        return <Star className="w-12 h-12 text-blue-400" />;
      case 'premium':
        return <Sparkles className="w-12 h-12 text-purple-400" />;
      case 'elite':
        return <Crown className="w-12 h-12 text-yellow-400" />;
      default:
        return <Zap className="w-12 h-12 text-purple-300" />;
    }
  };

  const getPlanGradient = (planName: string) => {
    switch (planName.toLowerCase()) {
      case 'free':
        return 'from-slate-700 to-slate-800';
      case 'basic':
        return 'from-blue-600 to-blue-700';
      case 'premium':
        return 'from-[#0082C3] to-[#006BA6]';
      case 'elite':
        return 'from-yellow-600 to-orange-600';
      default:
        return 'from-[#0082C3] to-[#006BA6]';
    }
  };

  const isPopular = (planName: string) => planName.toLowerCase() === 'premium';

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Moon className="w-16 h-16 text-[#55A0C2] animate-spin mx-auto mb-4" />
          <p className="text-blue-200 text-lg">Loading pricing plans...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <button
          onClick={onBack}
          className="mb-8 px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
        >
          Back
        </button>

        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-[#55A0C2] to-[#0082C3] bg-clip-text text-transparent">
            Choose Your Plan
          </h1>
          <p className="text-blue-200 text-xl mb-8">
            Unlock premium features and take your fitness to the next level
          </p>

          <div className="inline-flex items-center bg-slate-800/50 rounded-full p-1 border border-[#0082C3]/20">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-6 py-2 rounded-full transition-all ${
                billingCycle === 'monthly'
                  ? 'bg-[#0082C3] text-white'
                  : 'text-[#55A0C2] hover:text-white'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              className={`px-6 py-2 rounded-full transition-all ${
                billingCycle === 'yearly'
                  ? 'bg-[#0082C3] text-white'
                  : 'text-[#55A0C2] hover:text-white'
              }`}
            >
              Yearly
              <span className="ml-2 text-xs bg-green-500 text-white px-2 py-1 rounded-full">
                Save 17%
              </span>
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {plans.map((plan) => {
            const price = billingCycle === 'yearly' ? plan.price_yearly : plan.price_monthly;
            const monthlyPrice = billingCycle === 'yearly' ? plan.price_yearly / 12 : price;

            return (
              <div
                key={plan.id}
                className={`relative bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border-2 transition-all hover:scale-[1.02] ${
                  isPopular(plan.name)
                    ? 'border-[#55A0C2] shadow-xl shadow-[#0082C3]/50'
                    : 'border-[#0082C3]/20 hover:border-[#55A0C2]/50'
                }`}
              >
                {isPopular(plan.name) && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-[#0082C3] to-[#006BA6] text-white px-4 py-1 rounded-full text-sm font-semibold">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="text-center mb-6">
                  <div className="flex justify-center mb-4">
                    {getPlanIcon(plan.name)}
                  </div>
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <p className="text-blue-200 text-sm mb-4">{plan.description}</p>

                  {price > 0 ? (
                    <>
                      <div className="text-4xl font-bold mb-1">
                        {formatPrice(monthlyPrice)}
                        <span className="text-lg text-[#55A0C2]"> TND</span>
                      </div>
                      <div className="text-sm text-[#55A0C2]">
                        per month
                        {billingCycle === 'yearly' && ' (billed annually)'}
                      </div>
                    </>
                  ) : (
                    <div className="text-4xl font-bold mb-1 text-[#55A0C2]">Free</div>
                  )}
                </div>

                <div className="space-y-3 mb-6">
                  {plan.features.map((feature, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-blue-100">{feature}</span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => {
                    if (price === 0) {
                      alert('Free plan is already active!');
                    } else {
                      onSelectPlan(plan, billingCycle);
                    }
                  }}
                  className={`w-full py-3 rounded-lg font-semibold transition-all ${
                    price === 0
                      ? 'bg-slate-700 text-[#55A0C2] cursor-default'
                      : isPopular(plan.name)
                      ? 'bg-gradient-to-r from-[#0082C3] to-[#006BA6] hover:from-[#55A0C2] hover:to-[#0082C3] shadow-lg'
                      : `bg-gradient-to-r ${getPlanGradient(plan.name)} hover:opacity-90`
                  }`}
                >
                  {price === 0 ? 'Current Plan' : 'Get Started'}
                </button>
              </div>
            );
          })}
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-[#0082C3]/20">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold mb-2">Why Choose Night Fitness Premium?</h2>
            <p className="text-blue-200">Join thousands of users who transformed their training</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-3 bg-[#0082C3]/20 rounded-full flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-[#55A0C2]" />
              </div>
              <h3 className="font-semibold mb-2">Expert Guidance</h3>
              <p className="text-sm text-blue-200">
                Access professional coaching and personalized workout programs
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-3 bg-[#0082C3]/20 rounded-full flex items-center justify-center">
                <Zap className="w-8 h-8 text-[#55A0C2]" />
              </div>
              <h3 className="font-semibold mb-2">Advanced Features</h3>
              <p className="text-sm text-blue-200">
                AI-powered form analysis and comprehensive progress tracking
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-3 bg-[#0082C3]/20 rounded-full flex items-center justify-center">
                <Crown className="w-8 h-8 text-[#55A0C2]" />
              </div>
              <h3 className="font-semibold mb-2">Premium Support</h3>
              <p className="text-sm text-blue-200">
                Priority customer service and exclusive Decathlon discounts
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

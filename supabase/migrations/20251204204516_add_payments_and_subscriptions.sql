/*
  # Payments and Subscriptions Schema

  ## Overview
  Adds payment processing and subscription management using Konnect Network payment gateway.

  ## New Tables

  ### 1. `subscription_plans`
  Available subscription tiers
  - `id` (uuid, primary key)
  - `name` (text) - plan name (Free, Basic, Premium, Elite)
  - `description` (text) - plan description
  - `price_monthly` (integer) - price in millimes (TND)
  - `price_yearly` (integer) - yearly price in millimes
  - `features` (jsonb) - array of features
  - `max_exercises` (integer) - exercise limit
  - `has_video_content` (boolean) - video access
  - `has_ai_analysis` (boolean) - AI form analysis
  - `has_coaching` (boolean) - personal coaching
  - `is_active` (boolean) - whether plan is available
  - `created_at` (timestamptz)

  ### 2. `user_subscriptions`
  User subscription records
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key to auth.users)
  - `plan_id` (uuid, foreign key to subscription_plans)
  - `status` (text) - active, expired, cancelled, pending
  - `billing_cycle` (text) - monthly, yearly
  - `started_at` (timestamptz) - subscription start date
  - `expires_at` (timestamptz) - expiration date
  - `auto_renew` (boolean) - auto-renewal status
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 3. `payments`
  Payment transaction records
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key to auth.users)
  - `subscription_id` (uuid, foreign key to user_subscriptions)
  - `plan_id` (uuid, foreign key to subscription_plans)
  - `payment_ref` (text) - Konnect payment reference
  - `amount` (integer) - amount in millimes
  - `currency` (text) - TND, EUR, USD
  - `status` (text) - pending, completed, failed, refunded
  - `payment_method` (text) - wallet, bank_card, e-DINAR
  - `konnect_payment_url` (text) - payment URL
  - `order_id` (text) - internal order reference
  - `metadata` (jsonb) - additional payment data
  - `paid_at` (timestamptz) - payment completion time
  - `created_at` (timestamptz)

  ### 4. `payment_webhooks`
  Webhook event log for debugging
  - `id` (uuid, primary key)
  - `payment_ref` (text) - Konnect payment reference
  - `event_type` (text) - webhook event type
  - `payload` (jsonb) - full webhook payload
  - `processed` (boolean) - processing status
  - `created_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Users can view their own subscriptions and payments
  - Only authenticated users can access payment data
  - Webhook table accessible only via service role
*/

-- Create subscription_plans table
CREATE TABLE IF NOT EXISTS subscription_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  price_monthly integer NOT NULL DEFAULT 0,
  price_yearly integer NOT NULL DEFAULT 0,
  features jsonb DEFAULT '[]'::jsonb,
  max_exercises integer DEFAULT 10,
  has_video_content boolean DEFAULT false,
  has_ai_analysis boolean DEFAULT false,
  has_coaching boolean DEFAULT false,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create user_subscriptions table
CREATE TABLE IF NOT EXISTS user_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  plan_id uuid REFERENCES subscription_plans(id),
  status text NOT NULL DEFAULT 'pending',
  billing_cycle text NOT NULL DEFAULT 'monthly',
  started_at timestamptz,
  expires_at timestamptz,
  auto_renew boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create payments table
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  subscription_id uuid REFERENCES user_subscriptions(id),
  plan_id uuid REFERENCES subscription_plans(id),
  payment_ref text UNIQUE,
  amount integer NOT NULL,
  currency text DEFAULT 'TND',
  status text DEFAULT 'pending',
  payment_method text,
  konnect_payment_url text,
  order_id text,
  metadata jsonb DEFAULT '{}'::jsonb,
  paid_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create payment_webhooks table
CREATE TABLE IF NOT EXISTS payment_webhooks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_ref text,
  event_type text,
  payload jsonb,
  processed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_webhooks ENABLE ROW LEVEL SECURITY;

-- RLS Policies for subscription_plans (public read)
CREATE POLICY "Anyone can view active subscription plans"
  ON subscription_plans FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- RLS Policies for user_subscriptions
CREATE POLICY "Users can view own subscriptions"
  ON user_subscriptions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own subscriptions"
  ON user_subscriptions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own subscriptions"
  ON user_subscriptions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for payments
CREATE POLICY "Users can view own payments"
  ON payments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own payments"
  ON payments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for payment_webhooks (service role only, no user access)
CREATE POLICY "Service role can manage webhooks"
  ON payment_webhooks FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Insert subscription plans
INSERT INTO subscription_plans (name, description, price_monthly, price_yearly, features, max_exercises, has_video_content, has_ai_analysis, has_coaching) VALUES
('Free', 'Perfect for getting started with basic exercises', 0, 0, 
  '["Access to 8 basic exercises", "Step-by-step text instructions", "Common mistakes warnings", "Safety tips", "Product recommendations"]'::jsonb, 
  8, false, false, false),

('Basic', 'Great for regular fitness enthusiasts', 15000, 150000,
  '["Access to 50+ exercises", "All Free features", "Video demonstrations", "Progress tracking", "Custom workout plans", "Priority support"]'::jsonb,
  50, true, false, false),

('Premium', 'For serious athletes and fitness professionals', 35000, 350000,
  '["Access to 200+ exercises", "All Basic features", "AI-powered form analysis", "Personalized workout programs", "Advanced analytics", "Monthly coaching session", "Exclusive content"]'::jsonb,
  200, true, true, false),

('Elite', 'Ultimate training experience with personal coaching', 75000, 750000,
  '["Unlimited exercises", "All Premium features", "Weekly 1-on-1 coaching", "Custom meal plans", "24/7 priority support", "Exclusive Decathlon discounts", "Competition preparation"]'::jsonb,
  999999, true, true, true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user_id ON user_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_status ON user_subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_payment_ref ON payments(payment_ref);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payment_webhooks_payment_ref ON payment_webhooks(payment_ref);
CREATE INDEX IF NOT EXISTS idx_payment_webhooks_processed ON payment_webhooks(processed);
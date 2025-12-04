/*
  # Fix Security and Performance Issues

  ## Overview
  Addresses database security and performance issues identified in security audit.

  ## Changes

  ### 1. Add Missing Foreign Key Indexes
  Foreign keys without indexes can lead to poor query performance.
  - `exercise_instructions.exercise_id`
  - `payments.plan_id`
  - `payments.subscription_id`
  - `product_recommendations.exercise_id`
  - `user_subscriptions.plan_id`

  ### 2. Optimize RLS Policies
  Wrap `auth.uid()` calls in SELECT to prevent re-evaluation on every row.
  - Updated policies on `user_profiles`, `user_subscriptions`, `payments`, and `profiles` tables

  ### 3. Remove Duplicate RLS Policies
  The `user_profiles` table has duplicate policies from previous migrations.
  - Removed old policies that check `auth.uid() = id` (incorrect)
  - Kept policies that check `user_id = auth.uid()` (correct)

  ### 4. Fix Function Security
  Set immutable search_path on `handle_new_user` function to prevent security issues.

  ## Security Impact
  - Improved query performance with proper indexing
  - Optimized RLS policy evaluation
  - Removed conflicting duplicate policies
  - Fixed function security vulnerability
*/

-- ==========================================
-- 1. ADD MISSING FOREIGN KEY INDEXES
-- ==========================================

CREATE INDEX IF NOT EXISTS idx_exercise_instructions_exercise_id 
  ON exercise_instructions(exercise_id);

CREATE INDEX IF NOT EXISTS idx_payments_plan_id 
  ON payments(plan_id);

CREATE INDEX IF NOT EXISTS idx_payments_subscription_id 
  ON payments(subscription_id);

CREATE INDEX IF NOT EXISTS idx_product_recommendations_exercise_id 
  ON product_recommendations(exercise_id);

CREATE INDEX IF NOT EXISTS idx_user_subscriptions_plan_id 
  ON user_subscriptions(plan_id);

-- ==========================================
-- 2. REMOVE DUPLICATE POLICIES ON user_profiles
-- ==========================================

-- Remove the old incorrect policies from first migration
DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;

-- ==========================================
-- 3. OPTIMIZE RLS POLICIES
-- ==========================================

-- Optimize user_profiles policies
DROP POLICY IF EXISTS "Users can view own user_profiles" ON user_profiles;
CREATE POLICY "Users can view own user_profiles"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can insert own user_profiles" ON user_profiles;
CREATE POLICY "Users can insert own user_profiles"
  ON user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can update own user_profiles" ON user_profiles;
CREATE POLICY "Users can update own user_profiles"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

-- Optimize user_subscriptions policies
DROP POLICY IF EXISTS "Users can view own subscriptions" ON user_subscriptions;
CREATE POLICY "Users can view own subscriptions"
  ON user_subscriptions FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can insert own subscriptions" ON user_subscriptions;
CREATE POLICY "Users can insert own subscriptions"
  ON user_subscriptions FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can update own subscriptions" ON user_subscriptions;
CREATE POLICY "Users can update own subscriptions"
  ON user_subscriptions FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

-- Optimize payments policies
DROP POLICY IF EXISTS "Users can view own payments" ON payments;
CREATE POLICY "Users can view own payments"
  ON payments FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can insert own payments" ON payments;
CREATE POLICY "Users can insert own payments"
  ON payments FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

-- Optimize profiles policies
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
CREATE POLICY "Users can insert own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (id = (select auth.uid()))
  WITH CHECK (id = (select auth.uid()));

-- ==========================================
-- 4. FIX FUNCTION SECURITY
-- ==========================================

-- Recreate handle_new_user function with proper security settings
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', '')
  );
  RETURN new;
END;
$$;
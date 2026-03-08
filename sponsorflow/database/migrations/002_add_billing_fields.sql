-- Add billing and subscription fields to profiles table
-- Run this migration in your Supabase SQL editor

-- Add Stripe customer and subscription fields
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS stripe_subscription_id TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS subscription_status TEXT DEFAULT 'trialing',
ADD COLUMN IF NOT EXISTS subscription_plan TEXT DEFAULT 'trial',
ADD COLUMN IF NOT EXISTS subscription_period_end TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS trial_ends_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '14 days'),
ADD COLUMN IF NOT EXISTS cancel_at_period_end BOOLEAN DEFAULT false;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_stripe_customer_id ON profiles(stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_profiles_subscription_status ON profiles(subscription_status);

-- Create payment_logs table for tracking payment events
CREATE TABLE IF NOT EXISTS payment_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  invoice_id TEXT NOT NULL,
  amount INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'eur',
  status TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT payment_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Create index for payment logs
CREATE INDEX IF NOT EXISTS idx_payment_logs_user_id ON payment_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_payment_logs_invoice_id ON payment_logs(invoice_id);
CREATE INDEX IF NOT EXISTS idx_payment_logs_created_at ON payment_logs(created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE payment_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for payment_logs
CREATE POLICY "Users can view own payment logs"
  ON payment_logs
  FOR SELECT
  USING (auth.uid() = user_id);

-- Function to check if user has active subscription
CREATE OR REPLACE FUNCTION has_active_subscription(user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  profile_record RECORD;
  is_active BOOLEAN;
BEGIN
  SELECT
    subscription_status,
    trial_ends_at,
    subscription_period_end
  INTO profile_record
  FROM profiles
  WHERE id = user_id;

  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;

  -- Check if subscription is active or in trial
  IF profile_record.subscription_status IN ('active', 'trialing') THEN
    RETURN TRUE;
  END IF;

  -- Check if trial is still valid
  IF profile_record.trial_ends_at IS NOT NULL AND profile_record.trial_ends_at > NOW() THEN
    RETURN TRUE;
  END IF;

  -- Check if in grace period (7 days after subscription end)
  IF profile_record.subscription_status = 'past_due' AND
     profile_record.subscription_period_end IS NOT NULL AND
     profile_record.subscription_period_end + INTERVAL '7 days' > NOW() THEN
    RETURN TRUE;
  END IF;

  RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to automatically set trial end date for new users
CREATE OR REPLACE FUNCTION set_trial_end_date()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.trial_ends_at IS NULL THEN
    NEW.trial_ends_at := NOW() + INTERVAL '14 days';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to set trial end date on profile creation
DROP TRIGGER IF EXISTS set_trial_end_date_trigger ON profiles;
CREATE TRIGGER set_trial_end_date_trigger
  BEFORE INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION set_trial_end_date();

-- Update existing profiles to have trial end date if not set
UPDATE profiles
SET trial_ends_at = created_at + INTERVAL '14 days'
WHERE trial_ends_at IS NULL AND created_at IS NOT NULL;

-- Add comments for documentation
COMMENT ON COLUMN profiles.stripe_customer_id IS 'Stripe customer ID for billing';
COMMENT ON COLUMN profiles.stripe_subscription_id IS 'Active Stripe subscription ID';
COMMENT ON COLUMN profiles.subscription_status IS 'Current subscription status (trialing, active, past_due, canceled, etc.)';
COMMENT ON COLUMN profiles.subscription_plan IS 'Subscription plan type (trial, monthly, annual)';
COMMENT ON COLUMN profiles.subscription_period_end IS 'When the current billing period ends';
COMMENT ON COLUMN profiles.trial_ends_at IS '14-day free trial expiration date';
COMMENT ON COLUMN profiles.cancel_at_period_end IS 'Whether subscription will cancel at period end';

COMMENT ON TABLE payment_logs IS 'Audit log of all payment events from Stripe webhooks';
COMMENT ON FUNCTION has_active_subscription(UUID) IS 'Check if user has active access (subscription or trial)';

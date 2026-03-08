import { stripe } from './stripe';
import { createClient } from '@/lib/supabase/server';
import type { SubscriptionStatus, SubscriptionData } from './types';

export type { SubscriptionStatus, SubscriptionData, PlanType } from './types';

/**
 * Get subscription details for a user
 * Checks both Stripe and local database for subscription status
 */
export async function getUserSubscription(userId: string): Promise<SubscriptionData | null> {
  const supabase = await createClient();

  // Get user's subscription data from database
  const { data: profile } = await supabase
    .from('profiles')
    .select('stripe_customer_id, stripe_subscription_id, subscription_status, trial_ends_at')
    .eq('id', userId)
    .single();

  if (!profile) {
    return null;
  }

  // If user has a Stripe subscription, fetch latest data
  if (profile.stripe_subscription_id) {
    try {
      const subscription = await stripe.subscriptions.retrieve(
        profile.stripe_subscription_id
      );

      return {
        status: subscription.status as SubscriptionStatus,
        planType: subscription.items.data[0]?.price.id === process.env.STRIPE_PRICE_ID_ANNUAL
          ? 'annual'
          : 'monthly',
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        trialEnd: subscription.trial_end
          ? new Date(subscription.trial_end * 1000)
          : undefined,
        customerId: profile.stripe_customer_id || undefined,
        subscriptionId: profile.stripe_subscription_id,
      };
    } catch (error) {
      console.error('Error fetching Stripe subscription:', error);
    }
  }

  // Check trial status
  if (profile.trial_ends_at) {
    const trialEnd = new Date(profile.trial_ends_at);
    const now = new Date();

    if (now < trialEnd) {
      return {
        status: 'trialing',
        planType: 'trial',
        currentPeriodEnd: trialEnd,
        cancelAtPeriodEnd: false,
        trialEnd,
      };
    } else {
      return {
        status: 'expired',
        planType: 'expired',
        currentPeriodEnd: trialEnd,
        cancelAtPeriodEnd: false,
        trialEnd,
      };
    }
  }

  return null;
}

/**
 * Create or retrieve a Stripe customer for a user
 */
export async function getOrCreateCustomer(userId: string, email: string): Promise<string> {
  const supabase = await createClient();

  // Check if customer already exists
  const { data: profile } = await supabase
    .from('profiles')
    .select('stripe_customer_id')
    .eq('id', userId)
    .single();

  if (profile?.stripe_customer_id) {
    return profile.stripe_customer_id;
  }

  // Create new customer
  const customer = await stripe.customers.create({
    email,
    metadata: {
      userId,
    },
  });

  // Save customer ID to database
  await supabase
    .from('profiles')
    .update({ stripe_customer_id: customer.id })
    .eq('id', userId);

  return customer.id;
}

/**
 * Calculate days remaining in trial
 */
export function getDaysRemainingInTrial(trialEnd: Date): number {
  const now = new Date();
  const diffTime = trialEnd.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
}

/**
 * Check if user has access to features
 */
export function hasFeatureAccess(subscription: SubscriptionData | null): boolean {
  if (!subscription) return false;

  const activeStatuses: SubscriptionStatus[] = ['active', 'trialing'];
  return activeStatuses.includes(subscription.status);
}

/**
 * Check if subscription is in grace period
 */
export function isInGracePeriod(subscription: SubscriptionData | null): boolean {
  if (!subscription) return false;

  if (subscription.status === 'past_due') {
    // Allow 7 days grace period
    const daysSinceEnd = Math.floor(
      (new Date().getTime() - subscription.currentPeriodEnd.getTime()) / (1000 * 60 * 60 * 24)
    );
    return daysSinceEnd <= 7;
  }

  return false;
}

/**
 * Format price for display
 */
export function formatPrice(amount: number, currency: string = 'EUR'): string {
  return new Intl.NumberFormat('en-EU', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount / 100);
}

/**
 * Calculate MRR (Monthly Recurring Revenue)
 */
export async function calculateMRR(): Promise<number> {
  const subscriptions = await stripe.subscriptions.list({
    status: 'active',
    limit: 100,
  });

  let mrr = 0;

  for (const subscription of subscriptions.data) {
    const price = subscription.items.data[0]?.price;
    if (!price) continue;

    let monthlyAmount = price.unit_amount || 0;

    // Convert annual to monthly
    if (price.recurring?.interval === 'year') {
      monthlyAmount = monthlyAmount / 12;
    }

    mrr += monthlyAmount;
  }

  return mrr;
}

/**
 * Get trial warning level based on days remaining
 */
export function getTrialWarningLevel(daysRemaining: number): 'none' | 'warning' | 'urgent' | 'expired' {
  if (daysRemaining <= 0) return 'expired';
  if (daysRemaining === 1) return 'urgent';
  if (daysRemaining <= 3) return 'urgent';
  if (daysRemaining <= 7) return 'warning';
  return 'none';
}

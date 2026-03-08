/**
 * Client-side safe Stripe helper functions
 * These functions don't import any server-side code
 */

import type { SubscriptionData, SubscriptionStatus } from './types';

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
 * Get trial warning level based on days remaining
 */
export function getTrialWarningLevel(daysRemaining: number): 'none' | 'warning' | 'urgent' | 'expired' {
  if (daysRemaining <= 0) return 'expired';
  if (daysRemaining === 1) return 'urgent';
  if (daysRemaining <= 3) return 'urgent';
  if (daysRemaining <= 7) return 'warning';
  return 'none';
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

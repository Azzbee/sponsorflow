/**
 * Stripe type definitions
 * Separate from helpers to avoid server-side imports in client components
 */

export type SubscriptionStatus =
  | 'trialing'
  | 'active'
  | 'past_due'
  | 'canceled'
  | 'incomplete'
  | 'incomplete_expired'
  | 'unpaid'
  | 'expired';

export type PlanType = 'trial' | 'monthly' | 'annual' | 'expired';

export interface SubscriptionData {
  status: SubscriptionStatus;
  planType: PlanType;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  trialEnd?: Date;
  customerId?: string;
  subscriptionId?: string;
}

export type AccessLevel = 'full' | 'read_only' | 'blocked';

export interface SubscriptionGuardResult {
  hasAccess: boolean;
  accessLevel: AccessLevel;
  reason?: string;
  subscription: SubscriptionData | null;
}

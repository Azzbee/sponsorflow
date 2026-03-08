import { createClient } from '@/lib/supabase/server';
import { getUserSubscription, hasFeatureAccess, isInGracePeriod } from './stripe-helpers';
import type { SubscriptionGuardResult } from './types';

export type { AccessLevel, SubscriptionGuardResult } from './types';

/**
 * Check if user has access to a feature
 * Returns access level and subscription details
 */
export async function checkSubscriptionAccess(
  userId: string
): Promise<SubscriptionGuardResult> {
  try {
    const subscription = await getUserSubscription(userId);

    if (!subscription) {
      return {
        hasAccess: false,
        accessLevel: 'blocked',
        reason: 'No subscription found. Please start your free trial.',
        subscription: null,
      };
    }

    // Check if has active access
    if (hasFeatureAccess(subscription)) {
      return {
        hasAccess: true,
        accessLevel: 'full',
        subscription,
      };
    }

    // Check if in grace period (past_due but within 7 days)
    if (isInGracePeriod(subscription)) {
      return {
        hasAccess: true,
        accessLevel: 'full',
        reason: 'Payment is past due. Please update your payment method to avoid service interruption.',
        subscription,
      };
    }

    // Trial expired or subscription canceled
    if (subscription.status === 'expired' || subscription.status === 'canceled') {
      return {
        hasAccess: false,
        accessLevel: 'read_only',
        reason: 'Your trial has expired. Upgrade to continue using SponsorFlow.',
        subscription,
      };
    }

    // Default: blocked
    return {
      hasAccess: false,
      accessLevel: 'blocked',
      reason: 'Please upgrade to access this feature.',
      subscription,
    };
  } catch (error) {
    console.error('Error checking subscription access:', error);
    return {
      hasAccess: false,
      accessLevel: 'blocked',
      reason: 'Error checking subscription status.',
      subscription: null,
    };
  }
}

/**
 * Require active subscription for a server action
 * Throws error if user doesn't have access
 */
export async function requireActiveSubscription(
  action: 'create' | 'update' | 'delete' | 'read' = 'create'
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Unauthorized: Please log in');
  }

  const { hasAccess, accessLevel, reason } = await checkSubscriptionAccess(user.id);

  // Read actions allowed in read_only mode
  if (action === 'read') {
    if (accessLevel === 'blocked') {
      throw new Error(reason || 'Access denied');
    }
    return { userId: user.id, accessLevel };
  }

  // Write actions require full access
  if (!hasAccess || accessLevel !== 'full') {
    throw new Error(reason || 'Upgrade required to perform this action');
  }

  return { userId: user.id, accessLevel };
}

/**
 * Check if user can perform an action
 * Returns boolean without throwing
 */
export async function canPerformAction(
  userId: string,
  action: 'create' | 'update' | 'delete' | 'read' = 'create'
): Promise<boolean> {
  const { hasAccess, accessLevel } = await checkSubscriptionAccess(userId);

  if (action === 'read') {
    return accessLevel !== 'blocked';
  }

  return hasAccess && accessLevel === 'full';
}

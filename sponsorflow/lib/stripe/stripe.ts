import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is not set in environment variables');
}

/**
 * Server-side Stripe client
 * Used for secure server operations like creating checkout sessions,
 * managing subscriptions, and processing webhooks
 */
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-12-18.acacia',
  typescript: true,
  appInfo: {
    name: 'SponsorFlow',
    version: '1.0.0',
  },
});

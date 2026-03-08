# Stripe Payment Integration Setup Guide

This guide will help you set up Stripe payment processing and subscription management for SponsorFlow.

## Prerequisites

- A Stripe account ([Sign up here](https://dashboard.stripe.com/register))
- Supabase project set up
- Node.js and npm installed

## Installation

The Stripe packages are already installed:
```bash
npm install stripe @stripe/stripe-js
```

## Database Setup

### 1. Run the Database Migration

Execute the migration SQL in your Supabase SQL Editor:

```bash
# Copy the SQL from database/migrations/002_add_billing_fields.sql
# Paste and run it in Supabase SQL Editor
```

This migration adds:
- Billing fields to the `profiles` table
- `payment_logs` table for audit trail
- Helper functions for subscription checks
- Automatic trial period setup (14 days)

## Stripe Configuration

### 2. Create Products and Prices in Stripe

1. Go to [Stripe Dashboard > Products](https://dashboard.stripe.com/products)

2. Create a product called "SponsorFlow Pro"

3. Create two prices:
   - **Monthly**: €15.00 EUR / month (recurring)
   - **Annual**: €150.00 EUR / year (recurring)

4. Copy the Price IDs (they start with `price_`)

### 3. Configure Environment Variables

Copy `.env.local.example` to `.env.local` and fill in your Stripe keys:

```bash
cp .env.local.example .env.local
```

Update the following variables:

```env
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PRICE_ID_MONTHLY=price_...
NEXT_PUBLIC_STRIPE_PRICE_ID_ANNUAL=price_...
```

### 4. Set Up Webhook Endpoint

#### For Development (using Stripe CLI):

1. Install Stripe CLI:
```bash
brew install stripe/stripe-cli/stripe
```

2. Login to Stripe:
```bash
stripe login
```

3. Forward webhooks to your local server:
```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

4. Copy the webhook signing secret (starts with `whsec_`) to your `.env.local`

#### For Production:

1. Go to [Stripe Dashboard > Webhooks](https://dashboard.stripe.com/webhooks)

2. Click "Add endpoint"

3. Set the endpoint URL to: `https://yourdomain.com/api/webhooks/stripe`

4. Select the following events to listen to:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`

5. Copy the signing secret to your production environment variables

### 5. Configure Stripe Customer Portal

1. Go to [Stripe Dashboard > Settings > Customer Portal](https://dashboard.stripe.com/settings/billing/portal)

2. Enable the following features:
   - Invoice history
   - Update payment methods
   - Cancel subscriptions

3. Set your brand colors and logo

## Testing

### Test Card Numbers

Use these card numbers in test mode:

- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`
- **Requires authentication**: `4000 0025 0000 3155`

Use any future expiry date (e.g., 12/34) and any 3-digit CVC.

### Test the Integration

1. Start your development server:
```bash
npm run dev
```

2. In another terminal, start Stripe webhook forwarding:
```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

3. Navigate to `/settings/billing/upgrade`

4. Click "Upgrade Now" on either plan

5. Complete checkout with a test card

6. Verify:
   - Webhook events are received
   - Database is updated with subscription info
   - User is redirected to success page

## Features Implemented

### Subscription Management

- **14-day free trial** - Automatically starts for new users
- **Monthly plan** - €15/month
- **Annual plan** - €150/year (2 months free)
- **Automatic renewal** - Subscriptions renew automatically
- **Grace period** - 7 days for past_due subscriptions

### Payment Processing

- **PCI Compliant** - Using Stripe Checkout (no card data touches your server)
- **Multiple payment methods** - Cards, SEPA Direct Debit
- **EU VAT handling** - Automatic tax collection
- **Invoice generation** - Automatic PDF invoices
- **Receipt emails** - Sent by Stripe

### Billing Portal

- **Self-service** - Users can manage billing themselves
- **Update payment methods** - Change cards securely
- **View invoices** - Download past invoices
- **Cancel subscription** - Self-service cancellation

### Webhooks

All webhook events are handled:
- `checkout.session.completed` - Activates subscription after checkout
- `customer.subscription.updated` - Updates subscription status
- `customer.subscription.deleted` - Handles cancellation
- `invoice.payment_succeeded` - Logs successful payments
- `invoice.payment_failed` - Handles failed payments, updates status

## Usage Limits & Access Control

### Trial Users (14 days)
- Full access to all features
- No credit card required
- Countdown warning at 7, 3, and 1 days remaining

### Expired Trial
- Read-only access to existing data
- Cannot create new deals, companies, or templates
- Prominent upgrade prompts

### Paid Users
- Unlimited access to all features
- Priority email support
- No usage restrictions

### Past Due (Grace Period)
- 7-day grace period for failed payments
- Full access continues during grace period
- Email reminders to update payment method

## API Routes

All API routes are created in `/app/api/`:

- `POST /api/checkout` - Create Stripe checkout session
- `POST /api/billing/portal` - Redirect to Stripe customer portal
- `GET /api/billing/subscription` - Get current subscription details
- `POST /api/webhooks/stripe` - Handle Stripe webhook events

## Components

Billing components are in `/components/billing/`:

- `pricing-card.tsx` - Display pricing plans
- `subscription-status.tsx` - Show current subscription
- `trial-banner.tsx` - Trial expiration warnings
- `invoice-list.tsx` - Display billing history
- `payment-method.tsx` - Manage payment methods

## Pages

Billing pages are in `/app/(dashboard)/settings/billing/`:

- `/settings/billing` - Main billing dashboard
- `/settings/billing/upgrade` - Pricing and upgrade page
- `/settings/billing/success` - Post-checkout success page
- `/settings/billing/cancel` - Checkout cancellation page

## Helper Functions

Stripe helpers are in `/lib/stripe/stripe-helpers.ts`:

- `getUserSubscription()` - Get user's subscription data
- `getOrCreateCustomer()` - Create or retrieve Stripe customer
- `getDaysRemainingInTrial()` - Calculate trial days left
- `hasFeatureAccess()` - Check if user has active subscription
- `isInGracePeriod()` - Check if in 7-day grace period
- `formatPrice()` - Format currency for display
- `calculateMRR()` - Calculate monthly recurring revenue

## Security Best Practices

### Implemented Security Measures

1. **PCI Compliance**
   - No card data stored in your database
   - All card handling by Stripe Checkout
   - Tokenization for saved payment methods

2. **Webhook Security**
   - Signature verification for all webhooks
   - Prevents replay attacks
   - Uses Stripe's official verification

3. **API Security**
   - Server-side key never exposed to client
   - User authentication required for all billing operations
   - Row-level security on payment logs

4. **Environment Variables**
   - Secrets never committed to git
   - Different keys for development/production
   - Webhook secrets properly validated

## Monitoring & Analytics

### Key Metrics to Track

1. **Subscription Metrics**
   - MRR (Monthly Recurring Revenue)
   - Churn rate
   - Trial-to-paid conversion rate
   - Annual vs monthly split

2. **Payment Health**
   - Failed payment rate
   - Declined card rate
   - Dunning success rate

3. **Customer Metrics**
   - Customer lifetime value
   - Average revenue per user
   - Subscription length

### Accessing Metrics

View detailed analytics in your [Stripe Dashboard](https://dashboard.stripe.com):
- Revenue reports
- Subscription analytics
- Customer insights
- Payment success rates

## Troubleshooting

### Webhooks Not Working

1. Check webhook signature verification:
```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe --print-secret
```

2. Verify `STRIPE_WEBHOOK_SECRET` matches

3. Check webhook logs in Stripe Dashboard

### Subscription Not Updating

1. Check webhook delivery in Stripe Dashboard
2. Verify Supabase service role key is set
3. Check browser console for errors
4. Review webhook handler logs

### Test Cards Not Working

1. Ensure you're using test mode keys (`sk_test_...`)
2. Verify test card number format
3. Use any future expiry date
4. Check Stripe Dashboard for error details

## Going Live

### Production Checklist

- [ ] Switch to live Stripe keys (`sk_live_...` and `pk_live_...`)
- [ ] Update webhook endpoint to production URL
- [ ] Configure production webhook secret
- [ ] Enable Stripe automatic tax (recommended)
- [ ] Set up email notifications for failed payments
- [ ] Configure customer portal branding
- [ ] Test full checkout flow in production
- [ ] Monitor webhook delivery
- [ ] Set up Stripe radar for fraud prevention
- [ ] Enable strong customer authentication (3D Secure)

### Recommended Stripe Settings

1. **Billing**
   - Smart retries enabled
   - Email customers on failed payment
   - Send receipts automatically

2. **Radar (Fraud Prevention)**
   - Review high-risk charges
   - Block suspicious cards
   - Set custom rules for your business

3. **Customer Portal**
   - Match your brand colors
   - Add logo and support email
   - Enable invoice download

## Support

- **Stripe Documentation**: https://stripe.com/docs
- **Stripe Support**: https://support.stripe.com
- **Test Mode**: Always test changes in test mode first
- **Webhook Logs**: Check Stripe Dashboard for delivery status

## Next Steps

After setup, consider:

1. **Email Notifications** - Send custom emails for payment events
2. **Usage Tracking** - Monitor API usage and feature adoption
3. **Upgrade Prompts** - Add contextual upgrade CTAs
4. **Referral Program** - Offer credits for referrals
5. **Enterprise Plans** - Add custom pricing tiers
6. **Team Billing** - Support multi-seat subscriptions

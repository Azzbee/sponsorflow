# Stripe Integration Testing Guide

Quick reference for testing the Stripe payment integration in SponsorFlow.

## Quick Start

### 1. Set Up Environment

```bash
# Copy environment variables
cp .env.local.example .env.local

# Add your Stripe test keys
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

### 2. Start Development Server

```bash
npm run dev
```

### 3. Start Stripe Webhook Listener

In a separate terminal:

```bash
# Install Stripe CLI if not already installed
brew install stripe/stripe-cli/stripe

# Login to Stripe
stripe login

# Listen for webhooks
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# Copy the webhook signing secret (whsec_...) to .env.local
```

## Test Card Numbers

### Successful Payments

- **Success**: `4242 4242 4242 4242`
- **3D Secure**: `4000 0025 0000 3155` (requires authentication)

### Failed Payments

- **Generic Decline**: `4000 0000 0000 0002`
- **Insufficient Funds**: `4000 0000 0000 9995`
- **Lost Card**: `4000 0000 0000 9987`
- **Stolen Card**: `4000 0000 0000 9979`
- **Expired Card**: `4000 0000 0000 0069`
- **Incorrect CVC**: `4000 0000 0000 0127`

### For All Test Cards

- **Expiry**: Any future date (e.g., `12/34`)
- **CVC**: Any 3 digits (e.g., `123`)
- **Postal Code**: Any valid code (e.g., `12345`)

## Test Scenarios

### 1. New User Free Trial

**Test**: New user signs up and gets 14-day trial

1. Sign up for a new account
2. Navigate to `/dashboard`
3. Verify trial banner shows "14 days remaining"
4. Check database: `trial_ends_at` should be 14 days from now

**Expected**:
- ✅ User gets full access
- ✅ No payment required
- ✅ Trial countdown visible

### 2. Monthly Subscription Upgrade

**Test**: User upgrades from trial to monthly plan

1. Navigate to `/settings/billing/upgrade`
2. Click "Upgrade Now" on Monthly plan
3. Complete checkout with `4242 4242 4242 4242`
4. Verify redirect to success page
5. Check `/settings/billing` shows "Active" status

**Expected**:
- ✅ Checkout session created
- ✅ Webhook received: `checkout.session.completed`
- ✅ Database updated with `stripe_customer_id` and `stripe_subscription_id`
- ✅ Subscription status changed to "active"

### 3. Annual Subscription Upgrade

**Test**: User chooses annual plan for discount

1. Navigate to `/settings/billing/upgrade`
2. Click "Upgrade Now" on Annual plan
3. Complete checkout with `4242 4242 4242 4242`
4. Verify "Save 2 months!" messaging
5. Confirm €150 charge

**Expected**:
- ✅ Annual subscription created
- ✅ Database shows `subscription_plan: 'annual'`
- ✅ Correct pricing displayed

### 4. Payment Method Update

**Test**: User updates card in customer portal

1. Navigate to `/settings/billing`
2. Click "Manage Billing"
3. Redirected to Stripe Customer Portal
4. Add/update payment method
5. Return to billing page

**Expected**:
- ✅ Stripe portal opens
- ✅ Can update payment methods
- ✅ Changes reflected immediately

### 5. Failed Payment Handling

**Test**: Subscription payment fails

1. Create subscription with success card
2. Via Stripe Dashboard, update to decline card (`4000 0000 0000 0002`)
3. Trigger next invoice manually or wait for billing cycle
4. Check webhook logs for `invoice.payment_failed`

**Expected**:
- ✅ Webhook processed
- ✅ Status changed to "past_due"
- ✅ Payment log created
- ✅ User notified (future: email)

### 6. Grace Period Access

**Test**: Past due users get 7-day grace period

1. Set subscription to past_due (from test #5)
2. Verify user still has full access
3. Check billing page shows warning
4. Confirm access continues for 7 days

**Expected**:
- ✅ Full access maintained
- ✅ Warning banner visible
- ✅ Grace period calculated correctly

### 7. Subscription Cancellation

**Test**: User cancels subscription

1. Navigate to `/settings/billing`
2. Click "Manage Billing"
3. In customer portal, cancel subscription
4. Choose "Cancel at period end"
5. Return to billing page

**Expected**:
- ✅ Webhook received: `customer.subscription.updated`
- ✅ `cancel_at_period_end: true` set
- ✅ Warning shown on billing page
- ✅ Access continues until period end

### 8. Trial Expiration

**Test**: Trial expires without upgrade

1. Create user with trial
2. Manually set `trial_ends_at` to yesterday in database
3. Reload dashboard
4. Verify trial expired banner appears

**Expected**:
- ✅ Trial expired banner shows
- ✅ Redirect to upgrade page on write actions
- ✅ Read-only access to existing data

### 9. 3D Secure Authentication

**Test**: Payment requires authentication

1. Navigate to `/settings/billing/upgrade`
2. Use card `4000 0025 0000 3155`
3. Complete authentication challenge
4. Verify payment succeeds

**Expected**:
- ✅ Authentication modal appears
- ✅ After authentication, payment succeeds
- ✅ Subscription created

### 10. Checkout Cancellation

**Test**: User cancels during checkout

1. Start checkout flow
2. Click browser back button or close tab
3. Return to site
4. Navigate to billing page

**Expected**:
- ✅ No subscription created
- ✅ No charges made
- ✅ Trial continues

## Webhook Testing

### Trigger Test Webhooks

```bash
# Trigger checkout completed
stripe trigger checkout.session.completed

# Trigger subscription updated
stripe trigger customer.subscription.updated

# Trigger payment succeeded
stripe trigger invoice.payment_succeeded

# Trigger payment failed
stripe trigger invoice.payment_failed
```

### Monitor Webhooks

1. **Local**: Check terminal running `stripe listen`
2. **Dashboard**: View webhook logs at https://dashboard.stripe.com/test/webhooks

### Expected Webhook Events

When a user subscribes:
1. `checkout.session.completed` - Immediately after checkout
2. `customer.subscription.created` - Subscription created
3. `invoice.payment_succeeded` - First payment succeeded

When subscription updates:
1. `customer.subscription.updated` - Status/plan changes
2. `invoice.payment_succeeded` - Recurring payment succeeds

When subscription cancels:
1. `customer.subscription.deleted` - Cancellation processed

## Database Verification

### Check Subscription Data

```sql
-- View user subscription details
SELECT
  id,
  email,
  stripe_customer_id,
  stripe_subscription_id,
  subscription_status,
  subscription_plan,
  trial_ends_at,
  subscription_period_end
FROM profiles
WHERE email = 'test@example.com';
```

### Check Payment Logs

```sql
-- View payment history
SELECT
  id,
  user_id,
  invoice_id,
  amount,
  currency,
  status,
  created_at
FROM payment_logs
ORDER BY created_at DESC
LIMIT 10;
```

## Common Issues

### Issue: Webhooks not received

**Solution**:
1. Check `stripe listen` is running
2. Verify webhook secret in `.env.local`
3. Check webhook logs in terminal
4. Ensure `/api/webhooks/stripe` is accessible

### Issue: Checkout redirects fail

**Solution**:
1. Verify `NEXT_PUBLIC_SITE_URL` is set correctly
2. Check success/cancel URLs in checkout code
3. Ensure routes exist at specified paths

### Issue: Database not updating

**Solution**:
1. Check webhook signature verification
2. Verify `SUPABASE_SERVICE_ROLE_KEY` is set
3. Check webhook handler logs for errors
4. Verify database schema matches migration

### Issue: Customer portal not loading

**Solution**:
1. Enable customer portal in Stripe Dashboard
2. Verify customer ID exists in database
3. Check API route returns valid URL

## Performance Testing

### Load Testing Checkout

```bash
# Test concurrent checkouts
# Use a load testing tool like k6 or artillery

# Example: 100 users over 60 seconds
# artillery quick --count 100 --num 1 http://localhost:3000/settings/billing/upgrade
```

### Test Webhook Reliability

```bash
# Trigger 100 webhook events
for i in {1..100}; do
  stripe trigger checkout.session.completed
  sleep 1
done

# Check logs for any failures
```

## Security Testing

### Test Scenarios

1. **Webhook Signature Verification**
   - Send webhook with invalid signature
   - Expected: 400 Bad Request

2. **Unauthorized Access**
   - Access billing API without auth
   - Expected: 401 Unauthorized

3. **CSRF Protection**
   - Submit form from external site
   - Expected: Request blocked

4. **SQL Injection**
   - Try SQL in email/name fields
   - Expected: Input sanitized

## Monitoring Checklist

- [ ] Webhook delivery rate > 99%
- [ ] Checkout success rate > 95%
- [ ] Payment success rate > 90%
- [ ] Average response time < 3s
- [ ] Error rate < 1%

## Before Going Live

- [ ] Switch to live Stripe keys
- [ ] Update webhook endpoint to production URL
- [ ] Test with real (small amount) payment
- [ ] Enable Stripe Radar fraud prevention
- [ ] Configure email notifications
- [ ] Test customer portal in production
- [ ] Verify SSL certificate
- [ ] Review Stripe Dashboard settings
- [ ] Enable automatic tax (if applicable)
- [ ] Set up monitoring alerts

## Resources

- [Stripe Testing Guide](https://stripe.com/docs/testing)
- [Webhook Testing](https://stripe.com/docs/webhooks/test)
- [Test Cards](https://stripe.com/docs/testing#cards)
- [Stripe CLI](https://stripe.com/docs/stripe-cli)

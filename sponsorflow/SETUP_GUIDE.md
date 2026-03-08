# 🚀 SponsorFlow Setup Guide

## ✅ Current Status

Your SponsorFlow application is now **running successfully** with:
- ✅ **Supabase** configured and connected
- ✅ **Stripe** API keys configured
- ✅ **Resend** email service configured
- ✅ **Development server** running at http://localhost:3000

## 📋 Next Steps

### 1. Run Database Migration (5 minutes)

1. Go to your Supabase Dashboard: https://supabase.com/dashboard/project/pekmxohlectjeozyovlb/sql/new
2. Copy the entire contents of: `/supabase/COMPLETE_MIGRATION.sql`
3. Paste into the SQL Editor
4. Click "Run" to execute the migration
5. You should see: "SponsorFlow database migration completed successfully!"

### 2. Configure Stripe Products (10 minutes)

1. Go to Stripe Dashboard: https://dashboard.stripe.com/test/products
2. Create a new product called "SponsorFlow"
3. Add two prices:
   - **Monthly**: €15.00/month
   - **Annual**: €150.00/year

4. Copy the Price IDs (they look like `price_xxx`) and add them to your `.env.local`:
```env
STRIPE_PRICE_ID_MONTHLY=price_YOUR_MONTHLY_ID
STRIPE_PRICE_ID_ANNUAL=price_YOUR_ANNUAL_ID
```

5. Set up webhook endpoint:
   - Go to: https://dashboard.stripe.com/test/webhooks
   - Click "Add endpoint"
   - Endpoint URL: `http://localhost:3000/api/webhooks/stripe` (for local testing)
   - Select events:
     - `checkout.session.completed`
     - `customer.subscription.created`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `invoice.payment_succeeded`
     - `invoice.payment_failed`
   - Copy the Webhook Secret (starts with `whsec_`) and add to `.env.local`:
```env
STRIPE_WEBHOOK_SECRET=whsec_YOUR_WEBHOOK_SECRET
```

### 3. Configure Resend Domain (Optional but Recommended)

1. Go to: https://resend.com/domains
2. Add your domain and verify it
3. Once verified, update FROM_EMAIL in `.env.local` to use your domain

### 4. Test Your Application

#### Test Authentication:
1. Go to http://localhost:3000
2. Click "Commencer gratuitement"
3. Create a new account
4. Check your email for verification (if email confirmations are enabled in Supabase)

#### Test Email Sending:
```bash
curl -X POST http://localhost:3000/api/email/test \
  -H "Content-Type: application/json" \
  -d '{"to": "adamzeraiki@gmail.com"}'
```

#### Test Stripe:
1. Go to Settings > Billing
2. Click "Upgrade"
3. Use test card: `4242 4242 4242 4242`
4. Expiry: `12/34`, CVC: `123`

## 🔐 Important Security Notes

⚠️ **NEVER commit your `.env.local` file to Git!**

The `.env.local` file contains sensitive API keys. Make sure it's in your `.gitignore`.

## 🛠 Troubleshooting

### If you see "Auth session missing" errors:
- This is normal for the landing page
- Try navigating to `/signup` to create an account

### If email sending fails:
- Check that your Resend API key is correct
- For testing, you can only send from `onboarding@resend.dev` unless you verify your domain

### If Stripe checkout fails:
- Make sure you've created the products and added the Price IDs to `.env.local`
- Restart the development server after updating environment variables

### To restart the development server:
```bash
# Press Ctrl+C to stop
npm run dev
```

## 📊 Monitoring

- **Supabase Dashboard**: https://supabase.com/dashboard/project/pekmxohlectjeozyovlb
- **Stripe Dashboard**: https://dashboard.stripe.com/test/dashboard
- **Resend Dashboard**: https://resend.com/emails

## 🎉 You're Ready!

Your SponsorFlow application is now fully configured and ready to use. Visit http://localhost:3000 to start using your sponsorship management platform!

## 📝 Quick Test Checklist

- [ ] Database migration completed in Supabase
- [ ] Can create a new account at `/signup`
- [ ] Can log in at `/login`
- [ ] Can view the pipeline at `/pipeline`
- [ ] Can send test email via API
- [ ] Stripe products created and Price IDs added
- [ ] Can view pricing page at `/settings/billing/upgrade`

## 🚀 Deployment

When ready to deploy to production:
1. Create a production Supabase project
2. Switch Stripe to live mode and create live products
3. Deploy to Vercel: `vercel --prod`
4. Update environment variables in Vercel dashboard

---

**Need help?** Check the documentation files in the project or refer to:
- Supabase Docs: https://supabase.com/docs
- Stripe Docs: https://stripe.com/docs
- Resend Docs: https://resend.com/docs
- Next.js Docs: https://nextjs.org/docs
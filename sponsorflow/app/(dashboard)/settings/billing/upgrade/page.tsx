'use client';

import { PricingCard } from '@/components/billing/pricing-card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Check } from 'lucide-react';
import Link from 'next/link';

export default function UpgradePage() {
  const monthlyPriceId = process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_MONTHLY || '';
  const annualPriceId = process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_ANNUAL || '';

  const features = [
    'Unlimited sponsorship deals',
    'Advanced pipeline management',
    'Email templates & automation',
    'Activity tracking & reminders',
    'Company & contact management',
    'Analytics & reporting',
    'Priority email support',
    'Export to CSV',
    'Custom workflows',
    'Team collaboration (coming soon)',
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-4 mb-2">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/settings/billing">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Billing
              </Link>
            </Button>
          </div>

          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900">
              Choose Your Plan
            </h1>
            <p className="text-lg text-gray-600 mt-2">
              Start your 14-day free trial. No credit card required.
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid gap-8 md:grid-cols-2 max-w-4xl mx-auto mb-12">
          <PricingCard
            title="Monthly"
            description="Perfect for getting started"
            price="15"
            period="month"
            features={features}
            priceId={monthlyPriceId}
            planType="monthly"
          />

          <PricingCard
            title="Annual"
            description="Best value - 2 months free"
            price="150"
            period="year"
            features={features}
            priceId={annualPriceId}
            planType="annual"
            popular={true}
          />
        </div>

        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-xl border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Everything You Need to Manage Sponsorships
            </h2>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Check className="h-5 w-5 text-green-600" />
                  Pipeline Management
                </h3>
                <p className="text-sm text-gray-600 ml-7">
                  Visual Kanban board to track deals through every stage of your sponsorship pipeline.
                </p>

                <h3 className="font-semibold text-gray-900 flex items-center gap-2 mt-4">
                  <Check className="h-5 w-5 text-green-600" />
                  Email Automation
                </h3>
                <p className="text-sm text-gray-600 ml-7">
                  Create templates with merge fields and send personalized outreach at scale.
                </p>

                <h3 className="font-semibold text-gray-900 flex items-center gap-2 mt-4">
                  <Check className="h-5 w-5 text-green-600" />
                  Smart Reminders
                </h3>
                <p className="text-sm text-gray-600 ml-7">
                  Never miss a follow-up with intelligent reminder notifications.
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Check className="h-5 w-5 text-green-600" />
                  Analytics Dashboard
                </h3>
                <p className="text-sm text-gray-600 ml-7">
                  Track performance, conversion rates, and revenue across your entire pipeline.
                </p>

                <h3 className="font-semibold text-gray-900 flex items-center gap-2 mt-4">
                  <Check className="h-5 w-5 text-green-600" />
                  Contact Management
                </h3>
                <p className="text-sm text-gray-600 ml-7">
                  Organize companies and contacts with custom fields and relationship tracking.
                </p>

                <h3 className="font-semibold text-gray-900 flex items-center gap-2 mt-4">
                  <Check className="h-5 w-5 text-green-600" />
                  Priority Support
                </h3>
                <p className="text-sm text-gray-600 ml-7">
                  Get help when you need it with dedicated email support.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500">
              All prices in EUR. Secure payment processing by Stripe.
              <br />
              You can cancel anytime from your billing settings.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

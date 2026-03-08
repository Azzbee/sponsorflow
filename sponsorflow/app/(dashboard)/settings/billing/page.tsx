'use client';

import { useEffect, useState } from 'react';
import { SubscriptionStatus } from '@/components/billing/subscription-status';
import { InvoiceList } from '@/components/billing/invoice-list';
import { PaymentMethod } from '@/components/billing/payment-method';
import { TrialBanner } from '@/components/billing/trial-banner';
import { Button } from '@/components/ui/button';
import type { SubscriptionData } from '@/lib/stripe/types';
import { ArrowLeft, Zap } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';

export default function BillingPage() {
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchSubscription();
  }, []);

  const fetchSubscription = async () => {
    try {
      const response = await fetch('/api/billing/subscription');
      const data = await response.json();

      if (response.ok) {
        setSubscription(data.subscription);
      }
    } catch (error) {
      console.error('Error fetching subscription:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const shouldShowUpgrade =
    !subscription ||
    subscription.status === 'trialing' ||
    subscription.status === 'expired' ||
    subscription.status === 'canceled';

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-4 mb-2">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/settings">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Settings
              </Link>
            </Button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Billing</h1>
              <p className="text-sm text-gray-500 mt-1">
                Manage your subscription and billing information
              </p>
            </div>

            {shouldShowUpgrade && !isLoading && (
              <Button asChild>
                <Link href="/settings/billing/upgrade">
                  <Zap className="h-4 w-4 mr-2" />
                  Upgrade Plan
                </Link>
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="space-y-6">
          {isLoading ? (
            <div className="space-y-6">
              <Skeleton className="h-48 w-full" />
              <div className="grid gap-6 md:grid-cols-2">
                <Skeleton className="h-64 w-full" />
                <Skeleton className="h-64 w-full" />
              </div>
            </div>
          ) : (
            <>
              {subscription?.status === 'trialing' && subscription.trialEnd && (
                <TrialBanner trialEnd={subscription.trialEnd} />
              )}

              {subscription?.status === 'expired' && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                  <div className="flex items-start gap-4">
                    <div className="bg-red-100 rounded-lg p-2">
                      <Zap className="h-6 w-6 text-red-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-red-900 text-lg">
                        Trial Expired
                      </h3>
                      <p className="text-sm text-red-700 mt-1">
                        Your free trial has ended. Upgrade to a paid plan to continue using SponsorFlow.
                      </p>
                      <Button asChild className="mt-4">
                        <Link href="/settings/billing/upgrade">
                          Upgrade Now
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              <SubscriptionStatus subscription={subscription} />

              <div className="grid gap-6 md:grid-cols-2">
                <PaymentMethod />
                <InvoiceList />
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { SubscriptionData } from '@/lib/stripe/types';
import { format } from 'date-fns';
import { CreditCard, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface SubscriptionStatusProps {
  subscription: SubscriptionData | null;
}

export function SubscriptionStatus({ subscription }: SubscriptionStatusProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleManageBilling = async () => {
    setIsLoading(true);

    try {
      const response = await fetch('/api/billing/portal', {
        method: 'POST',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to open billing portal');
      }

      // Redirect to Stripe Customer Portal
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error: any) {
      console.error('Error opening billing portal:', error);
      toast.error(error.message || 'Failed to open billing portal');
      setIsLoading(false);
    }
  };

  const getStatusBadge = () => {
    if (!subscription) {
      return <Badge variant="secondary">No Subscription</Badge>;
    }

    switch (subscription.status) {
      case 'active':
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Active
          </Badge>
        );
      case 'trialing':
        return (
          <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">
            <Clock className="h-3 w-3 mr-1" />
            Trial
          </Badge>
        );
      case 'past_due':
        return (
          <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-100">
            <AlertCircle className="h-3 w-3 mr-1" />
            Past Due
          </Badge>
        );
      case 'canceled':
      case 'expired':
        return (
          <Badge variant="destructive">
            <AlertCircle className="h-3 w-3 mr-1" />
            Expired
          </Badge>
        );
      default:
        return <Badge variant="secondary">{subscription.status}</Badge>;
    }
  };

  const getPlanName = () => {
    if (!subscription) return 'No Plan';

    switch (subscription.planType) {
      case 'trial':
        return '14-Day Free Trial';
      case 'monthly':
        return 'Monthly Plan';
      case 'annual':
        return 'Annual Plan';
      case 'expired':
        return 'Trial Expired';
      default:
        return 'Unknown Plan';
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <div className="space-y-1">
          <CardTitle className="text-xl">Current Subscription</CardTitle>
          <CardDescription>Manage your billing and subscription</CardDescription>
        </div>
        <CreditCard className="h-5 w-5 text-gray-400" />
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Plan</p>
              <p className="text-lg font-semibold mt-1">{getPlanName()}</p>
            </div>
            {getStatusBadge()}
          </div>

          {subscription && (
            <>
              <div className="border-t pt-4">
                <p className="text-sm font-medium text-gray-500">
                  {subscription.status === 'trialing'
                    ? 'Trial Ends'
                    : subscription.cancelAtPeriodEnd
                    ? 'Cancels On'
                    : 'Renews On'}
                </p>
                <p className="text-base font-medium mt-1">
                  {format(subscription.currentPeriodEnd, 'MMMM d, yyyy')}
                </p>
              </div>

              {subscription.cancelAtPeriodEnd && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <div className="flex gap-3">
                    <AlertCircle className="h-5 w-5 text-orange-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-orange-800">
                        Subscription Ending
                      </p>
                      <p className="text-sm text-orange-700 mt-1">
                        Your subscription will be canceled at the end of the current billing period.
                        You can reactivate it anytime before then.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {subscription.status === 'past_due' && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex gap-3">
                    <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-red-800">
                        Payment Failed
                      </p>
                      <p className="text-sm text-red-700 mt-1">
                        We couldn't process your payment. Please update your payment method to
                        avoid service interruption.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {subscription?.customerId && (
          <Button
            className="w-full"
            variant="outline"
            onClick={handleManageBilling}
            disabled={isLoading}
          >
            {isLoading ? 'Loading...' : 'Manage Billing'}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

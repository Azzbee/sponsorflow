'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CreditCard } from 'lucide-react';
import { useState } from 'react';

export function PaymentMethod() {
  const [isLoading, setIsLoading] = useState(false);

  const handleUpdatePaymentMethod = async () => {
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
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-xl">Payment Method</CardTitle>
            <CardDescription>Manage your payment methods</CardDescription>
          </div>
          <CreditCard className="h-5 w-5 text-gray-400" />
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="border rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gray-100 rounded-lg p-2">
                <CreditCard className="h-5 w-5 text-gray-600" />
              </div>
              <div>
                <p className="text-sm font-medium">
                  Payment methods managed securely by Stripe
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Click below to view and update your payment methods
                </p>
              </div>
            </div>
          </div>
        </div>

        <Button
          variant="outline"
          className="w-full"
          onClick={handleUpdatePaymentMethod}
          disabled={isLoading}
        >
          {isLoading ? 'Loading...' : 'Manage Payment Methods'}
        </Button>
      </CardContent>
    </Card>
  );
}

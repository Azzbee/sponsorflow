'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Zap } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface PricingCardProps {
  title: string;
  description: string;
  price: string;
  period: string;
  features: string[];
  priceId: string;
  planType: 'monthly' | 'annual';
  popular?: boolean;
  currentPlan?: boolean;
  onUpgrade?: () => void;
}

export function PricingCard({
  title,
  description,
  price,
  period,
  features,
  priceId,
  planType,
  popular = false,
  currentPlan = false,
  onUpgrade,
}: PricingCardProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleUpgrade = async () => {
    if (currentPlan || !onUpgrade) return;

    setIsLoading(true);

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId,
          planType,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout session');
      }

      // Redirect to Stripe Checkout
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error: any) {
      console.error('Error creating checkout session:', error);
      toast.error(error.message || 'Failed to start checkout');
      setIsLoading(false);
    }
  };

  return (
    <Card className={`relative ${popular ? 'border-blue-500 border-2 shadow-lg' : ''}`}>
      {popular && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2">
          <div className="flex items-center gap-1 bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-medium">
            <Zap className="h-3 w-3" />
            Most Popular
          </div>
        </div>
      )}

      <CardHeader className="text-center pb-8">
        <CardTitle className="text-2xl">{title}</CardTitle>
        <CardDescription className="text-base mt-2">{description}</CardDescription>

        <div className="mt-6">
          <div className="flex items-baseline justify-center gap-1">
            <span className="text-5xl font-bold tracking-tight">{price}</span>
            <span className="text-gray-500 font-medium">/{period}</span>
          </div>
          {planType === 'annual' && (
            <p className="text-sm text-green-600 font-medium mt-2">Save 2 months!</p>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <ul className="space-y-3">
          {features.map((feature, index) => (
            <li key={index} className="flex items-start gap-3">
              <Check className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
              <span className="text-sm text-gray-700">{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>

      <CardFooter>
        <Button
          className="w-full"
          size="lg"
          onClick={handleUpgrade}
          disabled={currentPlan || isLoading}
          variant={popular ? 'default' : 'outline'}
        >
          {isLoading ? 'Loading...' : currentPlan ? 'Current Plan' : 'Upgrade Now'}
        </Button>
      </CardFooter>
    </Card>
  );
}

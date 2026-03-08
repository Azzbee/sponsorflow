'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { XCircle } from 'lucide-react';
import Link from 'next/link';

export default function CancelPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <Card className="max-w-md w-full">
        <CardContent className="pt-6 text-center">
          <div className="mb-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
              <XCircle className="h-8 w-8 text-gray-600" />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Checkout Canceled
          </h1>

          <p className="text-gray-600 mb-6">
            No worries! You can upgrade anytime from your billing settings.
          </p>

          <div className="space-y-3">
            <Button asChild className="w-full">
              <Link href="/dashboard">Return to Dashboard</Link>
            </Button>

            <Button asChild variant="outline" className="w-full">
              <Link href="/settings/billing/upgrade">Try Again</Link>
            </Button>
          </div>

          <div className="mt-6 pt-6 border-t">
            <p className="text-sm text-gray-500">
              Need help? Contact us at{' '}
              <a
                href="mailto:support@sponsorflow.com"
                className="text-blue-600 hover:underline"
              >
                support@sponsorflow.com
              </a>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

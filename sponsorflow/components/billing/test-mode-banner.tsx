'use client';

import { useEffect, useState } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Copy, X } from 'lucide-react';
import { toast } from 'sonner';

export function TestModeBanner() {
  const [isTestMode, setIsTestMode] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    setIsTestMode(publishableKey?.startsWith('pk_test_') || false);
  }, []);

  if (!isTestMode) {
    return null;
  }

  const testCards = [
    { name: 'Success', number: '4242 4242 4242 4242' },
    { name: 'Decline', number: '4000 0000 0000 0002' },
    { name: '3D Secure', number: '4000 0025 0000 3155' },
  ];

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text.replace(/\s/g, ''));
    toast.success('Copied to clipboard!');
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-md">
      {!showDetails ? (
        <Alert className="bg-yellow-50 border-yellow-200 cursor-pointer" onClick={() => setShowDetails(true)}>
          <AlertTriangle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-800 ml-2">
            <div className="flex items-center gap-2">
              <span className="font-medium">Stripe Test Mode</span>
              <Badge variant="secondary" className="text-xs">
                Click for test cards
              </Badge>
            </div>
          </AlertDescription>
        </Alert>
      ) : (
        <Card className="shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                <CardTitle className="text-base">Stripe Test Mode</CardTitle>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowDetails(false)}
                className="h-6 w-6 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            <p className="text-sm text-gray-600">
              Use these test cards for checkout:
            </p>

            <div className="space-y-2">
              {testCards.map((card) => (
                <div
                  key={card.name}
                  className="flex items-center justify-between p-2 bg-gray-50 rounded border border-gray-200 hover:bg-gray-100 transition-colors"
                >
                  <div>
                    <p className="text-xs font-medium text-gray-700">{card.name}</p>
                    <p className="text-xs text-gray-500 font-mono">{card.number}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(card.number)}
                    className="h-7 px-2"
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t text-xs text-gray-500 space-y-1">
              <p>Expiry: Any future date (e.g., 12/34)</p>
              <p>CVC: Any 3 digits (e.g., 123)</p>
              <p>ZIP: Any code (e.g., 12345)</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

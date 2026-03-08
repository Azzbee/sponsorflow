'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { X, Sparkles } from 'lucide-react';
import { getOnboardingProgress } from '@/lib/onboarding-check';

export function OnboardingReminderBanner() {
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const progress = getOnboardingProgress();
    const isDismissed = localStorage.getItem('onboarding_banner_dismissed') === 'true';

    // Show banner if onboarding is not complete and not dismissed
    if (progress && !progress.isComplete && !isDismissed) {
      setShow(true);
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem('onboarding_banner_dismissed', 'true');
    setDismissed(true);
    setShow(false);
  };

  const handleContinue = () => {
    const progress = getOnboardingProgress();
    if (progress) {
      router.push(`/onboarding/${progress.currentStep}`);
    } else {
      router.push('/onboarding/welcome');
    }
  };

  if (!show || dismissed) return null;

  return (
    <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold">Complete your setup</p>
              <p className="text-sm text-blue-100">
                Finish setting up your account to unlock all features
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={handleContinue}
              variant="secondary"
              size="sm"
              className="bg-white text-blue-600 hover:bg-blue-50"
            >
              Continue Setup
            </Button>
            <Button
              onClick={handleDismiss}
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import Link from 'next/link';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ONBOARDING_STEPS } from '@/types/onboarding';

interface OnboardingHeaderProps {
  onSkip?: () => void;
  showSkip?: boolean;
  currentStepId: string;
}

export function OnboardingHeader({ onSkip, showSkip = true, currentStepId }: OnboardingHeaderProps) {
  const currentStep = ONBOARDING_STEPS.find((s) => s.id === currentStepId);
  const canSkip = showSkip && currentStep && !currentStep.required;

  return (
    <div className="border-b border-gray-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <span className="text-2xl font-bold text-blue-600">SponsorFlow</span>
          </Link>

          {/* Skip button */}
          {canSkip && onSkip && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onSkip}
              className="text-gray-600 hover:text-gray-900"
            >
              Skip this step
              <X className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

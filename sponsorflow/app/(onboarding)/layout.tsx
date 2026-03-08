'use client';

import { useOnboarding } from '@/hooks/use-onboarding';
import { ProgressBar } from '@/components/onboarding/progress-bar';
import { OnboardingHeader } from '@/components/onboarding/onboarding-header';
import { useRouter } from 'next/navigation';

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { progress, skipStep, nextStep } = useOnboarding();

  const handleSkip = () => {
    skipStep(progress.currentStep);
    nextStep();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <OnboardingHeader
        currentStepId={progress.currentStep}
        onSkip={handleSkip}
        showSkip={true}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <ProgressBar
            currentStep={progress.currentStep}
            completedSteps={progress.completedSteps}
            skippedSteps={progress.skippedSteps}
          />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8">
          {children}
        </div>
      </div>
    </div>
  );
}

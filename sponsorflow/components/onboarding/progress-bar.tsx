'use client';

import { Progress } from '@/components/ui/progress';
import { ONBOARDING_STEPS, OnboardingStep } from '@/types/onboarding';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProgressBarProps {
  currentStep: OnboardingStep;
  completedSteps: OnboardingStep[];
  skippedSteps: OnboardingStep[];
}

export function ProgressBar({ currentStep, completedSteps, skippedSteps }: ProgressBarProps) {
  const currentIndex = ONBOARDING_STEPS.findIndex((s) => s.id === currentStep);
  const progress = ((currentIndex + 1) / ONBOARDING_STEPS.length) * 100;

  return (
    <div className="w-full">
      {/* Progress percentage */}
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm font-medium text-gray-700">
          Step {currentIndex + 1} of {ONBOARDING_STEPS.length}
        </span>
        <span className="text-sm text-gray-500">{Math.round(progress)}% complete</span>
      </div>

      {/* Progress bar */}
      <Progress value={progress} className="mb-6" />

      {/* Step indicators */}
      <div className="hidden md:flex justify-between">
        {ONBOARDING_STEPS.map((step, index) => {
          const isCompleted = completedSteps.includes(step.id);
          const isSkipped = skippedSteps.includes(step.id);
          const isCurrent = step.id === currentStep;
          const isPast = index < currentIndex;

          return (
            <div
              key={step.id}
              className={cn('flex flex-col items-center', {
                'flex-1': index < ONBOARDING_STEPS.length - 1,
              })}
            >
              <div className="flex items-center">
                {/* Circle indicator */}
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors',
                    {
                      'bg-blue-600 text-white': isCurrent,
                      'bg-green-600 text-white': isCompleted,
                      'bg-gray-300 text-gray-600': !isCurrent && !isCompleted && !isPast,
                      'bg-yellow-100 text-yellow-800 border-2 border-yellow-400': isSkipped,
                      'bg-blue-100 text-blue-600': isPast && !isCompleted,
                    }
                  )}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5" />
                  ) : isSkipped ? (
                    <span>-</span>
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>

                {/* Connector line */}
                {index < ONBOARDING_STEPS.length - 1 && (
                  <div
                    className={cn('h-0.5 w-full mx-2', {
                      'bg-green-600': isCompleted,
                      'bg-blue-600': isPast && !isCompleted,
                      'bg-gray-300': !isPast && !isCompleted,
                    })}
                  />
                )}
              </div>

              {/* Step label */}
              <div className="mt-2 text-center">
                <p
                  className={cn('text-xs font-medium', {
                    'text-blue-600': isCurrent,
                    'text-gray-900': isCompleted || isPast,
                    'text-gray-500': !isCurrent && !isCompleted && !isPast,
                  })}
                >
                  {step.title}
                </p>
                {!step.required && (
                  <p className="text-xs text-gray-400 mt-0.5">Optional</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile view - simplified */}
      <div className="md:hidden text-center">
        <p className="text-sm font-medium text-gray-900">
          {ONBOARDING_STEPS[currentIndex].title}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          {ONBOARDING_STEPS[currentIndex].description}
        </p>
      </div>
    </div>
  );
}

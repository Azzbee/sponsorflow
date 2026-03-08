'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useOnboarding } from '@/hooks/use-onboarding';
import { OnboardingChecklist } from '@/components/onboarding/onboarding-checklist';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Rocket, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function CompletePage() {
  const router = useRouter();
  const { completeOnboarding, settings } = useOnboarding();

  useEffect(() => {
    // Trigger confetti animation
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const randomInRange = (min: number, max: number) => {
      return Math.random() * (max - min) + min;
    };

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);

      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      });
    }, 250);

    return () => clearInterval(interval);
  }, []);

  const handleGoToDashboard = () => {
    completeOnboarding();
    router.push('/dashboard');
  };

  const handleExploreFeatures = () => {
    completeOnboarding();
    router.push('/dashboard/companies');
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Success Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full mb-6 relative">
          <CheckCircle2 className="w-10 h-10 text-white" />
          <div className="absolute inset-0 bg-green-500 rounded-full animate-ping opacity-25" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          You're All Set!
        </h1>
        <p className="text-xl text-gray-600">
          Welcome to SponsorFlow. Your account is ready to help you manage sponsorships like a pro.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border border-blue-200">
          <div className="text-3xl font-bold text-blue-900 mb-1">
            {settings.organizationDetails.name}
          </div>
          <div className="text-sm text-blue-600">Organization</div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6 border border-purple-200">
          <div className="text-3xl font-bold text-purple-900 mb-1">
            {settings.teamMembers.length}
          </div>
          <div className="text-sm text-purple-600">Team Members Invited</div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 border border-green-200">
          <div className="text-3xl font-bold text-green-900 mb-1">
            {settings.pipelineStages.length}
          </div>
          <div className="text-sm text-green-600">Pipeline Stages</div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <Rocket className="w-6 h-6 text-blue-600" />
          Next Steps
        </h2>
        <OnboardingChecklist onComplete={handleGoToDashboard} />
      </div>

      {/* Quick Start Guide */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 mb-8 border border-blue-100">
        <h3 className="font-semibold text-gray-900 mb-3">Quick Start Tips</h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-start gap-2">
            <span className="flex-shrink-0 w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-medium mt-0.5">
              1
            </span>
            <span>
              <strong>Add companies:</strong> Start by adding potential sponsors to your database
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="flex-shrink-0 w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-medium mt-0.5">
              2
            </span>
            <span>
              <strong>Create deals:</strong> Move companies through your pipeline as you engage with them
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="flex-shrink-0 w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-medium mt-0.5">
              3
            </span>
            <span>
              <strong>Set up templates:</strong> Create email templates for consistent outreach
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="flex-shrink-0 w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-medium mt-0.5">
              4
            </span>
            <span>
              <strong>Schedule reminders:</strong> Never miss a follow-up with smart reminders
            </span>
          </li>
        </ul>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        <Button
          onClick={handleGoToDashboard}
          className="w-full py-6 text-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
        >
          Go to Dashboard
          <ArrowRight className="ml-2 w-5 h-5" />
        </Button>

        <Button
          onClick={handleExploreFeatures}
          variant="outline"
          className="w-full py-6 text-lg"
        >
          Start Adding Companies
        </Button>
      </div>

      {/* Help Text */}
      <p className="text-center text-sm text-gray-500 mt-6">
        Need help getting started?{' '}
        <a href="https://docs.sponsorflow.com" className="text-blue-600 hover:underline">
          Check out our documentation
        </a>{' '}
        or{' '}
        <a href="mailto:support@sponsorflow.com" className="text-blue-600 hover:underline">
          contact support
        </a>
      </p>
    </div>
  );
}

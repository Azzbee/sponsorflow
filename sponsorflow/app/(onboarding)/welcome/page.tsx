'use client';

import { useRouter } from 'next/navigation';
import { useOnboarding } from '@/hooks/use-onboarding';
import { Button } from '@/components/ui/button';
import {
  Sparkles,
  Target,
  Users,
  Mail,
  TrendingUp,
  Calendar,
  FileText,
  Zap,
} from 'lucide-react';

export default function WelcomePage() {
  const router = useRouter();
  const { nextStep, updateSettings } = useOnboarding();

  const handleGetStarted = () => {
    nextStep();
    router.push('/onboarding/organization');
  };

  const handleUseSampleData = () => {
    updateSettings({ useSampleData: true });
    nextStep();
    router.push('/onboarding/organization');
  };

  const features = [
    {
      icon: Target,
      title: 'Visual Pipeline',
      description: 'Track sponsorship deals through customizable stages',
    },
    {
      icon: Mail,
      title: 'Email Templates',
      description: 'Save time with personalized email templates',
    },
    {
      icon: Calendar,
      title: 'Smart Reminders',
      description: 'Never miss a follow-up with automated reminders',
    },
    {
      icon: Users,
      title: 'Team Collaboration',
      description: 'Work together seamlessly with your team',
    },
    {
      icon: TrendingUp,
      title: 'Analytics',
      description: 'Track your success with detailed insights',
    },
    {
      icon: FileText,
      title: 'Contact Management',
      description: 'Organize all your sponsor relationships in one place',
    },
  ];

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-6">
          <Sparkles className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome to SponsorFlow!
        </h1>
        <p className="text-xl text-gray-600">
          Let's set up your account and get you started with managing your sponsorships
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <div
              key={index}
              className="flex items-start gap-4 p-4 bg-gradient-to-br from-gray-50 to-white rounded-lg border border-gray-100 hover:border-blue-200 transition-colors"
            >
              <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Icon className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">{feature.title}</h3>
                <p className="text-sm text-gray-600">{feature.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* What to expect */}
      <div className="bg-blue-50 rounded-lg p-6 mb-8 border border-blue-100">
        <div className="flex items-start gap-3">
          <Zap className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">What to expect</h3>
            <p className="text-sm text-gray-600 mb-3">
              We'll guide you through a quick setup process that should take about 5 minutes:
            </p>
            <ol className="space-y-2 text-sm text-gray-700">
              <li className="flex items-center gap-2">
                <span className="flex-shrink-0 w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-medium">
                  1
                </span>
                Set up your organization details
              </li>
              <li className="flex items-center gap-2">
                <span className="flex-shrink-0 w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-medium">
                  2
                </span>
                Invite your team members (optional)
              </li>
              <li className="flex items-center gap-2">
                <span className="flex-shrink-0 w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-medium">
                  3
                </span>
                Import existing contacts (optional)
              </li>
              <li className="flex items-center gap-2">
                <span className="flex-shrink-0 w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-medium">
                  4
                </span>
                Customize your pipeline stages (optional)
              </li>
            </ol>
            <p className="text-xs text-gray-500 mt-3">
              You can skip optional steps and complete them later from your settings.
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        <Button
          onClick={handleGetStarted}
          className="w-full py-6 text-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
        >
          Get Started
        </Button>

        <Button
          onClick={handleUseSampleData}
          variant="outline"
          className="w-full py-6 text-lg"
        >
          Start with Sample Data
        </Button>

        <p className="text-xs text-center text-gray-500">
          Sample data includes example companies, deals, and templates to help you explore the
          platform
        </p>
      </div>
    </div>
  );
}

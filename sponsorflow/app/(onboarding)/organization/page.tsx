'use client';

import { useRouter } from 'next/navigation';
import { useOnboarding } from '@/hooks/use-onboarding';
import { OrganizationForm } from '@/components/onboarding/organization-form';
import { OrganizationSetup } from '@/types/onboarding';
import { Building2 } from 'lucide-react';

export default function OrganizationPage() {
  const router = useRouter();
  const { settings, updateSettings, nextStep, previousStep } = useOnboarding();

  const handleSubmit = (data: OrganizationSetup) => {
    updateSettings({
      organizationDetails: data,
    });
    nextStep();
    router.push('/onboarding/team');
  };

  const handleBack = () => {
    previousStep();
    router.push('/onboarding/welcome');
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
            <Building2 className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Organization Details
            </h1>
            <p className="text-gray-600 mt-1">
              Tell us about your organization to personalize your experience
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <OrganizationForm
        initialValues={settings.organizationDetails}
        onSubmit={handleSubmit}
        onBack={handleBack}
      />
    </div>
  );
}

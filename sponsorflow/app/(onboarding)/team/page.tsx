'use client';

import { useRouter } from 'next/navigation';
import { useOnboarding } from '@/hooks/use-onboarding';
import { TeamInviteForm } from '@/components/onboarding/team-invite-form';
import { TeamMember } from '@/types/onboarding';
import { Users } from 'lucide-react';

export default function TeamPage() {
  const router = useRouter();
  const { settings, updateSettings, nextStep, previousStep } = useOnboarding();

  const handleSubmit = (members: TeamMember[]) => {
    updateSettings({
      teamMembers: members,
    });
    nextStep();
    router.push('/onboarding/import');
  };

  const handleBack = () => {
    previousStep();
    router.push('/onboarding/organization');
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
            <Users className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Invite Your Team
            </h1>
            <p className="text-gray-600 mt-1">
              Collaborate with your team members on sponsorship opportunities
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <TeamInviteForm
        initialMembers={settings.teamMembers}
        onSubmit={handleSubmit}
        onBack={handleBack}
      />
    </div>
  );
}

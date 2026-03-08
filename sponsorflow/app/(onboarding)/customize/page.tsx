'use client';

import { useRouter } from 'next/navigation';
import { useOnboarding } from '@/hooks/use-onboarding';
import { PipelineCustomizer } from '@/components/onboarding/pipeline-customizer';
import { PipelineStage } from '@/types/onboarding';
import { Sliders } from 'lucide-react';

export default function CustomizePage() {
  const router = useRouter();
  const { settings, updateSettings, nextStep, previousStep } = useOnboarding();

  const handleSubmit = (stages: PipelineStage[]) => {
    updateSettings({
      pipelineStages: stages,
    });
    nextStep();
    router.push('/onboarding/complete');
  };

  const handleBack = () => {
    previousStep();
    router.push('/onboarding/import');
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
            <Sliders className="w-6 h-6 text-orange-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Customize Your Pipeline
            </h1>
            <p className="text-gray-600 mt-1">
              Tailor your sponsorship workflow to match your process
            </p>
          </div>
        </div>
      </div>

      {/* Customizer */}
      <PipelineCustomizer
        initialStages={settings.pipelineStages}
        onSubmit={handleSubmit}
        onBack={handleBack}
      />
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useOnboarding } from '@/hooks/use-onboarding';
import { CSVImporter } from '@/components/onboarding/csv-importer';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, Database, Users } from 'lucide-react';

export default function ImportPage() {
  const router = useRouter();
  const { nextStep, previousStep } = useOnboarding();
  const [activeTab, setActiveTab] = useState<'companies' | 'contacts'>('companies');

  const handleComplete = (data: any[]) => {
    // Here you would save the imported data to the database
    console.log('Imported data:', data);
    nextStep();
    router.push('/onboarding/customize');
  };

  const handleBack = () => {
    previousStep();
    router.push('/onboarding/team');
  };

  const handleSkip = () => {
    nextStep();
    router.push('/onboarding/customize');
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
            <Upload className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Import Your Data
            </h1>
            <p className="text-gray-600 mt-1">
              Bring your existing contacts and companies into SponsorFlow
            </p>
          </div>
        </div>
      </div>

      {/* Import Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'companies' | 'contacts')}>
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="companies" className="flex items-center gap-2">
            <Database className="w-4 h-4" />
            Companies
          </TabsTrigger>
          <TabsTrigger value="contacts" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Contacts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="companies">
          <CSVImporter
            type="companies"
            onComplete={handleComplete}
            onBack={handleBack}
          />
        </TabsContent>

        <TabsContent value="contacts">
          <CSVImporter
            type="contacts"
            onComplete={handleComplete}
            onBack={handleBack}
          />
        </TabsContent>
      </Tabs>

      {/* Skip option */}
      <div className="mt-6 text-center">
        <Button variant="ghost" onClick={handleSkip}>
          Skip for now
        </Button>
      </div>
    </div>
  );
}

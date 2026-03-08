'use client';

import { useRouter } from 'next/navigation';
import { useTemplates } from '@/hooks/use-templates';
import { TemplateForm } from '@/components/templates/template-form';
import { TemplateFormData } from '@/types/email';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NewTemplatePage() {
  const router = useRouter();
  const { createTemplate } = useTemplates();

  const handleSubmit = (data: TemplateFormData) => {
    try {
      const newTemplate = createTemplate(data);
      router.push('/templates');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to create template');
    }
  };

  const handleCancel = () => {
    router.push('/templates');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push('/templates')}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Templates
        </Button>
      </div>

      <div>
        <h1 className="text-3xl font-bold text-gray-900">Create New Template</h1>
        <p className="text-gray-600 mt-1">
          Create a reusable email template with merge fields for personalization
        </p>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <TemplateForm
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          submitLabel="Create Template"
        />
      </div>
    </div>
  );
}

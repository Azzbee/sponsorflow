'use client';

import { useRouter, useParams } from 'next/navigation';
import { useTemplates } from '@/hooks/use-templates';
import { TemplateForm } from '@/components/templates/template-form';
import { TemplateFormData } from '@/types/email';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';

export default function TemplateDetailPage() {
  const router = useRouter();
  const params = useParams();
  const templateId = params.id as string;
  const { getTemplate, updateTemplate } = useTemplates();

  const [template, setTemplate] = useState(() => getTemplate(templateId));

  useEffect(() => {
    const t = getTemplate(templateId);
    setTemplate(t);
  }, [templateId, getTemplate]);

  const handleSubmit = (data: TemplateFormData) => {
    try {
      updateTemplate(templateId, data);
      router.push('/templates');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to update template');
    }
  };

  const handleCancel = () => {
    router.push('/templates');
  };

  if (!template) {
    return (
      <div className="space-y-6">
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

        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-lg font-semibold text-red-900 mb-1">
                Template Not Found
              </h3>
              <p className="text-red-700">
                The template you are looking for does not exist or has been deleted.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
        <h1 className="text-3xl font-bold text-gray-900">Edit Template</h1>
        <p className="text-gray-600 mt-1">
          {template.is_default ? (
            <span className="text-amber-600">
              This is a default template. Changes will create a modified version.
            </span>
          ) : (
            'Update your email template'
          )}
        </p>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <TemplateForm
          initialData={{
            name: template.name,
            subject: template.subject,
            body: template.body,
            category: template.category,
          }}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          submitLabel="Save Changes"
        />
      </div>
    </div>
  );
}

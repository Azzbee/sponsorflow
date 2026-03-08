'use client';

import { useRouter } from 'next/navigation';
import { useTemplates } from '@/hooks/use-templates';
import { TemplateList } from '@/components/templates/template-list';
import { Button } from '@/components/ui/button';
import { Plus, FileText, Download, RotateCcw } from 'lucide-react';
import { EmailTemplate } from '@/types/email';
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function TemplatesPage() {
  const router = useRouter();
  const {
    templates,
    loading,
    deleteTemplate,
    duplicateTemplate,
  } = useTemplates();

  const [showResetDialog, setShowResetDialog] = useState(false);

  const handleEdit = (template: EmailTemplate) => {
    router.push(`/templates/${template.id}`);
  };

  const handleDelete = (templateId: string) => {
    try {
      deleteTemplate(templateId);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to delete template');
    }
  };

  const handleDuplicate = async (template: EmailTemplate) => {
    try {
      const newTemplate = await duplicateTemplate(template.id);
      router.push(`/templates/${newTemplate.id}`);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to duplicate template');
    }
  };

  const handleUse = (template: EmailTemplate) => {
    // This will be implemented when we add the email sending feature
    router.push(`/pipeline?template=${template.id}`);
  };

  const handleReset = () => {
    // TODO: Implement reset to defaults functionality
    console.log('Reset to defaults not yet implemented');
    setShowResetDialog(false);
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(templates, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sponsorflow-templates-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading templates...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Email Templates</h1>
          <p className="text-gray-600 mt-1">
            Create and manage reusable email templates with merge fields
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" onClick={() => setShowResetDialog(true)}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset to Defaults
          </Button>
          <Button onClick={() => router.push('/templates/new')}>
            <Plus className="w-4 h-4 mr-2" />
            New Template
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 rounded-lg p-3">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{templates.length}</p>
              <p className="text-sm text-gray-600">Total Templates</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="bg-green-100 rounded-lg p-3">
              <FileText className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {templates.filter((t) => t.is_default).length}
              </p>
              <p className="text-sm text-gray-600">Default Templates</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="bg-purple-100 rounded-lg p-3">
              <FileText className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {templates.filter((t) => !t.is_default).length}
              </p>
              <p className="text-sm text-gray-600">Custom Templates</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="bg-orange-100 rounded-lg p-3">
              <FileText className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {templates.reduce((sum, t) => sum + t.usage_count, 0)}
              </p>
              <p className="text-sm text-gray-600">Total Uses</p>
            </div>
          </div>
        </div>
      </div>

      {/* Template List */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <TemplateList
          templates={templates}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onDuplicate={handleDuplicate}
          onUse={handleUse}
        />
      </div>

      {/* Reset Confirmation Dialog */}
      <Dialog open={showResetDialog} onOpenChange={setShowResetDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset to Default Templates?</DialogTitle>
            <DialogDescription>
              This will remove all custom templates and restore the default templates.
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-end gap-3 mt-6">
            <Button variant="outline" onClick={() => setShowResetDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleReset}>
              Reset Templates
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

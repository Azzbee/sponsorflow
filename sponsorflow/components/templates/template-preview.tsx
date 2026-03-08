'use client';

import { useState } from 'react';
import { Eye, Code } from 'lucide-react';
import { replaceMergeFields, extractMergeFields } from '@/lib/merge-fields';
import { MergeFieldData } from '@/types/email';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface TemplatePreviewProps {
  subject: string;
  body: string;
}

export function TemplatePreview({ subject, body }: TemplatePreviewProps) {
  const [showRaw, setShowRaw] = useState(false);

  // Extract merge fields from template
  const subjectFields = extractMergeFields(subject);
  const bodyFields = extractMergeFields(body);
  const allFields = Array.from(new Set([...subjectFields, ...bodyFields]));

  // Sample data for preview
  const [previewData, setPreviewData] = useState<MergeFieldData>({
    company_name: 'Acme Corporation',
    contact_name: 'John Doe',
    contact_first_name: 'John',
    organization_name: 'Tech Conference 2025',
    sender_name: 'Jane Smith',
    sender_role: 'Sponsorship Manager',
    amount: '$5,000',
    event_name: 'Annual Tech Summit',
    deadline: 'December 31, 2025',
  });

  const previewSubject = replaceMergeFields(subject, previewData);
  const previewBody = replaceMergeFields(body, previewData);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Preview</h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowRaw(!showRaw)}
          className="gap-2"
        >
          {showRaw ? (
            <>
              <Eye className="w-4 h-4" />
              Preview
            </>
          ) : (
            <>
              <Code className="w-4 h-4" />
              Raw
            </>
          )}
        </Button>
      </div>

      {allFields.length > 0 && !showRaw && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <p className="text-xs font-medium text-gray-700 mb-3">
            Sample Data (for preview only):
          </p>
          <div className="grid grid-cols-2 gap-3">
            {allFields.map((field) => (
              <div key={field}>
                <Label htmlFor={`preview-${field}`} className="text-xs">
                  {field.replace(/_/g, ' ')}
                </Label>
                <Input
                  id={`preview-${field}`}
                  value={previewData[field as keyof MergeFieldData] || ''}
                  onChange={(e) =>
                    setPreviewData({
                      ...previewData,
                      [field]: e.target.value,
                    })
                  }
                  className="h-8 text-xs mt-1"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="border border-gray-200 rounded-lg overflow-hidden">
        {/* Email Preview */}
        <div className="bg-white">
          {/* Email Header */}
          <div className="bg-gray-50 border-b border-gray-200 px-4 py-3">
            <div className="text-xs text-gray-500 mb-1">Subject:</div>
            <div className="font-medium text-sm">
              {showRaw ? subject : previewSubject || '(No subject)'}
            </div>
          </div>

          {/* Email Body */}
          <div className="p-4">
            <div className="whitespace-pre-wrap text-sm text-gray-900">
              {showRaw ? body : previewBody || '(No content)'}
            </div>
          </div>
        </div>
      </div>

      {allFields.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
          <p className="text-xs text-amber-800">
            <strong>Merge fields detected:</strong> {allFields.join(', ')}
            <br />
            <span className="text-amber-700">
              These will be replaced with actual data when sending emails.
            </span>
          </p>
        </div>
      )}
    </div>
  );
}

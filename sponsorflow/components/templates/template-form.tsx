'use client';

import { useState, useRef } from 'react';
import { TemplateCategory, TemplateFormData } from '@/types/email';
import { validateMergeFields } from '@/lib/merge-fields';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MergeFieldHelper } from './merge-field-helper';
import { TemplatePreview } from './template-preview';
import { AlertCircle } from 'lucide-react';

interface TemplateFormProps {
  initialData?: Partial<TemplateFormData>;
  onSubmit: (data: TemplateFormData) => void;
  onCancel?: () => void;
  submitLabel?: string;
}

export function TemplateForm({
  initialData,
  onSubmit,
  onCancel,
  submitLabel = 'Save Template',
}: TemplateFormProps) {
  const [formData, setFormData] = useState<TemplateFormData>({
    name: initialData?.name || '',
    subject: initialData?.subject || '',
    body: initialData?.body || '',
    category: initialData?.category || TemplateCategory.CUSTOM,
  });

  const [errors, setErrors] = useState<string[]>([]);
  const subjectInputRef = useRef<HTMLInputElement>(null);
  const bodyTextareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate merge fields
    const subjectErrors = validateMergeFields(formData.subject);
    const bodyErrors = validateMergeFields(formData.body);
    const allErrors = [...subjectErrors, ...bodyErrors];

    if (allErrors.length > 0) {
      setErrors(allErrors);
      return;
    }

    setErrors([]);
    onSubmit(formData);
  };

  const insertMergeField = (field: string, target: 'subject' | 'body') => {
    if (target === 'subject' && subjectInputRef.current) {
      const input = subjectInputRef.current;
      const start = input.selectionStart || 0;
      const end = input.selectionEnd || 0;
      const newValue =
        formData.subject.substring(0, start) +
        field +
        formData.subject.substring(end);

      setFormData({ ...formData, subject: newValue });

      // Set cursor position after inserted field
      setTimeout(() => {
        input.focus();
        input.setSelectionRange(start + field.length, start + field.length);
      }, 0);
    } else if (target === 'body' && bodyTextareaRef.current) {
      const textarea = bodyTextareaRef.current;
      const start = textarea.selectionStart || 0;
      const end = textarea.selectionEnd || 0;
      const newValue =
        formData.body.substring(0, start) +
        field +
        formData.body.substring(end);

      setFormData({ ...formData, body: newValue });

      // Set cursor position after inserted field
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + field.length, start + field.length);
      }, 0);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Template Name */}
      <div>
        <Label htmlFor="name">Template Name</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g., Initial Outreach - Tech Companies"
          required
          className="mt-1"
        />
      </div>

      {/* Category */}
      <div>
        <Label htmlFor="category">Category</Label>
        <Select
          value={formData.category}
          onValueChange={(value) =>
            setFormData({ ...formData, category: value as TemplateCategory })
          }
        >
          <SelectTrigger className="mt-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={TemplateCategory.INITIAL_OUTREACH}>
              Initial Outreach
            </SelectItem>
            <SelectItem value={TemplateCategory.FOLLOW_UP}>
              Follow-up
            </SelectItem>
            <SelectItem value={TemplateCategory.MEETING_REQUEST}>
              Meeting Request
            </SelectItem>
            <SelectItem value={TemplateCategory.THANK_YOU}>
              Thank You
            </SelectItem>
            <SelectItem value={TemplateCategory.CUSTOM}>Custom</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Subject Line */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <Label htmlFor="subject">Subject Line</Label>
          <MergeFieldHelper onInsert={(field) => insertMergeField(field, 'subject')} />
        </div>
        <Input
          id="subject"
          ref={subjectInputRef}
          value={formData.subject}
          onChange={(e) =>
            setFormData({ ...formData, subject: e.target.value })
          }
          placeholder="e.g., Partnership Opportunity - {{event_name}}"
          required
          className="mt-1 font-mono text-sm"
        />
      </div>

      {/* Email Body */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <Label htmlFor="body">Email Body</Label>
          <MergeFieldHelper onInsert={(field) => insertMergeField(field, 'body')} />
        </div>
        <textarea
          id="body"
          ref={bodyTextareaRef}
          value={formData.body}
          onChange={(e) => setFormData({ ...formData, body: e.target.value })}
          placeholder="Write your email template here. Use {{merge_fields}} to insert dynamic content."
          required
          rows={12}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm resize-y"
        />
        <p className="text-xs text-gray-500 mt-1">
          Use merge fields like {'{{'} company_name {'}}'}  and {'{{'} contact_first_name {'}}'}  to personalize your emails.
        </p>
      </div>

      {/* Validation Errors */}
      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-red-800 mb-2">
                Invalid merge fields detected:
              </p>
              <ul className="text-sm text-red-700 space-y-1">
                {errors.map((error, index) => (
                  <li key={index}>• {error}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Preview */}
      <div className="border-t pt-6">
        <TemplatePreview subject={formData.subject} body={formData.body} />
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-6 border-t">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit">{submitLabel}</Button>
      </div>
    </form>
  );
}

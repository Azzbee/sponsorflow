'use client';

import { useState } from 'react';
import { Deal } from '@/types/pipeline';
import { EmailTemplate } from '@/types/email';
import { useTemplates } from '@/hooks/use-templates';
import { useMergeFields } from '@/hooks/use-merge-fields';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TemplateCard } from './template-card';
import { Mail, Send, ChevronRight, AlertCircle, Loader2, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

interface SendEmailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  deal: Deal;
}

export function SendEmailDialog({ open, onOpenChange, deal }: SendEmailDialogProps) {
  const { templates, incrementUsage } = useTemplates();
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [recipientEmail, setRecipientEmail] = useState('');
  const [step, setStep] = useState<'select' | 'preview'>('select');
  const [isSending, setIsSending] = useState(false);

  // Merge fields with deal data
  const { replace, checkMissingFields, mergeData } = useMergeFields({
    deal,
    senderName: 'Your Name', // TODO: Get from user profile
    senderRole: 'Sponsorship Manager', // TODO: Get from user profile
    organizationName: 'Your Organization', // TODO: Get from organization settings
    eventName: 'Your Event', // TODO: Get from organization settings
  });

  const handleSelectTemplate = (template: EmailTemplate) => {
    setSelectedTemplate(template);
    setStep('preview');
  };

  const handleSendEmail = async () => {
    if (!selectedTemplate || !recipientEmail) return;

    setIsSending(true);

    try {
      // Send email via API
      const response = await fetch('/api/email/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: recipientEmail,
          subject: selectedTemplate.subject,
          body: selectedTemplate.body,
          dealId: deal.id,
          templateId: selectedTemplate.id,
          mergeData,
        }),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to send email');
      }

      // Show success toast
      toast.success('Email sent successfully!', {
        description: `Email sent to ${recipientEmail}`,
        icon: <CheckCircle className="w-4 h-4" />,
      });

      // Increment template usage count
      incrementUsage(selectedTemplate.id);

      // Reset and close
      setSelectedTemplate(null);
      setRecipientEmail('');
      setStep('select');
      onOpenChange(false);
    } catch (error) {
      console.error('Error sending email:', error);
      toast.error('Failed to send email', {
        description: error instanceof Error ? error.message : 'Please try again later',
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleBack = () => {
    setStep('select');
    setSelectedTemplate(null);
  };

  const missingFields = selectedTemplate
    ? checkMissingFields(`${selectedTemplate.subject} ${selectedTemplate.body}`)
    : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Send Email to {deal.companyName}
          </DialogTitle>
          <DialogDescription>
            {step === 'select'
              ? 'Select a template to use for this email'
              : 'Review and send your email'}
          </DialogDescription>
        </DialogHeader>

        {step === 'select' ? (
          <div className="space-y-4">
            {/* Deal Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2">Deal Information</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-blue-700">Company:</span>{' '}
                  <span className="text-blue-900 font-medium">{deal.companyName}</span>
                </div>
                <div>
                  <span className="text-blue-700">Contact:</span>{' '}
                  <span className="text-blue-900 font-medium">{deal.contactPerson}</span>
                </div>
                <div>
                  <span className="text-blue-700">Amount:</span>{' '}
                  <span className="text-blue-900 font-medium">
                    {new Intl.NumberFormat('fr-FR', {
                      style: 'currency',
                      currency: 'EUR',
                      minimumFractionDigits: 0,
                    }).format(deal.amountAsked)}
                  </span>
                </div>
                <div>
                  <span className="text-blue-700">Stage:</span>{' '}
                  <span className="text-blue-900 font-medium">{deal.stage}</span>
                </div>
              </div>
            </div>

            {/* Template Selection */}
            <Tabs defaultValue="all" className="w-full">
              <TabsList>
                <TabsTrigger value="all">All Templates</TabsTrigger>
                <TabsTrigger value="initial_outreach">Initial Outreach</TabsTrigger>
                <TabsTrigger value="follow_up">Follow-up</TabsTrigger>
                <TabsTrigger value="meeting_request">Meeting Request</TabsTrigger>
                <TabsTrigger value="thank_you">Thank You</TabsTrigger>
              </TabsList>

              {['all', 'initial_outreach', 'follow_up', 'meeting_request', 'thank_you'].map(
                (category) => (
                  <TabsContent key={category} value={category} className="space-y-3">
                    {templates
                      .filter((t) => category === 'all' || t.category === category)
                      .map((template) => (
                        <div
                          key={template.id}
                          onClick={() => handleSelectTemplate(template)}
                          className="cursor-pointer"
                        >
                          <TemplateCard template={template} />
                        </div>
                      ))}
                    {templates.filter((t) => category === 'all' || t.category === category)
                      .length === 0 && (
                      <p className="text-center text-gray-500 py-8">
                        No templates in this category
                      </p>
                    )}
                  </TabsContent>
                )
              )}
            </Tabs>
          </div>
        ) : selectedTemplate ? (
          <div className="space-y-6">
            {/* Recipient Email */}
            <div>
              <Label htmlFor="recipient">Recipient Email</Label>
              <Input
                id="recipient"
                type="email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="contact@company.com"
                required
                className="mt-1"
              />
            </div>

            {/* Missing Fields Warning */}
            {missingFields.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-amber-900">
                      Some merge fields are missing data:
                    </p>
                    <p className="text-sm text-amber-700 mt-1">
                      {missingFields.join(', ')}
                    </p>
                    <p className="text-xs text-amber-600 mt-2">
                      Please update your profile or organization settings to provide this information.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Email Preview */}
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="bg-gray-50 border-b border-gray-200 px-4 py-3">
                <div className="text-xs text-gray-500 mb-1">Subject:</div>
                <div className="font-medium text-sm">{replace(selectedTemplate.subject)}</div>
              </div>
              <div className="p-4">
                <div className="whitespace-pre-wrap text-sm text-gray-900">
                  {replace(selectedTemplate.body)}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-4 border-t">
              <Button variant="outline" onClick={handleBack} disabled={isSending}>
                Back to Templates
              </Button>
              <Button onClick={handleSendEmail} disabled={!recipientEmail || isSending}>
                {isSending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send Email
                  </>
                )}
              </Button>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

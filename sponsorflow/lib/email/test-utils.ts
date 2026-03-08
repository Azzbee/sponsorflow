/**
 * Email testing utilities
 */

import { sendEmail } from './send';
import { replaceMergeFields } from '../merge-fields';
import { MergeFieldData } from '@/types/email';

export interface EmailTestResult {
  success: boolean;
  messageId?: string;
  error?: string;
  preview?: {
    subject: string;
    body: string;
  };
}

/**
 * Send a test email to verify configuration
 */
export async function sendTestEmail(
  to: string,
  options?: {
    subject?: string;
    body?: string;
  }
): Promise<EmailTestResult> {
  const subject = options?.subject || 'Test Email from SponsorFlow';
  const body = options?.body || `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 28px;">Test Email</h1>
        </div>

        <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
          <h2 style="color: #667eea; margin-top: 0;">Configuration Test Successful!</h2>

          <p>This is a test email from SponsorFlow to verify your email integration is working correctly.</p>

          <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
            <p style="margin: 0;"><strong>Status:</strong> Email integration is working</p>
            <p style="margin: 10px 0 0 0;"><strong>Sent at:</strong> ${new Date().toLocaleString()}</p>
          </div>

          <p>If you received this email, your Resend integration is configured correctly and you can start sending emails from SponsorFlow.</p>

          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center; color: #6b7280; font-size: 14px;">
            <p>This is an automated test message from SponsorFlow</p>
          </div>
        </div>
      </body>
    </html>
  `;

  const result = await sendEmail({
    to,
    subject,
    html: body,
    tags: [
      { name: 'source', value: 'sponsorflow' },
      { name: 'type', value: 'test' },
    ],
  });

  return {
    success: result.success,
    messageId: result.messageId,
    error: result.error,
    preview: {
      subject,
      body,
    },
  };
}

/**
 * Test email preview with merge fields
 */
export function testEmailPreview(
  subject: string,
  body: string,
  mergeData: MergeFieldData
): {
  original: { subject: string; body: string };
  preview: { subject: string; body: string };
} {
  const previewSubject = replaceMergeFields(subject, mergeData);
  const previewBody = replaceMergeFields(body, mergeData);

  return {
    original: { subject, body },
    preview: { subject: previewSubject, body: previewBody },
  };
}

/**
 * Validate email configuration
 */
export function validateEmailConfig(): {
  valid: boolean;
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check for API key
  if (!process.env.RESEND_API_KEY) {
    errors.push('RESEND_API_KEY is not set in environment variables');
  }

  // Check from email
  if (!process.env.FROM_EMAIL) {
    warnings.push('FROM_EMAIL is not set, will use default Resend address');
  } else {
    // Validate FROM_EMAIL format
    const fromEmail = process.env.FROM_EMAIL;
    if (!fromEmail.includes('@')) {
      errors.push('FROM_EMAIL is not a valid email format');
    }

    // Check if using test domain
    if (fromEmail.includes('onboarding@resend.dev')) {
      warnings.push('Using Resend test domain. Configure your own domain for production.');
    }
  }

  // Check reply-to
  if (!process.env.REPLY_TO_EMAIL) {
    warnings.push('REPLY_TO_EMAIL is not set');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Generate sample email data for testing
 */
export function generateSampleEmailData(): {
  to: string;
  subject: string;
  body: string;
  mergeData: MergeFieldData;
} {
  return {
    to: 'test@example.com',
    subject: 'Opportunité de partenariat - {{event_name}}',
    body: `Bonjour {{contact_first_name}},

Je m'appelle {{sender_name}}, {{sender_role}} pour {{organization_name}}.

Je vous contacte car {{company_name}} pourrait être un partenaire idéal pour notre prochain événement, {{event_name}}.

Nous avons identifié {{company_name}} comme un acteur clé dans votre secteur, et nous pensons qu'un partenariat pourrait apporter une grande valeur aux deux parties.

Notre package de sponsorship à {{amount}} offre une excellente visibilité pour nos sponsors.

Cordialement,
{{sender_name}}
{{sender_role}}
{{organization_name}}`,
    mergeData: {
      company_name: 'Acme Corp',
      contact_name: 'John Doe',
      contact_first_name: 'John',
      organization_name: 'TechConf',
      sender_name: 'Jane Smith',
      sender_role: 'Sponsorship Manager',
      amount: '€10,000',
      event_name: 'Tech Summit 2024',
    },
  };
}

/**
 * Benchmark email sending performance
 */
export async function benchmarkEmailSending(
  count: number = 10
): Promise<{
  totalTime: number;
  averageTime: number;
  successCount: number;
  failureCount: number;
  results: Array<{ success: boolean; time: number; error?: string }>;
}> {
  const results: Array<{ success: boolean; time: number; error?: string }> = [];
  const startTime = Date.now();

  for (let i = 0; i < count; i++) {
    const emailStartTime = Date.now();

    const result = await sendEmail({
      to: `test${i}@example.com`,
      subject: `Benchmark Test ${i + 1}`,
      html: `<p>This is benchmark test email ${i + 1}</p>`,
      tags: [
        { name: 'source', value: 'sponsorflow' },
        { name: 'type', value: 'benchmark' },
      ],
    });

    const emailTime = Date.now() - emailStartTime;

    results.push({
      success: result.success,
      time: emailTime,
      error: result.error,
    });

    // Small delay to respect rate limits
    if (i < count - 1) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  const totalTime = Date.now() - startTime;
  const successCount = results.filter(r => r.success).length;
  const failureCount = results.filter(r => !r.success).length;
  const averageTime = results.reduce((sum, r) => sum + r.time, 0) / results.length;

  return {
    totalTime,
    averageTime,
    successCount,
    failureCount,
    results,
  };
}

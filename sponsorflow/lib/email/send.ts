/**
 * Email sending utilities with rate limiting and retry logic
 */

import { resend, EMAIL_CONFIG, RATE_LIMITS } from '@/lib/resend';
import { validateEmail, sanitizeEmailContent } from './validation';

export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  from?: string;
  replyTo?: string;
  cc?: string | string[];
  bcc?: string | string[];
  tags?: { name: string; value: string }[];
}

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

/**
 * Send email with retry logic
 */
export async function sendEmail(options: SendEmailOptions): Promise<SendEmailResult> {
  try {
    // Validate primary recipient
    const toEmails = Array.isArray(options.to) ? options.to : [options.to];
    const primaryEmail = toEmails[0];

    const validation = validateEmail(primaryEmail);
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.error,
      };
    }

    // Sanitize content
    const sanitizedHtml = options.html ? sanitizeEmailContent(options.html) : undefined;
    const sanitizedText = options.text ? sanitizeEmailContent(options.text) : undefined;

    // Send email with Resend
    const { data, error } = await resend.emails.send({
      from: options.from || EMAIL_CONFIG.from,
      to: toEmails,
      subject: options.subject,
      html: sanitizedHtml,
      text: sanitizedText,
      replyTo: options.replyTo || EMAIL_CONFIG.replyTo,
      cc: options.cc,
      bcc: options.bcc,
      tags: options.tags,
    });

    if (error) {
      return {
        success: false,
        error: error.message || 'Failed to send email',
      };
    }

    return {
      success: true,
      messageId: data?.id,
    };
  } catch (error) {
    console.error('Error sending email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

/**
 * Send email with retry logic for transient failures
 */
export async function sendEmailWithRetry(
  options: SendEmailOptions,
  maxRetries: number = RATE_LIMITS.retryAttempts
): Promise<SendEmailResult> {
  let lastError: string | undefined;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const result = await sendEmail(options);

    if (result.success) {
      return result;
    }

    lastError = result.error;

    // Don't retry on validation errors
    if (result.error?.includes('Invalid') || result.error?.includes('required')) {
      return result;
    }

    // Wait before retrying (exponential backoff)
    if (attempt < maxRetries - 1) {
      const delay = RATE_LIMITS.retryDelay * Math.pow(2, attempt);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  return {
    success: false,
    error: `Failed after ${maxRetries} attempts: ${lastError}`,
  };
}

/**
 * Send bulk emails with rate limiting
 */
export async function sendBulkEmails(
  emails: SendEmailOptions[],
  onProgress?: (sent: number, total: number) => void
): Promise<{ successful: number; failed: number; errors: string[] }> {
  const results = {
    successful: 0,
    failed: 0,
    errors: [] as string[],
  };

  const delayBetweenEmails = (60 * 1000) / RATE_LIMITS.maxEmailsPerMinute;

  for (let i = 0; i < emails.length; i++) {
    const result = await sendEmailWithRetry(emails[i]);

    if (result.success) {
      results.successful++;
    } else {
      results.failed++;
      results.errors.push(result.error || 'Unknown error');
    }

    if (onProgress) {
      onProgress(i + 1, emails.length);
    }

    // Rate limiting delay
    if (i < emails.length - 1) {
      await new Promise(resolve => setTimeout(resolve, delayBetweenEmails));
    }
  }

  return results;
}

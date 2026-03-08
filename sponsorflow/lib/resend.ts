/**
 * Resend email service configuration
 */

import { Resend } from 'resend';

// Initialize Resend client with API key
const resendApiKey = process.env.RESEND_API_KEY;

if (!resendApiKey && process.env.NODE_ENV === 'production') {
  throw new Error('RESEND_API_KEY is not set in environment variables');
}

export const resend = new Resend(resendApiKey || '');

// Email configuration
export const EMAIL_CONFIG = {
  from: process.env.FROM_EMAIL || 'SponsorFlow <onboarding@resend.dev>',
  replyTo: process.env.REPLY_TO_EMAIL,
  defaultSubject: 'Message from SponsorFlow',
};

// Rate limiting configuration
export const RATE_LIMITS = {
  maxEmailsPerMinute: 10,
  maxEmailsPerHour: 100,
  retryAttempts: 3,
  retryDelay: 2000, // 2 seconds
};

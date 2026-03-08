/**
 * Onboarding email utilities
 * This module handles scheduling and sending onboarding emails
 */

import {
  getWelcomeEmail,
  getDay1TipsEmail,
  getDay3TipsEmail,
  getDay7CheckInEmail,
  getTeamInviteEmail,
} from './email-templates/onboarding';

// In a production environment, you would use a service like Resend, SendGrid, or AWS SES
// For now, we'll create a mock implementation

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text: string;
}

/**
 * Send an email (mock implementation)
 * In production, replace this with actual email service
 */
async function sendEmail(options: EmailOptions): Promise<boolean> {
  console.log('Sending email:', {
    to: options.to,
    subject: options.subject,
  });

  // In production, integrate with email service:
  /*
  const resend = new Resend(process.env.RESEND_API_KEY);

  await resend.emails.send({
    from: 'SponsorFlow <onboarding@sponsorflow.com>',
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text,
  });
  */

  return true;
}

/**
 * Schedule onboarding email sequence for a new user
 */
export async function scheduleOnboardingEmails(
  email: string,
  userName: string,
  organizationName: string
): Promise<void> {
  // Send welcome email immediately
  const welcomeEmail = getWelcomeEmail(userName, organizationName);
  await sendEmail({
    to: email,
    ...welcomeEmail,
  });

  // In production, schedule follow-up emails using a job queue (Bull, BullMQ, etc.)
  // For now, we'll just log the scheduled emails
  console.log('Scheduling onboarding email sequence for:', email);

  /*
  // Day 1: Quick Start Guide
  await scheduleEmail(email, getDay1TipsEmail(userName), 1);

  // Day 3: Tips for Success
  await scheduleEmail(email, getDay3TipsEmail(userName), 3);

  // Day 7: Check-in
  await scheduleEmail(email, getDay7CheckInEmail(userName), 7);
  */
}

/**
 * Send team invitation email
 */
export async function sendTeamInviteEmail(
  inviteEmail: string,
  inviterName: string,
  organizationName: string,
  inviteToken: string
): Promise<boolean> {
  const inviteLink = `${process.env.NEXT_PUBLIC_APP_URL}/invite/${inviteToken}`;
  const inviteEmail_template = getTeamInviteEmail(inviterName, organizationName, inviteLink);

  return await sendEmail({
    to: inviteEmail,
    ...inviteEmail_template,
  });
}

/**
 * Send Day 1 tips email manually (for testing or retry)
 */
export async function sendDay1Tips(email: string, userName: string): Promise<boolean> {
  const tipsEmail = getDay1TipsEmail(userName);
  return await sendEmail({
    to: email,
    ...tipsEmail,
  });
}

/**
 * Send Day 3 tips email manually (for testing or retry)
 */
export async function sendDay3Tips(email: string, userName: string): Promise<boolean> {
  const tipsEmail = getDay3TipsEmail(userName);
  return await sendEmail({
    to: email,
    ...tipsEmail,
  });
}

/**
 * Send Day 7 check-in email manually (for testing or retry)
 */
export async function sendDay7CheckIn(email: string, userName: string): Promise<boolean> {
  const checkInEmail = getDay7CheckInEmail(userName);
  return await sendEmail({
    to: email,
    ...checkInEmail,
  });
}

/**
 * Track email analytics
 */
export function trackEmailEvent(
  email: string,
  eventType: 'sent' | 'opened' | 'clicked' | 'bounced',
  emailType: string
): void {
  // In production, send to analytics service
  console.log('Email event:', {
    email,
    eventType,
    emailType,
    timestamp: new Date().toISOString(),
  });
}

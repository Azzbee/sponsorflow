/**
 * Email activity tracking utilities
 */

import { CreateActivityInput } from '@/types/activity';

/**
 * Create activity log for sent email
 */
export function createEmailActivity(
  dealId: string,
  emailTo: string,
  subject: string,
  body: string,
  messageId?: string
): CreateActivityInput {
  return {
    deal_id: dealId,
    type: 'email_sent',
    subject: subject,
    body: body,
    metadata: {
      email_to: emailTo,
      message_id: messageId,
      sent_at: new Date().toISOString(),
    },
  };
}

/**
 * Track email sent in activity log
 * Note: This would typically save to a database
 */
export async function trackEmailSent(
  dealId: string,
  emailTo: string,
  subject: string,
  body: string,
  messageId?: string
): Promise<void> {
  // Create activity input
  const activity = createEmailActivity(dealId, emailTo, subject, body, messageId);

  // In a real implementation, this would save to the database
  // For now, we'll just log it
  console.log('Email activity tracked:', activity);

  // TODO: Save to Supabase activities table
  // const { error } = await supabase.from('activities').insert(activity);
  // if (error) throw error;
}

/**
 * Handle email bounces and update contact status
 */
export async function handleEmailBounce(
  email: string,
  bounceType: 'hard' | 'soft' | 'complaint',
  reason?: string
): Promise<void> {
  console.log('Email bounce handled:', {
    email,
    bounceType,
    reason,
  });

  // TODO: Implement bounce handling
  // 1. Update contact status if hard bounce
  // 2. Log bounce in activities
  // 3. Notify user of bounce
  // 4. Add to suppression list if needed
}

/**
 * Log email open event
 */
export async function trackEmailOpen(
  messageId: string,
  openedAt: Date = new Date()
): Promise<void> {
  console.log('Email opened:', {
    messageId,
    openedAt,
  });

  // TODO: Update activity with open status
  // const { error } = await supabase
  //   .from('activities')
  //   .update({ opened_at: openedAt })
  //   .eq('metadata->message_id', messageId);
}

/**
 * Log email click event
 */
export async function trackEmailClick(
  messageId: string,
  linkUrl: string,
  clickedAt: Date = new Date()
): Promise<void> {
  console.log('Email link clicked:', {
    messageId,
    linkUrl,
    clickedAt,
  });

  // TODO: Track click events in database
}

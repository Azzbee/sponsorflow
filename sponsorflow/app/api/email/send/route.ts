/**
 * API Route: Send Email
 * POST /api/email/send
 */

import { NextRequest, NextResponse } from 'next/server';
import { sendEmailWithRetry } from '@/lib/email/send';
import { trackEmailSent } from '@/lib/email/activity';
import { replaceMergeFields } from '@/lib/merge-fields';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      to,
      subject,
      body: emailBody,
      from,
      replyTo,
      cc,
      bcc,
      dealId,
      templateId,
      mergeData,
    } = body;

    // Validate required fields
    if (!to || !subject || !emailBody) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: to, subject, body' },
        { status: 400 }
      );
    }

    // Replace merge fields if merge data provided
    let finalSubject = subject;
    let finalBody = emailBody;

    if (mergeData) {
      finalSubject = replaceMergeFields(subject, mergeData);
      finalBody = replaceMergeFields(emailBody, mergeData);
    }

    // Convert plain text body to HTML if needed
    const htmlBody = finalBody.includes('<')
      ? finalBody
      : finalBody.split('\n').map((line: string) => `<p>${line || '<br/>'}</p>`).join('');

    // Send email
    const result = await sendEmailWithRetry({
      to,
      subject: finalSubject,
      html: htmlBody,
      text: finalBody,
      from,
      replyTo,
      cc,
      bcc,
      tags: [
        { name: 'source', value: 'sponsorflow' },
        ...(templateId ? [{ name: 'template_id', value: templateId }] : []),
        ...(dealId ? [{ name: 'deal_id', value: dealId }] : []),
      ],
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    // Track email in activity log if deal ID provided
    if (dealId) {
      try {
        await trackEmailSent(dealId, to, finalSubject, finalBody, result.messageId);
      } catch (error) {
        console.error('Failed to track email activity:', error);
        // Don't fail the request if activity tracking fails
      }
    }

    return NextResponse.json({
      success: true,
      messageId: result.messageId,
      message: 'Email sent successfully',
    });
  } catch (error) {
    console.error('Error in email send route:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to send email',
      },
      { status: 500 }
    );
  }
}

/**
 * API Route: Send Test Email
 * POST /api/email/test
 */

import { NextRequest, NextResponse } from 'next/server';
import { sendEmail } from '@/lib/email/send';
import { replaceMergeFields } from '@/lib/merge-fields';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { to, subject, body: emailBody, mergeData } = body;

    if (!to) {
      return NextResponse.json(
        { success: false, error: 'Recipient email (to) is required' },
        { status: 400 }
      );
    }

    // Use defaults if not provided
    const finalSubject = subject || 'Test Email from SponsorFlow';
    const finalBody = emailBody || `
      <h2>Test Email</h2>
      <p>This is a test email from SponsorFlow.</p>
      <p>If you received this email, the email integration is working correctly!</p>
      <br/>
      <p>Sent at: ${new Date().toLocaleString()}</p>
    `;

    // Replace merge fields if data provided
    let processedSubject = finalSubject;
    let processedBody = finalBody;

    if (mergeData) {
      processedSubject = replaceMergeFields(finalSubject, mergeData);
      processedBody = replaceMergeFields(finalBody, mergeData);
    }

    // Send test email
    const result = await sendEmail({
      to,
      subject: processedSubject,
      html: processedBody,
      tags: [
        { name: 'source', value: 'sponsorflow' },
        { name: 'type', value: 'test' },
      ],
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      messageId: result.messageId,
      message: `Test email sent successfully to ${to}`,
    });
  } catch (error) {
    console.error('Error in test email route:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to send test email',
      },
      { status: 500 }
    );
  }
}

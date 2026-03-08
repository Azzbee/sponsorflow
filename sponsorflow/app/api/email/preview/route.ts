/**
 * API Route: Email Preview
 * POST /api/email/preview
 */

import { NextRequest, NextResponse } from 'next/server';
import { replaceMergeFields, extractMergeFields, validateMergeFields } from '@/lib/merge-fields';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { subject, body: emailBody, mergeData } = body;

    if (!subject || !emailBody) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: subject, body' },
        { status: 400 }
      );
    }

    // Extract all merge fields
    const subjectFields = extractMergeFields(subject);
    const bodyFields = extractMergeFields(emailBody);
    const allFields = [...new Set([...subjectFields, ...bodyFields])];

    // Validate merge fields
    const invalidFields = validateMergeFields(`${subject} ${emailBody}`);

    // Replace merge fields with provided data
    const previewSubject = mergeData ? replaceMergeFields(subject, mergeData) : subject;
    const previewBody = mergeData ? replaceMergeFields(emailBody, mergeData) : emailBody;

    // Check for missing data
    const missingData: string[] = [];
    if (mergeData) {
      allFields.forEach(field => {
        if (!mergeData[field]) {
          missingData.push(field);
        }
      });
    }

    return NextResponse.json({
      success: true,
      preview: {
        subject: previewSubject,
        body: previewBody,
      },
      fields: {
        all: allFields,
        invalid: invalidFields,
        missing: missingData,
      },
    });
  } catch (error) {
    console.error('Error in email preview route:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to generate preview',
      },
      { status: 500 }
    );
  }
}

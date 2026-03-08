/**
 * Merge field utilities for email templates
 */

import { MergeField, MergeFieldData } from '@/types/email';

/**
 * Available merge fields for email templates
 */
export const AVAILABLE_MERGE_FIELDS: MergeField[] = [
  {
    field: 'company_name',
    description: 'The name of the sponsor company',
    example: 'Acme Corporation',
  },
  {
    field: 'contact_name',
    description: 'Full name of the contact person',
    example: 'John Doe',
  },
  {
    field: 'contact_first_name',
    description: 'First name of the contact person',
    example: 'John',
  },
  {
    field: 'organization_name',
    description: 'Your organization name',
    example: 'Tech Conference 2025',
  },
  {
    field: 'sender_name',
    description: 'Name of the person sending the email',
    example: 'Jane Smith',
  },
  {
    field: 'sender_role',
    description: 'Role/title of the sender',
    example: 'Sponsorship Manager',
  },
  {
    field: 'amount',
    description: 'Sponsorship amount',
    example: '$5,000',
  },
  {
    field: 'event_name',
    description: 'Name of the event',
    example: 'Annual Tech Summit',
  },
  {
    field: 'deadline',
    description: 'Deadline or date',
    example: 'December 31, 2025',
  },
];

/**
 * Replace merge fields in text with actual data
 * Supports {{field_name}} syntax
 */
export function replaceMergeFields(
  text: string,
  data: MergeFieldData
): string {
  let result = text;

  // Replace each merge field
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      // Match {{field_name}} with optional spaces
      const regex = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, 'g');
      result = result.replace(regex, value);
    }
  });

  return result;
}

/**
 * Validate merge field syntax in template
 * Returns array of errors if any
 */
export function validateMergeFields(text: string): string[] {
  const errors: string[] = [];

  // Find all merge fields in the text
  const mergeFieldPattern = /\{\{([^}]+)\}\}/g;
  const matches = text.matchAll(mergeFieldPattern);

  const validFields = AVAILABLE_MERGE_FIELDS.map(f => f.field);

  for (const match of matches) {
    const fieldName = match[1].trim();

    if (!validFields.includes(fieldName)) {
      errors.push(`Unknown merge field: {{${fieldName}}}`);
    }
  }

  return errors;
}

/**
 * Extract all merge fields used in a template
 */
export function extractMergeFields(text: string): string[] {
  const fields: string[] = [];
  const mergeFieldPattern = /\{\{([^}]+)\}\}/g;
  const matches = text.matchAll(mergeFieldPattern);

  for (const match of matches) {
    const fieldName = match[1].trim();
    if (!fields.includes(fieldName)) {
      fields.push(fieldName);
    }
  }

  return fields;
}

/**
 * Get merge field by name
 */
export function getMergeField(fieldName: string): MergeField | undefined {
  return AVAILABLE_MERGE_FIELDS.find(f => f.field === fieldName);
}

/**
 * Check if text contains any merge fields
 */
export function hasMergeFields(text: string): boolean {
  return /\{\{[^}]+\}\}/.test(text);
}

/**
 * Get category label for display
 */
export function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    initial_outreach: 'Initial Outreach',
    follow_up: 'Follow-up',
    meeting_request: 'Meeting Request',
    thank_you: 'Thank You',
    custom: 'Custom',
  };

  return labels[category] || category;
}

/**
 * Get category color for badges
 */
export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    initial_outreach: 'bg-blue-100 text-blue-800',
    follow_up: 'bg-yellow-100 text-yellow-800',
    meeting_request: 'bg-purple-100 text-purple-800',
    thank_you: 'bg-green-100 text-green-800',
    custom: 'bg-gray-100 text-gray-800',
  };

  return colors[category] || colors.custom;
}

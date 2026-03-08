'use client';

import { useMemo } from 'react';
import { Deal } from '@/types/pipeline';
import { MergeFieldData } from '@/types/email';
import { replaceMergeFields, extractMergeFields, validateMergeFields } from '@/lib/merge-fields';

interface UseMergeFieldsOptions {
  deal?: Deal;
  senderName?: string;
  senderRole?: string;
  organizationName?: string;
  eventName?: string;
}

/**
 * Hook for working with merge fields
 */
export function useMergeFields(options: UseMergeFieldsOptions = {}) {
  const { deal, senderName, senderRole, organizationName, eventName } = options;

  // Build merge field data from deal and options
  const mergeData: MergeFieldData = useMemo(() => {
    const data: MergeFieldData = {
      organization_name: organizationName,
      sender_name: senderName,
      sender_role: senderRole,
      event_name: eventName,
    };

    if (deal) {
      data.company_name = deal.companyName;
      data.contact_name = deal.contactPerson;

      // Extract first name from full name
      const nameParts = deal.contactPerson.split(' ');
      data.contact_first_name = nameParts[0];

      // Format amount
      data.amount = new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(deal.amountAsked);
    }

    return data;
  }, [deal, senderName, senderRole, organizationName, eventName]);

  // Replace merge fields in text
  const replace = (text: string): string => {
    return replaceMergeFields(text, mergeData);
  };

  // Extract merge fields from text
  const extract = (text: string): string[] => {
    return extractMergeFields(text);
  };

  // Validate merge fields in text
  const validate = (text: string): string[] => {
    return validateMergeFields(text);
  };

  // Check if all required fields are available
  const checkMissingFields = (text: string): string[] => {
    const fields = extractMergeFields(text);
    const missing: string[] = [];

    fields.forEach((field) => {
      if (!mergeData[field as keyof MergeFieldData]) {
        missing.push(field);
      }
    });

    return missing;
  };

  return {
    mergeData,
    replace,
    extract,
    validate,
    checkMissingFields,
  };
}

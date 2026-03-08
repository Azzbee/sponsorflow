/**
 * Email template types for SponsorFlow
 */

export enum TemplateCategory {
  INITIAL_OUTREACH = 'initial_outreach',
  FOLLOW_UP = 'follow_up',
  MEETING_REQUEST = 'meeting_request',
  THANK_YOU = 'thank_you',
  CUSTOM = 'custom',
}

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  category: TemplateCategory;
  is_default: boolean;
  usage_count: number;
  created_at: Date;
  updated_at: Date;
  user_id?: string;
}

export interface MergeField {
  field: string;
  description: string;
  example: string;
}

export interface TemplateFormData {
  name: string;
  subject: string;
  body: string;
  category: TemplateCategory;
}

export interface MergeFieldData {
  company_name?: string;
  contact_name?: string;
  contact_first_name?: string;
  organization_name?: string;
  sender_name?: string;
  sender_role?: string;
  amount?: string;
  event_name?: string;
  deadline?: string;
}

export interface EmailDraft {
  to: string;
  subject: string;
  body: string;
  template_id?: string;
  deal_id?: string;
}

/**
 * Activity type definitions for SponsorFlow
 */

export type ActivityType =
  | 'email_sent'
  | 'email_received'
  | 'call'
  | 'meeting'
  | 'note'
  | 'stage_change';

export interface Activity {
  id: string;
  deal_id: string;
  type: ActivityType;
  subject: string;
  body: string;
  metadata?: {
    duration?: number; // for calls/meetings in minutes
    attendees?: string[];
    from_stage?: string;
    to_stage?: string;
    email_to?: string;
    email_from?: string;
    call_outcome?: string;
    meeting_location?: string;
    [key: string]: any;
  };
  created_at: Date;
  user: {
    id: string;
    name: string;
    avatar?: string;
  };
}

export interface CreateActivityInput {
  deal_id: string;
  type: ActivityType;
  subject: string;
  body: string;
  metadata?: Activity['metadata'];
}

export interface ActivityFilters {
  deal_id?: string;
  type?: ActivityType;
  start_date?: Date;
  end_date?: Date;
  user_id?: string;
}

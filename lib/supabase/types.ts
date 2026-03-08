/**
 * SponsorFlow Database Types
 *
 * TypeScript type definitions for the Supabase database schema.
 * These types should be kept in sync with the database schema.
 *
 * Generated types can be created using:
 * npx supabase gen types typescript --project-id <project-id> > lib/supabase/types.ts
 */

// ============================================================================
// ENUMS
// ============================================================================

export type OrganizationType =
  | 'mun'
  | 'bde'
  | 'bda'
  | 'junior_enterprise'
  | 'other';

export type UserRole =
  | 'owner'
  | 'admin'
  | 'member';

export type DealStage =
  | 'identified'
  | 'contacted'
  | 'meeting'
  | 'negotiation'
  | 'committed'
  | 'paid'
  | 'lost';

export type ActivityType =
  | 'email_sent'
  | 'email_received'
  | 'call'
  | 'meeting'
  | 'note'
  | 'stage_change';

export type SubscriptionStatus =
  | 'trial'
  | 'active'
  | 'cancelled'
  | 'past_due';

export type Priority =
  | 'low'
  | 'medium'
  | 'high'
  | 'critical';

export type CallOutcome =
  | 'successful'
  | 'voicemail'
  | 'no_answer'
  | 'rescheduled';

export type AuditAction =
  | 'INSERT'
  | 'UPDATE'
  | 'DELETE';

// ============================================================================
// DATABASE TABLES
// ============================================================================

export interface Organization {
  id: string;
  name: string;
  type: OrganizationType;
  description: string | null;
  logo_url: string | null;
  website: string | null;
  subscription_status: SubscriptionStatus;
  subscription_started_at: string | null;
  subscription_ends_at: string | null;
  trial_ends_at: string | null;
  settings: Record<string, any>;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  auth_id: string | null;
  phone: string | null;
  position: string | null;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface Membership {
  id: string;
  user_id: string;
  organization_id: string;
  role: UserRole;
  permissions: Record<string, any>;
  invited_by: string | null;
  invitation_accepted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Company {
  id: string;
  organization_id: string;
  name: string;
  industry: string | null;
  website: string | null;
  logo_url: string | null;
  description: string | null;
  phone: string | null;
  email: string | null;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country: string | null;
  employee_count: number | null;
  annual_revenue: number | null;
  custom_fields: Record<string, any>;
  first_contact_date: string | null;
  last_contact_date: string | null;
  relationship_score: number | null;
  tags: string[];
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface Contact {
  id: string;
  organization_id: string;
  company_id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  mobile: string | null;
  job_title: string | null;
  department: string | null;
  is_primary: boolean;
  decision_maker: boolean;
  linkedin_url: string | null;
  custom_fields: Record<string, any>;
  notes: string | null;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface Deal {
  id: string;
  organization_id: string;
  company_id: string;
  title: string;
  description: string | null;
  stage: DealStage;
  amount: number | null;
  currency: string;
  expected_close_date: string | null;
  actual_close_date: string | null;
  probability: number;
  priority: Priority;
  owner_id: string | null;
  custom_fields: Record<string, any>;
  tags: string[];
  stage_history: StageHistoryEntry[];
  lost_reason: string | null;
  lost_date: string | null;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface Activity {
  id: string;
  organization_id: string;
  deal_id: string | null;
  company_id: string | null;
  contact_id: string | null;
  type: ActivityType;
  title: string;
  description: string | null;
  activity_date: string;
  duration_minutes: number | null;
  email_subject: string | null;
  email_body: string | null;
  email_from: string | null;
  email_to: string[] | null;
  email_cc: string[] | null;
  outcome: CallOutcome | null;
  attachments: Attachment[];
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Reminder {
  id: string;
  organization_id: string;
  deal_id: string | null;
  company_id: string | null;
  title: string;
  description: string | null;
  due_date: string;
  assigned_to: string;
  completed: boolean;
  completed_at: string | null;
  completed_by: string | null;
  priority: Priority;
  send_notification: boolean;
  notification_sent: boolean;
  notification_sent_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface EmailTemplate {
  id: string;
  organization_id: string | null;
  name: string;
  subject: string;
  body: string;
  category: string | null;
  is_default: boolean;
  is_global: boolean;
  variables: string[];
  usage_count: number;
  last_used_at: string | null;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface AuditLog {
  id: string;
  organization_id: string | null;
  table_name: string;
  record_id: string;
  action: AuditAction;
  old_values: Record<string, any> | null;
  new_values: Record<string, any> | null;
  changed_fields: string[] | null;
  user_id: string | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

// ============================================================================
// HELPER TYPES
// ============================================================================

export interface StageHistoryEntry {
  from_stage: DealStage;
  to_stage: DealStage;
  changed_at: string;
  changed_by: string | null;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  size: number;
  type: string;
}

// ============================================================================
// RELATIONSHIP TYPES (with joined data)
// ============================================================================

export interface DealWithRelations extends Deal {
  company?: Company;
  owner?: User;
  activities?: Activity[];
  reminders?: Reminder[];
}

export interface CompanyWithRelations extends Company {
  contacts?: Contact[];
  deals?: Deal[];
  primary_contact?: Contact;
}

export interface ActivityWithRelations extends Activity {
  deal?: Deal;
  company?: Company;
  contact?: Contact;
  created_by_user?: User;
}

export interface MembershipWithRelations extends Membership {
  user?: User;
  organization?: Organization;
  invited_by_user?: User;
}

export interface ReminderWithRelations extends Reminder {
  deal?: Deal;
  company?: Company;
  assigned_to_user?: User;
  created_by_user?: User;
}

// ============================================================================
// INSERT TYPES (for creating new records)
// ============================================================================

export type OrganizationInsert = Omit<Organization, 'id' | 'created_at' | 'updated_at'>;
export type UserInsert = Omit<User, 'id' | 'created_at' | 'updated_at'>;
export type MembershipInsert = Omit<Membership, 'id' | 'created_at' | 'updated_at'>;
export type CompanyInsert = Omit<Company, 'id' | 'created_at' | 'updated_at'>;
export type ContactInsert = Omit<Contact, 'id' | 'created_at' | 'updated_at'>;
export type DealInsert = Omit<Deal, 'id' | 'created_at' | 'updated_at' | 'stage_history'>;
export type ActivityInsert = Omit<Activity, 'id' | 'created_at' | 'updated_at'>;
export type ReminderInsert = Omit<Reminder, 'id' | 'created_at' | 'updated_at'>;
export type EmailTemplateInsert = Omit<EmailTemplate, 'id' | 'created_at' | 'updated_at' | 'usage_count'>;

// ============================================================================
// UPDATE TYPES (for updating existing records)
// ============================================================================

export type OrganizationUpdate = Partial<Omit<Organization, 'id' | 'created_at' | 'updated_at'>>;
export type UserUpdate = Partial<Omit<User, 'id' | 'created_at' | 'updated_at'>>;
export type MembershipUpdate = Partial<Omit<Membership, 'id' | 'created_at' | 'updated_at'>>;
export type CompanyUpdate = Partial<Omit<Company, 'id' | 'created_at' | 'updated_at'>>;
export type ContactUpdate = Partial<Omit<Contact, 'id' | 'created_at' | 'updated_at'>>;
export type DealUpdate = Partial<Omit<Deal, 'id' | 'created_at' | 'updated_at'>>;
export type ActivityUpdate = Partial<Omit<Activity, 'id' | 'created_at' | 'updated_at'>>;
export type ReminderUpdate = Partial<Omit<Reminder, 'id' | 'created_at' | 'updated_at'>>;
export type EmailTemplateUpdate = Partial<Omit<EmailTemplate, 'id' | 'created_at' | 'updated_at'>>;

// ============================================================================
// QUERY FILTER TYPES
// ============================================================================

export interface DealFilters {
  stage?: DealStage | DealStage[];
  priority?: Priority | Priority[];
  owner_id?: string;
  company_id?: string;
  tags?: string[];
  min_amount?: number;
  max_amount?: number;
  expected_close_before?: string;
  expected_close_after?: string;
}

export interface CompanyFilters {
  industry?: string | string[];
  tags?: string[];
  has_active_deals?: boolean;
  last_contact_before?: string;
  last_contact_after?: string;
  min_relationship_score?: number;
}

export interface ActivityFilters {
  type?: ActivityType | ActivityType[];
  deal_id?: string;
  company_id?: string;
  contact_id?: string;
  created_by?: string;
  date_from?: string;
  date_to?: string;
}

export interface ReminderFilters {
  assigned_to?: string;
  completed?: boolean;
  priority?: Priority | Priority[];
  due_before?: string;
  due_after?: string;
  deal_id?: string;
  company_id?: string;
}

// ============================================================================
// FUNCTION RETURN TYPES
// ============================================================================

export interface PipelineMetrics {
  stage: DealStage;
  deal_count: number;
  total_value: number;
  avg_value: number;
}

export interface UpcomingReminder {
  id: string;
  title: string;
  description: string | null;
  due_date: string;
  priority: Priority;
  deal_title: string | null;
  company_name: string | null;
}

export interface DealTimelineEntry {
  id: string;
  type: ActivityType;
  title: string;
  description: string | null;
  activity_date: string;
  created_by_name: string | null;
}

// ============================================================================
// STATISTICS AND ANALYTICS TYPES
// ============================================================================

export interface DealStatistics {
  total_deals: number;
  total_value: number;
  avg_deal_size: number;
  win_rate: number;
  avg_days_to_close: number;
  by_stage: Record<DealStage, number>;
  by_priority: Record<Priority, number>;
}

export interface ActivityStatistics {
  total_activities: number;
  by_type: Record<ActivityType, number>;
  avg_per_deal: number;
  recent_activity_count: number;
}

export interface OrganizationStatistics {
  total_companies: number;
  total_contacts: number;
  total_deals: number;
  total_activities: number;
  active_members: number;
  pipeline_value: number;
}

// ============================================================================
// DASHBOARD TYPES
// ============================================================================

export interface DashboardData {
  organization: Organization;
  statistics: OrganizationStatistics;
  pipeline_metrics: PipelineMetrics[];
  upcoming_reminders: UpcomingReminder[];
  recent_activities: ActivityWithRelations[];
  top_deals: DealWithRelations[];
}

// ============================================================================
// SUPABASE DATABASE TYPE (for type-safe queries)
// ============================================================================

export interface Database {
  public: {
    Tables: {
      organizations: {
        Row: Organization;
        Insert: OrganizationInsert;
        Update: OrganizationUpdate;
      };
      users: {
        Row: User;
        Insert: UserInsert;
        Update: UserUpdate;
      };
      memberships: {
        Row: Membership;
        Insert: MembershipInsert;
        Update: MembershipUpdate;
      };
      companies: {
        Row: Company;
        Insert: CompanyInsert;
        Update: CompanyUpdate;
      };
      contacts: {
        Row: Contact;
        Insert: ContactInsert;
        Update: ContactUpdate;
      };
      deals: {
        Row: Deal;
        Insert: DealInsert;
        Update: DealUpdate;
      };
      activities: {
        Row: Activity;
        Insert: ActivityInsert;
        Update: ActivityUpdate;
      };
      reminders: {
        Row: Reminder;
        Insert: ReminderInsert;
        Update: ReminderUpdate;
      };
      email_templates: {
        Row: EmailTemplate;
        Insert: EmailTemplateInsert;
        Update: EmailTemplateUpdate;
      };
      audit_logs: {
        Row: AuditLog;
        Insert: Omit<AuditLog, 'id' | 'created_at'>;
        Update: never; // Audit logs should never be updated
      };
    };
    Functions: {
      get_pipeline_metrics: {
        Args: { org_id: string };
        Returns: PipelineMetrics[];
      };
      get_upcoming_reminders: {
        Args: { user_auth_id: string; days_ahead?: number };
        Returns: UpcomingReminder[];
      };
      get_deal_timeline: {
        Args: { deal_uuid: string };
        Returns: DealTimelineEntry[];
      };
      get_user_organization_ids: {
        Args: { user_auth_id: string };
        Returns: { organization_id: string }[];
      };
    };
  };
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

export type TableName = keyof Database['public']['Tables'];
export type TableRow<T extends TableName> = Database['public']['Tables'][T]['Row'];
export type TableInsert<T extends TableName> = Database['public']['Tables'][T]['Insert'];
export type TableUpdate<T extends TableName> = Database['public']['Tables'][T]['Update'];

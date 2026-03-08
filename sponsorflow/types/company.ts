export enum CompanySize {
  STARTUP = 'startup',
  SME = 'sme',
  ENTERPRISE = 'enterprise',
}

export interface Company {
  id: string;
  name: string;
  website?: string;
  industry?: string;
  size?: CompanySize;
  location?: string;
  description?: string;
  notes?: string;
  logoUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Contact {
  id: string;
  companyId: string;
  name: string;
  email: string;
  phone?: string;
  jobTitle?: string;
  linkedinUrl?: string;
  isPrimary: boolean;
  avatarUrl?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CompanyWithContacts extends Company {
  contacts: Contact[];
  dealCount?: number;
  totalValue?: number;
}

export interface CompanyFilters {
  searchQuery?: string;
  industry?: string;
  size?: CompanySize;
  sortBy?: 'name' | 'createdAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
}

export interface CompanyRelationship {
  assigned_to?: string;
  assigned_to_name?: string;
  assigned_to_avatar?: string;
  last_contact_at?: string;
  last_contact_by?: string;
  last_contact_by_name?: string;
  last_contact_type?: string;
}

export type ParticipantRole = 'organizer' | 'attendee' | 'cc';

export interface ActivityParticipant {
  id: string;
  activity_id: string;
  user_id: string;
  user_name: string;
  user_avatar?: string;
  role: ParticipantRole;
}

export interface TeamMemberActivity {
  user_id: string;
  user_name: string;
  user_avatar?: string;
  activity_count: number;
  last_activity_at: string;
  activity_types: string[];
}

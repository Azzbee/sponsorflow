/**
 * Onboarding type definitions
 */

export type OnboardingStep =
  | 'welcome'
  | 'organization'
  | 'team'
  | 'import'
  | 'customize'
  | 'complete';

export interface OnboardingProgress {
  currentStep: OnboardingStep;
  completedSteps: OnboardingStep[];
  skippedSteps: OnboardingStep[];
  startedAt: string;
  completedAt?: string;
  isComplete: boolean;
}

export interface OrganizationSetup {
  name: string;
  industry?: string;
  size?: string;
  website?: string;
  logo?: string;
  description?: string;
  address?: string;
  phone?: string;
  timezone?: string;
}

export interface TeamMember {
  email: string;
  role: 'admin' | 'member' | 'viewer';
  name?: string;
}

export interface PipelineStage {
  id: string;
  name: string;
  probability: number;
  order: number;
  color?: string;
}

export interface CSVMapping {
  sourceColumn: string;
  targetField: string;
  preview?: string[];
}

export interface ImportData {
  type: 'companies' | 'contacts';
  file?: File;
  mapping: CSVMapping[];
  preview: any[];
  totalRows: number;
  validRows: number;
  errors: ImportError[];
}

export interface ImportError {
  row: number;
  field: string;
  message: string;
  value?: any;
}

export interface OnboardingSettings {
  useSampleData: boolean;
  pipelineStages: PipelineStage[];
  teamMembers: TeamMember[];
  importData?: ImportData;
  organizationDetails: OrganizationSetup;
}

export interface OnboardingAnalytics {
  step: OnboardingStep;
  action: 'started' | 'completed' | 'skipped' | 'abandoned';
  timestamp: string;
  duration?: number;
  metadata?: Record<string, any>;
}

export const ONBOARDING_STEPS: {
  id: OnboardingStep;
  title: string;
  description: string;
  required: boolean;
}[] = [
  {
    id: 'welcome',
    title: 'Welcome',
    description: 'Get started with SponsorFlow',
    required: true,
  },
  {
    id: 'organization',
    title: 'Organization',
    description: 'Set up your organization details',
    required: true,
  },
  {
    id: 'team',
    title: 'Team',
    description: 'Invite your team members',
    required: false,
  },
  {
    id: 'import',
    title: 'Import',
    description: 'Import existing contacts',
    required: false,
  },
  {
    id: 'customize',
    title: 'Customize',
    description: 'Customize your pipeline',
    required: false,
  },
  {
    id: 'complete',
    title: 'Complete',
    description: 'You\'re all set!',
    required: true,
  },
];

export const DEFAULT_PIPELINE_STAGES: PipelineStage[] = [
  { id: 'prospect', name: 'Prospect', probability: 10, order: 0, color: '#6B7280' },
  { id: 'contacted', name: 'Contacted', probability: 25, order: 1, color: '#3B82F6' },
  { id: 'meeting', name: 'Meeting Scheduled', probability: 50, order: 2, color: '#8B5CF6' },
  { id: 'proposal', name: 'Proposal Sent', probability: 75, order: 3, color: '#F59E0B' },
  { id: 'negotiation', name: 'Negotiation', probability: 90, order: 4, color: '#10B981' },
  { id: 'closed-won', name: 'Closed Won', probability: 100, order: 5, color: '#059669' },
  { id: 'closed-lost', name: 'Closed Lost', probability: 0, order: 6, color: '#DC2626' },
];

export const INDUSTRY_OPTIONS = [
  { value: 'education', label: 'Education' },
  { value: 'technology', label: 'Technology' },
  { value: 'nonprofit', label: 'Non-profit' },
  { value: 'sports', label: 'Sports' },
  { value: 'arts', label: 'Arts & Culture' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'finance', label: 'Finance' },
  { value: 'retail', label: 'Retail' },
  { value: 'hospitality', label: 'Hospitality' },
  { value: 'other', label: 'Other' },
];

export const ORGANIZATION_SIZE_OPTIONS = [
  { value: '1-10', label: '1-10 people' },
  { value: '11-50', label: '11-50 people' },
  { value: '51-200', label: '51-200 people' },
  { value: '201-500', label: '201-500 people' },
  { value: '501+', label: '501+ people' },
];

export const TIMEZONE_OPTIONS = [
  { value: 'America/New_York', label: 'Eastern Time (ET)' },
  { value: 'America/Chicago', label: 'Central Time (CT)' },
  { value: 'America/Denver', label: 'Mountain Time (MT)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
  { value: 'Europe/London', label: 'London (GMT)' },
  { value: 'Europe/Paris', label: 'Paris (CET)' },
  { value: 'Asia/Tokyo', label: 'Tokyo (JST)' },
  { value: 'Australia/Sydney', label: 'Sydney (AEST)' },
];

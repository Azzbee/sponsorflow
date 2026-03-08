// Authentication Types for SponsorFlow

export type UserRole = 'owner' | 'admin' | 'member' | 'viewer'

export interface Profile {
  id: string
  full_name: string | null
  email: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface Organization {
  id: string
  name: string
  owner_id: string
  created_at: string
  updated_at: string
}

export interface OrganizationMember {
  id: string
  organization_id: string
  user_id: string
  role: UserRole
  created_at: string
}

export interface OrganizationWithRole extends Organization {
  userRole: UserRole
}

export interface AuthError {
  message: string
  status?: number
}

export type Permission =
  | 'manage_organization'
  | 'manage_members'
  | 'manage_campaigns'
  | 'view_analytics'

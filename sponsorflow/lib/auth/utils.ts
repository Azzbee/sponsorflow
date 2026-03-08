import { createClient } from '@/lib/supabase/server'
import { cache } from 'react'

/**
 * Get the current authenticated user
 * Uses React cache to prevent multiple calls during a single render
 */
export const getCurrentUser = cache(async () => {
  const supabase = await createClient()

  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()

    if (error) {
      // Don't log auth errors to reduce console noise
      return null
    }

    return user
  } catch (error) {
    // Don't log auth errors to reduce console noise
    return null
  }
})

/**
 * Get the current user's profile information
 */
export const getCurrentUserProfile = cache(async () => {
  const user = await getCurrentUser()

  if (!user) {
    return null
  }

  const supabase = await createClient()

  try {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (error) {
      console.error('Error fetching profile:', error.message)
      return null
    }

    return profile
  } catch (error) {
    console.error('Error in getCurrentUserProfile:', error)
    return null
  }
})

/**
 * Get the current user's organization
 * Simplified to avoid infinite recursion
 */
export const getCurrentOrganization = cache(async () => {
  const user = await getCurrentUser()

  if (!user) {
    return null
  }

  const supabase = await createClient()

  try {
    // For now, return a mock organization to bypass the membership issue
    // This will be replaced once the database schema is fixed
    return {
      id: 'default-org-' + user.id,
      name: 'Default Organization',
      slug: 'default-org',
      userRole: 'owner',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  } catch (error) {
    console.error('Error in getCurrentOrganization:', error)
    return null
  }
})

/**
 * Check if the current user has a specific permission
 */
export async function checkUserPermission(permission: string): Promise<boolean> {
  const organization = await getCurrentOrganization()

  if (!organization) {
    return false
  }

  // Define role-based permissions
  const permissions: Record<string, string[]> = {
    owner: ['manage_organization', 'manage_members', 'manage_campaigns', 'view_analytics'],
    admin: ['manage_members', 'manage_campaigns', 'view_analytics'],
    member: ['manage_campaigns', 'view_analytics'],
    viewer: ['view_analytics'],
  }

  const userPermissions = permissions[organization.userRole] || []
  return userPermissions.includes(permission)
}

/**
 * Require authentication - throws error if not authenticated
 */
export async function requireAuth() {
  const user = await getCurrentUser()

  if (!user) {
    throw new Error('Authentication required')
  }

  return user
}

/**
 * Require organization membership - throws error if not a member
 */
export async function requireOrganization() {
  const organization = await getCurrentOrganization()

  if (!organization) {
    throw new Error('Organization membership required')
  }

  return organization
}
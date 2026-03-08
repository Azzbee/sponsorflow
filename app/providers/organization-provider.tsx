/**
 * Organization Provider
 *
 * Manages current organization context and allows switching between organizations.
 * Persists selected organization in localStorage.
 */

'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { useAuth } from './auth-provider'
import type { Organization, Membership } from '@/lib/supabase/types'

interface OrganizationContextType {
  currentOrganization: Organization | null
  organizations: (Membership & { organization: Organization })[]
  loading: boolean
  switchOrganization: (organizationId: string) => void
  refreshOrganizations: () => Promise<void>
}

const OrganizationContext = createContext<OrganizationContextType | undefined>(undefined)

export function OrganizationProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [currentOrganization, setCurrentOrganization] = useState<Organization | null>(null)
  const [organizations, setOrganizations] = useState<
    (Membership & { organization: Organization })[]
  >([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      fetchOrganizations()
    } else {
      setOrganizations([])
      setCurrentOrganization(null)
      setLoading(false)
    }
  }, [user])

  const fetchOrganizations = async () => {
    if (!user) return

    try {
      setLoading(true)

      // Fetch user's memberships with organization data
      const { data, error } = await supabase
        .from('memberships')
        .select('*, organization:organizations(*)')
        .eq('user_id', user.id)

      if (error) {
        console.error('Error fetching organizations:', error)
        return
      }

      const orgs = (data as any) || []
      setOrganizations(orgs)

      // Set current organization from localStorage or default to first
      if (orgs.length > 0) {
        const savedOrgId = localStorage.getItem('currentOrganizationId')
        const savedOrg = orgs.find(
          (m: any) => m.organization.id === savedOrgId
        )

        if (savedOrg) {
          setCurrentOrganization(savedOrg.organization)
        } else {
          setCurrentOrganization(orgs[0].organization)
          localStorage.setItem('currentOrganizationId', orgs[0].organization.id)
        }
      }
    } catch (error) {
      console.error('Error fetching organizations:', error)
    } finally {
      setLoading(false)
    }
  }

  const switchOrganization = (organizationId: string) => {
    const org = organizations.find(m => m.organization.id === organizationId)
    if (org) {
      setCurrentOrganization(org.organization)
      localStorage.setItem('currentOrganizationId', organizationId)
    }
  }

  const refreshOrganizations = async () => {
    await fetchOrganizations()
  }

  const value = {
    currentOrganization,
    organizations,
    loading,
    switchOrganization,
    refreshOrganizations,
  }

  return (
    <OrganizationContext.Provider value={value}>
      {children}
    </OrganizationContext.Provider>
  )
}

export function useOrganization() {
  const context = useContext(OrganizationContext)
  if (context === undefined) {
    throw new Error('useOrganization must be used within an OrganizationProvider')
  }
  return context
}

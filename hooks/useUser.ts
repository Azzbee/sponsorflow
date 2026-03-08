/**
 * useUser Hook
 *
 * Convenience hook specifically for accessing user data.
 * Returns null when not authenticated.
 */

'use client'

import { useAuth } from '@/app/providers/auth-provider'

export function useUser() {
  const { user, authUser, loading } = useAuth()

  return {
    user,
    authUser,
    isLoading: loading,
    isAuthenticated: !!user,
  }
}

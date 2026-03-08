/**
 * useSession Hook
 *
 * Hook for managing session state and refresh logic.
 * Monitors session expiration and handles refresh automatically.
 */

'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import type { Session } from '@supabase/supabase-js'

export function useSession() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [expiresAt, setExpiresAt] = useState<Date | null>(null)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session?.expires_at) {
        setExpiresAt(new Date(session.expires_at * 1000))
      }
      setLoading(false)
    })

    // Listen for session changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session?.expires_at) {
        setExpiresAt(new Date(session.expires_at * 1000))
      }
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  // Calculate time until session expires
  const timeUntilExpiry = expiresAt
    ? Math.max(0, expiresAt.getTime() - Date.now())
    : null

  // Check if session is about to expire (within 5 minutes)
  const isExpiringSoon = timeUntilExpiry !== null && timeUntilExpiry < 5 * 60 * 1000

  // Refresh session
  const refreshSession = async () => {
    const { data, error } = await supabase.auth.refreshSession()
    if (error) {
      console.error('Error refreshing session:', error)
      return false
    }
    setSession(data.session)
    if (data.session?.expires_at) {
      setExpiresAt(new Date(data.session.expires_at * 1000))
    }
    return true
  }

  // Auto-refresh when session is expiring soon
  useEffect(() => {
    if (isExpiringSoon && session) {
      refreshSession()
    }
  }, [isExpiringSoon, session])

  return {
    session,
    loading,
    expiresAt,
    timeUntilExpiry,
    isExpiringSoon,
    refreshSession,
  }
}

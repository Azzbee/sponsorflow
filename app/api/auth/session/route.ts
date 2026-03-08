/**
 * Session API Route
 *
 * Validates and returns current session information.
 * Can be used by client to check authentication status.
 */

import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  try {
    const supabase = await createServerSupabaseClient()

    // Get current session
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession()

    if (sessionError || !session) {
      return NextResponse.json(
        { authenticated: false, session: null, user: null },
        { status: 200 }
      )
    }

    // Get user profile
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('auth_id', session.user.id)
      .single()

    // Get user's organizations
    const { data: memberships } = await supabase
      .from('memberships')
      .select('*, organization:organizations(*)')
      .eq('user_id', user?.id || '')

    return NextResponse.json({
      authenticated: true,
      session: {
        access_token: session.access_token,
        expires_at: session.expires_at,
        expires_in: session.expires_in,
      },
      user,
      organizations: memberships,
    })
  } catch (error) {
    console.error('Session check error:', error)
    return NextResponse.json(
      { error: 'Failed to validate session' },
      { status: 500 }
    )
  }
}

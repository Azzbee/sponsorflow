/**
 * Auth Callback Route
 *
 * Handles OAuth callbacks and email verification redirects from Supabase.
 * Exchanges the code for a session and redirects appropriately.
 */

import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const next = requestUrl.searchParams.get('next') || '/dashboard'
  const error = requestUrl.searchParams.get('error')
  const errorDescription = requestUrl.searchParams.get('error_description')

  // Handle error from OAuth provider
  if (error) {
    console.error('OAuth error:', error, errorDescription)
    return NextResponse.redirect(
      `${requestUrl.origin}/auth/login?error=${encodeURIComponent(
        errorDescription || 'Authentication failed'
      )}`
    )
  }

  if (code) {
    const supabase = await createServerSupabaseClient()

    // Exchange code for session
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)

    if (exchangeError) {
      console.error('Error exchanging code for session:', exchangeError)
      return NextResponse.redirect(
        `${requestUrl.origin}/auth/login?error=${encodeURIComponent(
          'Failed to authenticate'
        )}`
      )
    }

    // Get the authenticated user
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (user) {
      // Check if user exists in database
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('auth_id', user.id)
        .single()

      // If user doesn't exist, redirect to onboarding
      if (!existingUser) {
        return NextResponse.redirect(`${requestUrl.origin}/onboarding`)
      }
    }

    // Redirect to the next URL or dashboard
    return NextResponse.redirect(`${requestUrl.origin}${next}`)
  }

  // No code present, redirect to login
  return NextResponse.redirect(`${requestUrl.origin}/auth/login`)
}

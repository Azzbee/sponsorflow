/**
 * Authentication Helper Functions
 *
 * Utility functions for common auth operations across the application.
 */

import { supabase } from './client'
import { createServerSupabaseClient } from './server'
import type { User, Organization, Membership } from './types'

export interface SignUpData {
  email: string
  password: string
  fullName: string
  organizationName: string
  organizationType: 'mun' | 'bde' | 'bda' | 'junior_enterprise' | 'other'
}

export interface SignInData {
  email: string
  password: string
}

export interface AuthResponse {
  success: boolean
  error?: string
  data?: any
}

/**
 * Sign up a new user and create their organization
 */
export async function signUp(data: SignUpData): Promise<AuthResponse> {
  try {
    // 1. Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.fullName,
        },
        emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
      },
    })

    if (authError || !authData.user) {
      return {
        success: false,
        error: authError?.message || 'Failed to create account',
      }
    }

    return {
      success: true,
      data: authData,
    }
  } catch (error) {
    console.error('Sign up error:', error)
    return {
      success: false,
      error: 'An unexpected error occurred during sign up',
    }
  }
}

/**
 * Sign in an existing user
 */
export async function signIn(data: SignInData): Promise<AuthResponse> {
  try {
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    })

    if (error) {
      return {
        success: false,
        error: error.message,
      }
    }

    return {
      success: true,
      data: authData,
    }
  } catch (error) {
    console.error('Sign in error:', error)
    return {
      success: false,
      error: 'An unexpected error occurred during sign in',
    }
  }
}

/**
 * Sign out the current user
 */
export async function signOut(): Promise<AuthResponse> {
  try {
    const { error } = await supabase.auth.signOut()

    if (error) {
      return {
        success: false,
        error: error.message,
      }
    }

    return {
      success: true,
    }
  } catch (error) {
    console.error('Sign out error:', error)
    return {
      success: false,
      error: 'An unexpected error occurred during sign out',
    }
  }
}

/**
 * Sign in with Google OAuth
 */
export async function signInWithGoogle(): Promise<AuthResponse> {
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    })

    if (error) {
      return {
        success: false,
        error: error.message,
      }
    }

    return {
      success: true,
      data,
    }
  } catch (error) {
    console.error('Google sign in error:', error)
    return {
      success: false,
      error: 'An unexpected error occurred during Google sign in',
    }
  }
}

/**
 * Request password reset
 */
export async function requestPasswordReset(email: string): Promise<AuthResponse> {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password`,
    })

    if (error) {
      return {
        success: false,
        error: error.message,
      }
    }

    return {
      success: true,
    }
  } catch (error) {
    console.error('Password reset request error:', error)
    return {
      success: false,
      error: 'An unexpected error occurred while requesting password reset',
    }
  }
}

/**
 * Update password (for reset flow or settings)
 */
export async function updatePassword(newPassword: string): Promise<AuthResponse> {
  try {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    })

    if (error) {
      return {
        success: false,
        error: error.message,
      }
    }

    return {
      success: true,
    }
  } catch (error) {
    console.error('Password update error:', error)
    return {
      success: false,
      error: 'An unexpected error occurred while updating password',
    }
  }
}

/**
 * Get current user (server-side)
 */
export async function getCurrentUser(): Promise<User | null> {
  try {
    const supabase = await createServerSupabaseClient()
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser()

    if (!authUser) {
      return null
    }

    // Fetch user profile from database
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('auth_id', authUser.id)
      .single()

    return user
  } catch (error) {
    console.error('Get current user error:', error)
    return null
  }
}

/**
 * Get user's organizations (server-side)
 */
export async function getUserOrganizations(): Promise<
  (Membership & { organization: Organization })[]
> {
  try {
    const supabase = await createServerSupabaseClient()
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser()

    if (!authUser) {
      return []
    }

    // Get user from database
    const { data: user } = await supabase
      .from('users')
      .select('id')
      .eq('auth_id', authUser.id)
      .single()

    if (!user) {
      return []
    }

    // Get user's memberships with organization data
    const { data: memberships } = await supabase
      .from('memberships')
      .select('*, organization:organizations(*)')
      .eq('user_id', user.id)

    return (memberships as any) || []
  } catch (error) {
    console.error('Get user organizations error:', error)
    return []
  }
}

/**
 * Update user profile
 */
export async function updateUserProfile(
  userId: string,
  updates: Partial<User>
): Promise<AuthResponse> {
  try {
    const supabase = await createServerSupabaseClient()

    const { error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)

    if (error) {
      return {
        success: false,
        error: error.message,
      }
    }

    return {
      success: true,
    }
  } catch (error) {
    console.error('Update user profile error:', error)
    return {
      success: false,
      error: 'An unexpected error occurred while updating profile',
    }
  }
}

/**
 * Verify email address
 */
export async function verifyEmail(token: string, email: string): Promise<AuthResponse> {
  try {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: token,
      type: 'email',
      email,
    })

    if (error) {
      return {
        success: false,
        error: error.message,
      }
    }

    return {
      success: true,
    }
  } catch (error) {
    console.error('Email verification error:', error)
    return {
      success: false,
      error: 'An unexpected error occurred during email verification',
    }
  }
}

/**
 * Resend verification email
 */
export async function resendVerificationEmail(email: string): Promise<AuthResponse> {
  try {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
      },
    })

    if (error) {
      return {
        success: false,
        error: error.message,
      }
    }

    return {
      success: true,
    }
  } catch (error) {
    console.error('Resend verification email error:', error)
    return {
      success: false,
      error: 'An unexpected error occurred while resending verification email',
    }
  }
}

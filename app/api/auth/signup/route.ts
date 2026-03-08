/**
 * Signup API Route
 *
 * Handles user registration with organization creation.
 * Creates user profile and initial organization in a transaction.
 */

import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { z } from 'zod'

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  fullName: z.string().min(2),
  organizationName: z.string().min(2),
  organizationType: z.enum(['mun', 'bde', 'bda', 'junior_enterprise', 'other']),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validatedData = signupSchema.parse(body)

    const supabase = await createAdminClient()

    // 1. Create the user in auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: validatedData.email,
      password: validatedData.password,
      email_confirm: false, // Require email confirmation
      user_metadata: {
        full_name: validatedData.fullName,
      },
    })

    if (authError || !authData.user) {
      console.error('Auth creation error:', authError)
      return NextResponse.json(
        { error: authError?.message || 'Failed to create user' },
        { status: 400 }
      )
    }

    // 2. Create organization
    const { data: organization, error: orgError } = await supabase
      .from('organizations')
      .insert({
        name: validatedData.organizationName,
        type: validatedData.organizationType,
        subscription_status: 'trial',
        trial_ends_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days trial
        settings: {},
      })
      .select()
      .single()

    if (orgError || !organization) {
      console.error('Organization creation error:', orgError)

      // Rollback: Delete the auth user
      await supabase.auth.admin.deleteUser(authData.user.id)

      return NextResponse.json(
        { error: 'Failed to create organization' },
        { status: 400 }
      )
    }

    // 3. Create user profile
    const { data: user, error: userError } = await supabase
      .from('users')
      .insert({
        email: validatedData.email,
        full_name: validatedData.fullName,
        auth_id: authData.user.id,
      })
      .select()
      .single()

    if (userError || !user) {
      console.error('User profile creation error:', userError)

      // Rollback: Delete organization and auth user
      await supabase.from('organizations').delete().eq('id', organization.id)
      await supabase.auth.admin.deleteUser(authData.user.id)

      return NextResponse.json(
        { error: 'Failed to create user profile' },
        { status: 400 }
      )
    }

    // 4. Create membership (owner role)
    const { error: membershipError } = await supabase
      .from('memberships')
      .insert({
        user_id: user.id,
        organization_id: organization.id,
        role: 'owner',
        permissions: {},
        invitation_accepted_at: new Date().toISOString(),
      })

    if (membershipError) {
      console.error('Membership creation error:', membershipError)

      // Rollback: Delete user, organization, and auth user
      await supabase.from('users').delete().eq('id', user.id)
      await supabase.from('organizations').delete().eq('id', organization.id)
      await supabase.auth.admin.deleteUser(authData.user.id)

      return NextResponse.json(
        { error: 'Failed to create membership' },
        { status: 400 }
      )
    }

    // Send verification email
    const { error: emailError } = await supabase.auth.admin.generateLink({
      type: 'signup',
      email: validatedData.email,
    })

    if (emailError) {
      console.error('Email verification error:', emailError)
      // Don't fail the signup if email fails
    }

    return NextResponse.json({
      success: true,
      message: 'Account created successfully. Please check your email to verify your account.',
      data: {
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
        },
        organization: {
          id: organization.id,
          name: organization.name,
        },
      },
    })
  } catch (error) {
    console.error('Signup error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    )
  }
}

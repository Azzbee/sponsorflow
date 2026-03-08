/**
 * Signup Page
 *
 * User registration page with organization creation.
 */

import { Metadata } from 'next'
import { SignupForm } from '@/components/auth/signup-form'
import { GoogleSignInButton } from '@/components/auth/google-signin-button'
import { Separator } from '@/components/ui/separator'

export const metadata: Metadata = {
  title: 'Sign Up - SponsorFlow',
  description: 'Create your SponsorFlow account',
}

export default function SignupPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Create an account</h2>
        <p className="text-muted-foreground mt-1">
          Get started with SponsorFlow today
        </p>
      </div>

      <GoogleSignInButton />

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <Separator />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground">
            Or continue with email
          </span>
        </div>
      </div>

      <SignupForm />
    </div>
  )
}

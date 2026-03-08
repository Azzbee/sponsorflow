/**
 * Forgot Password Page
 *
 * Request password reset email.
 */

import { Metadata } from 'next'
import { PasswordResetForm } from '@/components/auth/password-reset-form'

export const metadata: Metadata = {
  title: 'Forgot Password - SponsorFlow',
  description: 'Reset your SponsorFlow password',
}

export default function ForgotPasswordPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Forgot your password?</h2>
        <p className="text-muted-foreground mt-1">
          Enter your email and we'll send you a reset link
        </p>
      </div>

      <PasswordResetForm mode="request" />
    </div>
  )
}

/**
 * Reset Password Page
 *
 * Complete password reset with new password.
 */

import { Metadata } from 'next'
import { PasswordResetForm } from '@/components/auth/password-reset-form'

export const metadata: Metadata = {
  title: 'Reset Password - SponsorFlow',
  description: 'Create a new password for your account',
}

export default function ResetPasswordPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Create new password</h2>
        <p className="text-muted-foreground mt-1">
          Enter a new password for your account
        </p>
      </div>

      <PasswordResetForm mode="reset" />
    </div>
  )
}

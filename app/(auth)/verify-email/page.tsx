/**
 * Email Verification Page
 *
 * Shows instructions for email verification.
 */

import { Metadata } from 'next'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Verify Email - SponsorFlow',
  description: 'Verify your email address',
}

export default function VerifyEmailPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Check your email</h2>
        <p className="text-muted-foreground mt-1">
          We've sent you a verification link
        </p>
      </div>

      <Alert>
        <div className="space-y-2">
          <p className="font-medium">Verification email sent</p>
          <p className="text-sm text-muted-foreground">
            Please check your email inbox and click the verification link to activate
            your account. The link will expire in 24 hours.
          </p>
        </div>
      </Alert>

      <div className="space-y-2">
        <p className="text-sm text-muted-foreground text-center">
          Didn't receive the email? Check your spam folder or request a new one.
        </p>
        <Button variant="outline" className="w-full" asChild>
          <Link href="/auth/login">Back to Login</Link>
        </Button>
      </div>
    </div>
  )
}

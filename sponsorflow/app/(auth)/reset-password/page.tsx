import Link from 'next/link'
import { PasswordResetForm } from '@/components/auth/password-reset-form'
import { Suspense } from 'react'

export const metadata = {
  title: 'Reset Password - SponsorFlow',
  description: 'Reset your SponsorFlow password',
}

function ResetPasswordContent() {
  return (
    <>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Reset password</h2>
        <p className="text-sm text-gray-600 mt-1">
          Enter your email address and we&apos;ll send you a link to reset your password.
        </p>
      </div>

      <PasswordResetForm />

      <div className="mt-6 text-center">
        <Link
          href="/login"
          className="text-sm font-medium text-blue-600 hover:text-blue-500"
        >
          Back to sign in
        </Link>
      </div>
    </>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ResetPasswordContent />
    </Suspense>
  )
}

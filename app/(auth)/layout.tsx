/**
 * Auth Layout
 *
 * Centered card layout for authentication pages.
 */

import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Authentication - SponsorFlow',
  description: 'Sign in or create your SponsorFlow account',
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight">SponsorFlow</h1>
          <p className="text-muted-foreground mt-2">
            Comprehensive sponsorship management platform
          </p>
        </div>

        <div className="bg-card border rounded-lg shadow-lg p-6">
          {children}
        </div>

        <p className="text-center text-sm text-muted-foreground mt-4">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  )
}

/**
 * Root Providers Component
 *
 * Combines all context providers in the correct order.
 * Import this in the root layout.
 */

'use client'

import { AuthProvider } from './auth-provider'
import { OrganizationProvider } from './organization-provider'
import { Toaster } from '@/components/ui/toaster'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <OrganizationProvider>
        {children}
        <Toaster />
      </OrganizationProvider>
    </AuthProvider>
  )
}

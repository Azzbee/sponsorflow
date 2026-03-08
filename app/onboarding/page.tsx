/**
 * Onboarding Page
 *
 * Multi-step onboarding wizard for new users.
 */

import { Metadata } from 'next'
import { OnboardingWizard } from '@/components/onboarding/onboarding-wizard'

export const metadata: Metadata = {
  title: 'Welcome - SponsorFlow',
  description: 'Get started with SponsorFlow',
}

export default function OnboardingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      <OnboardingWizard />
    </div>
  )
}

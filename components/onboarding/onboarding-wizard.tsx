/**
 * Onboarding Wizard Component
 *
 * Multi-step onboarding process for new users.
 */

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { OrganizationForm } from './organization-form'
import { InviteTeamMembers } from './invite-team-members'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'

type OnboardingStep = 'organization' | 'team' | 'complete'

export function OnboardingWizard() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState<OnboardingStep>('organization')
  const [organizationId, setOrganizationId] = useState<string | null>(null)

  const steps = [
    { id: 'organization', title: 'Organization Details', progress: 33 },
    { id: 'team', title: 'Invite Team', progress: 66 },
    { id: 'complete', title: 'Complete', progress: 100 },
  ]

  const currentStepData = steps.find((s) => s.id === currentStep)

  const handleOrganizationSubmit = async (data: any) => {
    try {
      // Create organization
      const response = await fetch('/api/organizations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (result.success) {
        setOrganizationId(result.data.id)
        setCurrentStep('team')
      }
    } catch (error) {
      console.error('Failed to create organization:', error)
    }
  }

  const handleTeamSubmit = async (emails: string[]) => {
    try {
      // Send team invitations
      if (emails.length > 0) {
        await fetch('/api/invitations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            organization_id: organizationId,
            emails,
          }),
        })
      }

      setCurrentStep('complete')
    } catch (error) {
      console.error('Failed to send invitations:', error)
    }
  }

  const handleSkipTeam = () => {
    setCurrentStep('complete')
  }

  const handleComplete = () => {
    router.push('/dashboard')
  }

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Welcome to SponsorFlow</h1>
        <p className="text-muted-foreground">
          Let's get your organization set up in a few simple steps
        </p>
      </div>

      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">{currentStepData?.title}</span>
          <span className="text-sm text-muted-foreground">
            Step {steps.findIndex((s) => s.id === currentStep) + 1} of {steps.length}
          </span>
        </div>
        <Progress value={currentStepData?.progress || 0} />
      </div>

      <div className="bg-card border rounded-lg p-6">
        {currentStep === 'organization' && (
          <div>
            <h2 className="text-xl font-semibold mb-4">Tell us about your organization</h2>
            <OrganizationForm onSubmit={handleOrganizationSubmit} />
          </div>
        )}

        {currentStep === 'team' && (
          <div>
            <h2 className="text-xl font-semibold mb-4">Invite your team</h2>
            <p className="text-muted-foreground mb-6">
              Collaborate with your team members to manage sponsorships together
            </p>
            <InviteTeamMembers onSubmit={handleTeamSubmit} onSkip={handleSkipTeam} />
          </div>
        )}

        {currentStep === 'complete' && (
          <div className="text-center py-8">
            <div className="mb-6">
              <div className="mx-auto w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mb-4">
                <svg
                  className="w-8 h-8 text-success"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h2 className="text-2xl font-bold mb-2">You're all set!</h2>
              <p className="text-muted-foreground">
                Your organization is ready. Let's start managing your sponsorships.
              </p>
            </div>
            <Button onClick={handleComplete} size="lg">
              Go to Dashboard
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

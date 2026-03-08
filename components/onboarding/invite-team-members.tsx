/**
 * Invite Team Members Component
 *
 * Form for inviting team members during onboarding.
 */

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { X } from 'lucide-react'

interface InviteTeamMembersProps {
  onSubmit: (emails: string[]) => Promise<void>
  onSkip: () => void
}

export function InviteTeamMembers({ onSubmit, onSkip }: InviteTeamMembersProps) {
  const [email, setEmail] = useState('')
  const [emails, setEmails] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  const handleAddEmail = () => {
    setError(null)

    if (!email) {
      setError('Please enter an email address')
      return
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address')
      return
    }

    if (emails.includes(email)) {
      setError('This email has already been added')
      return
    }

    setEmails([...emails, email])
    setEmail('')
  }

  const handleRemoveEmail = (emailToRemove: string) => {
    setEmails(emails.filter((e) => e !== emailToRemove))
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddEmail()
    }
  }

  const handleSubmit = async () => {
    setIsLoading(true)
    try {
      await onSubmit(emails)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="email">Team Member Email</Label>
        <div className="flex gap-2">
          <Input
            id="email"
            type="email"
            placeholder="colleague@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isLoading}
          />
          <Button
            type="button"
            variant="outline"
            onClick={handleAddEmail}
            disabled={isLoading}
          >
            Add
          </Button>
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>

      {emails.length > 0 && (
        <div className="space-y-2">
          <Label>Team Members ({emails.length})</Label>
          <div className="flex flex-wrap gap-2">
            {emails.map((email) => (
              <Badge key={email} variant="secondary" className="pr-1">
                {email}
                <button
                  type="button"
                  onClick={() => handleRemoveEmail(email)}
                  className="ml-2 hover:bg-destructive/20 rounded-full p-0.5"
                  disabled={isLoading}
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onSkip}
          disabled={isLoading}
          className="flex-1"
        >
          Skip for now
        </Button>
        <Button
          type="button"
          onClick={handleSubmit}
          disabled={isLoading || emails.length === 0}
          className="flex-1"
        >
          {isLoading
            ? 'Sending invitations...'
            : emails.length > 0
            ? `Invite ${emails.length} ${emails.length === 1 ? 'member' : 'members'}`
            : 'Continue'}
        </Button>
      </div>

      <p className="text-sm text-muted-foreground text-center">
        You can always invite team members later from your settings
      </p>
    </div>
  )
}

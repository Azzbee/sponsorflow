/**
 * Password Reset Form
 *
 * Form for requesting and completing password reset.
 */

'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { requestPasswordReset, updatePassword } from '@/lib/supabase/auth-helpers'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert } from '@/components/ui/alert'
import Link from 'next/link'

const requestSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
})

const resetSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })

type RequestFormData = z.infer<typeof requestSchema>
type ResetFormData = z.infer<typeof resetSchema>

interface PasswordResetFormProps {
  mode: 'request' | 'reset'
}

export function PasswordResetForm({ mode }: PasswordResetFormProps) {
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  if (mode === 'request') {
    const {
      register,
      handleSubmit,
      formState: { errors },
    } = useForm<RequestFormData>({
      resolver: zodResolver(requestSchema),
    })

    const onSubmit = async (data: RequestFormData) => {
      setIsLoading(true)
      setError(null)

      try {
        const result = await requestPasswordReset(data.email)

        if (result.success) {
          setSuccess(true)
        } else {
          setError(result.error || 'Failed to send reset email')
        }
      } catch (err) {
        setError('An unexpected error occurred')
      } finally {
        setIsLoading(false)
      }
    }

    if (success) {
      return (
        <Alert className="bg-success/10 text-success border-success">
          <p className="font-medium">Reset email sent!</p>
          <p className="text-sm mt-1">
            Please check your email for instructions to reset your password.
          </p>
          <Link
            href="/auth/login"
            className="text-sm underline mt-2 inline-block"
          >
            Back to login
          </Link>
        </Alert>
      )
    }

    return (
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <p className="text-sm">{error}</p>
          </Alert>
        )}

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            {...register('email')}
            disabled={isLoading}
            autoComplete="email"
          />
          {errors.email && (
            <p className="text-sm text-destructive">{errors.email.message}</p>
          )}
        </div>

        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? 'Sending...' : 'Send Reset Link'}
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          Remember your password?{' '}
          <Link href="/auth/login" className="text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    )
  }

  // Reset mode
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetFormData>({
    resolver: zodResolver(resetSchema),
  })

  const onSubmit = async (data: ResetFormData) => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await updatePassword(data.password)

      if (result.success) {
        setSuccess(true)
      } else {
        setError(result.error || 'Failed to update password')
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <Alert className="bg-success/10 text-success border-success">
        <p className="font-medium">Password updated!</p>
        <p className="text-sm mt-1">
          Your password has been successfully updated.
        </p>
        <Link
          href="/auth/login"
          className="text-sm underline mt-2 inline-block"
        >
          Continue to login
        </Link>
      </Alert>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <p className="text-sm">{error}</p>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="password">New Password</Label>
        <Input
          id="password"
          type="password"
          placeholder="Create a new password"
          {...register('password')}
          disabled={isLoading}
          autoComplete="new-password"
        />
        {errors.password && (
          <p className="text-sm text-destructive">{errors.password.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirm Password</Label>
        <Input
          id="confirmPassword"
          type="password"
          placeholder="Confirm your new password"
          {...register('confirmPassword')}
          disabled={isLoading}
          autoComplete="new-password"
        />
        {errors.confirmPassword && (
          <p className="text-sm text-destructive">
            {errors.confirmPassword.message}
          </p>
        )}
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? 'Updating...' : 'Update Password'}
      </Button>
    </form>
  )
}

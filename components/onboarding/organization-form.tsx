/**
 * Organization Form Component
 *
 * Form for creating or editing organization details.
 */

'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { OrganizationType } from '@/lib/supabase/types'

const organizationSchema = z.object({
  name: z.string().min(2, 'Organization name must be at least 2 characters'),
  type: z.enum(['mun', 'bde', 'bda', 'junior_enterprise', 'other']),
  description: z.string().optional(),
  website: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
})

type OrganizationFormData = z.infer<typeof organizationSchema>

interface OrganizationFormProps {
  onSubmit: (data: OrganizationFormData) => Promise<void>
  initialData?: Partial<OrganizationFormData>
  isLoading?: boolean
}

const organizationTypes = [
  { value: 'mun', label: 'Model United Nations' },
  { value: 'bde', label: 'Student Office (BDE)' },
  { value: 'bda', label: 'Arts Office (BDA)' },
  { value: 'junior_enterprise', label: 'Junior Enterprise' },
  { value: 'other', label: 'Other' },
]

export function OrganizationForm({
  onSubmit,
  initialData,
  isLoading = false,
}: OrganizationFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<OrganizationFormData>({
    resolver: zodResolver(organizationSchema),
    defaultValues: initialData,
  })

  const organizationType = watch('type')

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Organization Name</Label>
        <Input
          id="name"
          type="text"
          placeholder="Your organization name"
          {...register('name')}
          disabled={isLoading}
        />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="type">Organization Type</Label>
        <Select
          value={organizationType}
          onValueChange={(value) =>
            setValue('type', value as OrganizationType, {
              shouldValidate: true,
            })
          }
          disabled={isLoading}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select organization type" />
          </SelectTrigger>
          <SelectContent>
            {organizationTypes.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.type && (
          <p className="text-sm text-destructive">{errors.type.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="website">Website (optional)</Label>
        <Input
          id="website"
          type="url"
          placeholder="https://example.com"
          {...register('website')}
          disabled={isLoading}
        />
        {errors.website && (
          <p className="text-sm text-destructive">{errors.website.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description (optional)</Label>
        <Textarea
          id="description"
          placeholder="Tell us about your organization"
          rows={4}
          {...register('description')}
          disabled={isLoading}
        />
        {errors.description && (
          <p className="text-sm text-destructive">{errors.description.message}</p>
        )}
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? 'Saving...' : 'Continue'}
      </Button>
    </form>
  )
}

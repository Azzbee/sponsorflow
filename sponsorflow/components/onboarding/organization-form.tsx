'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  INDUSTRY_OPTIONS,
  ORGANIZATION_SIZE_OPTIONS,
  TIMEZONE_OPTIONS,
  OrganizationSetup,
} from '@/types/onboarding';
import { Building2, Globe, MapPin, Phone, Info } from 'lucide-react';

const organizationSchema = z.object({
  name: z.string().min(2, 'Organization name must be at least 2 characters'),
  industry: z.string().optional(),
  size: z.string().optional(),
  website: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  description: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  timezone: z.string().optional(),
});

interface OrganizationFormProps {
  initialValues?: Partial<OrganizationSetup>;
  onSubmit: (data: OrganizationSetup) => void;
  onBack?: () => void;
}

export function OrganizationForm({ initialValues, onSubmit, onBack }: OrganizationFormProps) {
  const [logoUrl, setLogoUrl] = useState(initialValues?.logo || '');

  const form = useForm<OrganizationSetup>({
    resolver: zodResolver(organizationSchema),
    defaultValues: {
      name: initialValues?.name || '',
      industry: initialValues?.industry || '',
      size: initialValues?.size || '',
      website: initialValues?.website || '',
      description: initialValues?.description || '',
      address: initialValues?.address || '',
      phone: initialValues?.phone || '',
      timezone: initialValues?.timezone || 'America/New_York',
    },
  });

  const handleSubmit = (data: OrganizationSetup) => {
    onSubmit({
      ...data,
      logo: logoUrl,
    });
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      {/* Basic Information */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Building2 className="w-5 h-5 mr-2 text-blue-600" />
          Basic Information
        </h3>

        <div className="space-y-4">
          <div>
            <Label htmlFor="name">
              Organization Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="name"
              {...form.register('name')}
              placeholder="e.g., Acme Corp, Campus Events Association"
              className="mt-1"
            />
            {form.formState.errors.name && (
              <p className="text-sm text-red-600 mt-1">{form.formState.errors.name.message}</p>
            )}
            <p className="text-xs text-gray-500 mt-1">
              This is how your organization will appear to your team and sponsors.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="industry">Industry</Label>
              <Select
                value={form.watch('industry')}
                onValueChange={(value) => form.setValue('industry', value)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select industry" />
                </SelectTrigger>
                <SelectContent>
                  {INDUSTRY_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="size">Organization Size</Label>
              <Select
                value={form.watch('size')}
                onValueChange={(value) => form.setValue('size', value)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select size" />
                </SelectTrigger>
                <SelectContent>
                  {ORGANIZATION_SIZE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...form.register('description')}
              placeholder="Tell us about your organization..."
              className="mt-1"
              rows={3}
            />
            <p className="text-xs text-gray-500 mt-1">
              This helps us customize your experience and provide better recommendations.
            </p>
          </div>
        </div>
      </div>

      {/* Contact Information */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Info className="w-5 h-5 mr-2 text-blue-600" />
          Contact Information
        </h3>

        <div className="space-y-4">
          <div>
            <Label htmlFor="website" className="flex items-center">
              <Globe className="w-4 h-4 mr-1" />
              Website
            </Label>
            <Input
              id="website"
              {...form.register('website')}
              type="url"
              placeholder="https://www.example.com"
              className="mt-1"
            />
            {form.formState.errors.website && (
              <p className="text-sm text-red-600 mt-1">{form.formState.errors.website.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="phone" className="flex items-center">
              <Phone className="w-4 h-4 mr-1" />
              Phone Number
            </Label>
            <Input
              id="phone"
              {...form.register('phone')}
              type="tel"
              placeholder="+1 (555) 123-4567"
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="address" className="flex items-center">
              <MapPin className="w-4 h-4 mr-1" />
              Address
            </Label>
            <Input
              id="address"
              {...form.register('address')}
              placeholder="123 Main St, City, State 12345"
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="timezone">Timezone</Label>
            <Select
              value={form.watch('timezone')}
              onValueChange={(value) => form.setValue('timezone', value)}
            >
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select timezone" />
              </SelectTrigger>
              <SelectContent>
                {TIMEZONE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500 mt-1">
              Used for scheduling reminders and displaying dates.
            </p>
          </div>
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-between pt-6 border-t border-gray-200">
        {onBack ? (
          <Button type="button" variant="outline" onClick={onBack}>
            Back
          </Button>
        ) : (
          <div />
        )}
        <Button type="submit">Continue</Button>
      </div>
    </form>
  );
}

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  CheckCircle2,
  Circle,
  FileText,
  Users,
  Building2,
  Target,
  Mail,
  Calendar
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  link?: string;
  linkText?: string;
  completed: boolean;
}

interface OnboardingChecklistProps {
  onComplete?: () => void;
}

export function OnboardingChecklist({ onComplete }: OnboardingChecklistProps) {
  const [items, setItems] = useState<ChecklistItem[]>([
    {
      id: 'add-company',
      title: 'Add your first company',
      description: 'Start building your sponsor database by adding companies you want to reach out to.',
      icon: Building2,
      link: '/dashboard/companies',
      linkText: 'Add Company',
      completed: false,
    },
    {
      id: 'create-deal',
      title: 'Create your first deal',
      description: 'Track your sponsorship opportunities by creating deals in your pipeline.',
      icon: Target,
      link: '/dashboard/pipeline',
      linkText: 'Create Deal',
      completed: false,
    },
    {
      id: 'email-template',
      title: 'Set up an email template',
      description: 'Save time by creating reusable email templates for your outreach.',
      icon: Mail,
      link: '/dashboard/templates',
      linkText: 'Create Template',
      completed: false,
    },
    {
      id: 'invite-team',
      title: 'Invite team members',
      description: 'Collaborate with your team by inviting them to join your organization.',
      icon: Users,
      link: '/dashboard/settings/team',
      linkText: 'Invite Team',
      completed: false,
    },
    {
      id: 'set-reminder',
      title: 'Set up a reminder',
      description: 'Never miss a follow-up by setting reminders for important tasks.',
      icon: Calendar,
      link: '/dashboard/reminders',
      linkText: 'Create Reminder',
      completed: false,
    },
    {
      id: 'explore-docs',
      title: 'Explore the documentation',
      description: 'Learn more about SponsorFlow features and best practices.',
      icon: FileText,
      link: 'https://docs.sponsorflow.com',
      linkText: 'View Docs',
      completed: false,
    },
  ]);

  const toggleItem = (id: string) => {
    setItems(items.map(item =>
      item.id === id ? { ...item, completed: !item.completed } : item
    ));
  };

  const completedCount = items.filter(item => item.completed).length;
  const progress = (completedCount / items.length) * 100;

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 border border-blue-100">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Your Progress</h3>
            <p className="text-sm text-gray-600 mt-1">
              Complete these steps to get the most out of SponsorFlow
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-blue-600">{Math.round(progress)}%</p>
            <p className="text-sm text-gray-600">
              {completedCount} of {items.length} complete
            </p>
          </div>
        </div>

        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Checklist Items */}
      <div className="space-y-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className={cn(
                'bg-white rounded-lg border p-4 transition-all',
                item.completed
                  ? 'border-green-200 bg-green-50/30'
                  : 'border-gray-200 hover:border-blue-200 hover:shadow-sm'
              )}
            >
              <div className="flex items-start gap-4">
                <div className="flex items-center pt-1">
                  <Checkbox
                    checked={item.completed}
                    onCheckedChange={() => toggleItem(item.id)}
                    className="h-5 w-5"
                  />
                </div>

                <div className={cn(
                  'p-2 rounded-lg',
                  item.completed ? 'bg-green-100' : 'bg-blue-100'
                )}>
                  <Icon className={cn(
                    'w-5 h-5',
                    item.completed ? 'text-green-600' : 'text-blue-600'
                  )} />
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className={cn(
                    'text-sm font-medium mb-1',
                    item.completed ? 'text-gray-500 line-through' : 'text-gray-900'
                  )}>
                    {item.title}
                  </h4>
                  <p className="text-sm text-gray-600 mb-2">
                    {item.description}
                  </p>
                  {!item.completed && item.link && (
                    <Link href={item.link}>
                      <Button size="sm" variant="outline" className="text-xs">
                        {item.linkText}
                      </Button>
                    </Link>
                  )}
                </div>

                {item.completed && (
                  <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0" />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Completion Message */}
      {progress === 100 && (
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6 border border-green-200 text-center">
          <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Congratulations! You're all set!
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            You've completed all the recommended steps. Start building relationships with sponsors!
          </p>
          {onComplete && (
            <Button onClick={onComplete}>
              Get Started
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

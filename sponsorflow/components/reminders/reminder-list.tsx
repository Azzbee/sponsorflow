'use client';

import { Reminder, ReminderFilters } from '@/types/reminder';
import { ReminderCard } from './reminder-card';
import { EmptyState } from '@/components/shared/empty-state';
import { Bell } from 'lucide-react';

interface ReminderListProps {
  reminders: Reminder[];
  onToggleComplete: (id: string, completed: boolean) => void;
  isLoading?: boolean;
  filters?: ReminderFilters;
  showDealLink?: boolean;
}

export function ReminderList({
  reminders,
  onToggleComplete,
  isLoading,
  showDealLink = true,
}: ReminderListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="p-4 border rounded-lg animate-pulse">
            <div className="flex gap-3">
              <div className="h-4 w-4 bg-muted rounded" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-muted rounded w-3/4" />
                <div className="h-3 bg-muted rounded w-1/2" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (reminders.length === 0) {
    return (
      <EmptyState
        icon={Bell}
        title="No reminders"
        description="Create reminders to stay on top of your deals"
      />
    );
  }

  return (
    <div className="space-y-3">
      {reminders.map((reminder) => (
        <ReminderCard
          key={reminder.id}
          reminder={reminder}
          onToggleComplete={onToggleComplete}
          showDealLink={showDealLink}
        />
      ))}
    </div>
  );
}

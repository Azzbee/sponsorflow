'use client';

import { Activity } from '@/types/activity';
import { ActivityItem } from './activity-item';
import { Separator } from '@/components/ui/separator';
import { EmptyState } from '@/components/shared/empty-state';
import { FileText } from 'lucide-react';

interface ActivityFeedProps {
  activities: Activity[];
  isLoading?: boolean;
}

export function ActivityFeed({ activities, isLoading }: ActivityFeedProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex gap-3 py-3 animate-pulse">
            <div className="h-10 w-10 rounded-full bg-muted shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-muted rounded w-1/4" />
              <div className="h-4 bg-muted rounded w-3/4" />
              <div className="h-3 bg-muted rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title="No activities yet"
        description="Activities like calls, meetings, and notes will appear here"
      />
    );
  }

  return (
    <div className="space-y-1">
      {activities.map((activity, index) => (
        <div key={activity.id}>
          <ActivityItem activity={activity} />
          {index < activities.length - 1 && <Separator />}
        </div>
      ))}
    </div>
  );
}

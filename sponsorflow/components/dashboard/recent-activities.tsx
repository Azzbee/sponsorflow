'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity } from '@/lib/sample-data';
import {
  FileText,
  Mail,
  Edit,
  MessageSquare,
  ArrowRight
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface RecentActivitiesProps {
  activities: Activity[];
  limit?: number;
}

const ACTIVITY_ICONS = {
  deal_created: FileText,
  deal_updated: Edit,
  stage_changed: ArrowRight,
  note_added: MessageSquare,
  email_sent: Mail,
};

const ACTIVITY_COLORS = {
  deal_created: 'text-green-600 bg-green-50',
  deal_updated: 'text-blue-600 bg-blue-50',
  stage_changed: 'text-purple-600 bg-purple-50',
  note_added: 'text-yellow-600 bg-yellow-50',
  email_sent: 'text-pink-600 bg-pink-50',
};

export function RecentActivities({ activities, limit = 5 }: RecentActivitiesProps) {
  const sortedActivities = [...activities]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, limit);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Latest updates across all deals</CardDescription>
      </CardHeader>
      <CardContent>
        {sortedActivities.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No recent activity
          </div>
        ) : (
          <div className="space-y-4">
            {sortedActivities.map((activity) => {
              const Icon = ACTIVITY_ICONS[activity.type];
              const colorClass = ACTIVITY_COLORS[activity.type];

              return (
                <div key={activity.id} className="flex gap-3">
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full ${colorClass} flex items-center justify-center`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm">
                      <span className="font-medium">{activity.companyName}</span>
                      {' - '}
                      <span className="text-muted-foreground">{activity.description}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {activity.user} • {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

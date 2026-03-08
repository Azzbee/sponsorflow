'use client';

import { useState } from 'react';
import { TeamMemberActivity } from '@/types/company';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { formatDistanceToNow } from 'date-fns';
import { ArrowUpDown, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TeamActivityListProps {
  activities: TeamMemberActivity[];
  className?: string;
}

type SortBy = 'activity_count' | 'last_activity';

const activityTypeLabels: Record<string, string> = {
  email_sent: 'Email',
  email_received: 'Email',
  call: 'Call',
  meeting: 'Meeting',
  note: 'Note',
};

const activityTypeColors: Record<string, string> = {
  email_sent: 'bg-blue-100 text-blue-700',
  email_received: 'bg-blue-100 text-blue-700',
  call: 'bg-green-100 text-green-700',
  meeting: 'bg-purple-100 text-purple-700',
  note: 'bg-gray-100 text-gray-700',
};

export function TeamActivityList({ activities, className }: TeamActivityListProps) {
  const [sortBy, setSortBy] = useState<SortBy>('activity_count');

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const toggleSort = () => {
    setSortBy(prev => (prev === 'activity_count' ? 'last_activity' : 'activity_count'));
  };

  const sortedActivities = [...activities].sort((a, b) => {
    if (sortBy === 'activity_count') {
      return b.activity_count - a.activity_count;
    } else {
      return (
        new Date(b.last_activity_at).getTime() - new Date(a.last_activity_at).getTime()
      );
    }
  });

  if (activities.length === 0) {
    return (
      <Card className={className}>
        <CardContent className="py-8">
          <div className="text-center">
            <Activity className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No team activity yet</p>
            <p className="text-xs text-muted-foreground mt-1">
              Team member interactions with this company will appear here
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={cn('space-y-3', className)}>
      {/* Sort Toggle */}
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">
          {activities.length} team {activities.length === 1 ? 'member' : 'members'}
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleSort}
          className="h-8 gap-2"
        >
          <ArrowUpDown className="h-3.5 w-3.5" />
          <span className="text-xs">
            {sortBy === 'activity_count' ? 'Most Active' : 'Most Recent'}
          </span>
        </Button>
      </div>

      {/* Activity List */}
      <div className="space-y-2">
        {sortedActivities.map((activity, index) => (
          <Card key={activity.user_id} className="hover:shadow-sm transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                {/* Avatar with Rank */}
                <div className="relative">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={activity.user_avatar} alt={activity.user_name} />
                    <AvatarFallback>{getInitials(activity.user_name)}</AvatarFallback>
                  </Avatar>
                  {sortBy === 'activity_count' && index < 3 && (
                    <div
                      className={cn(
                        'absolute -top-1 -right-1 h-5 w-5 rounded-full flex items-center justify-center text-xs font-bold',
                        index === 0 && 'bg-yellow-400 text-yellow-900',
                        index === 1 && 'bg-gray-300 text-gray-700',
                        index === 2 && 'bg-orange-400 text-orange-900'
                      )}
                    >
                      {index + 1}
                    </div>
                  )}
                </div>

                {/* Member Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm truncate">{activity.user_name}</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Last active{' '}
                        {formatDistanceToNow(new Date(activity.last_activity_at), {
                          addSuffix: true,
                        })}
                      </p>
                    </div>
                    <Badge variant="secondary" className="shrink-0">
                      {activity.activity_count} {activity.activity_count === 1 ? 'activity' : 'activities'}
                    </Badge>
                  </div>

                  {/* Activity Types */}
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {activity.activity_types.map(type => (
                      <Badge
                        key={type}
                        variant="secondary"
                        className={cn(
                          'text-xs',
                          activityTypeColors[type] || 'bg-gray-100 text-gray-700'
                        )}
                      >
                        {activityTypeLabels[type] || type}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Summary Stats */}
      <Card className="bg-muted/50">
        <CardContent className="p-4">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-foreground">
                {activities.reduce((sum, a) => sum + a.activity_count, 0)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Total Activities</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {new Set(activities.flatMap(a => a.activity_types)).size}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Activity Types</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

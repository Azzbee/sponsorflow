'use client';

import { TeamActivity } from '@/types/team';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatRelativeTime } from '@/lib/utils';
import {
  FileText,
  Building2,
  Target,
  Bell,
  UserPlus,
  UserX,
  MessageSquare,
  AtSign,
  ArrowRight,
  Archive,
  Edit,
  Trash2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

interface MemberActivityProps {
  activities: TeamActivity[];
  memberId?: string;
  limit?: number;
}

export function MemberActivity({ activities, memberId, limit }: MemberActivityProps) {
  const filteredActivities = memberId
    ? activities.filter((a) => a.memberId === memberId)
    : activities;

  const displayActivities = limit
    ? filteredActivities.slice(0, limit)
    : filteredActivities;

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'created':
        return FileText;
      case 'updated':
        return Edit;
      case 'deleted':
        return Trash2;
      case 'assigned':
        return UserPlus;
      case 'unassigned':
        return UserX;
      case 'commented':
        return MessageSquare;
      case 'mentioned':
        return AtSign;
      case 'moved':
        return ArrowRight;
      case 'archived':
        return Archive;
      case 'invited':
        return UserPlus;
      case 'removed':
        return UserX;
      default:
        return FileText;
    }
  };

  const getTargetIcon = (targetType: string) => {
    switch (targetType) {
      case 'deal':
        return Target;
      case 'company':
        return Building2;
      case 'template':
        return FileText;
      case 'reminder':
        return Bell;
      case 'member':
        return UserPlus;
      default:
        return FileText;
    }
  };

  const getActivityText = (activity: TeamActivity) => {
    const actionText = activity.action;
    const targetText = activity.targetType;

    return (
      <>
        <span className="font-medium">{actionText}</span>{' '}
        {targetText} <span className="font-medium">{activity.targetName}</span>
      </>
    );
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (displayActivities.length === 0) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="text-center text-gray-500">
            <FileText className="h-12 w-12 mx-auto mb-3 text-gray-400" />
            <p>No activity yet</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-4">
            {displayActivities.map((activity) => {
              const ActionIcon = getActionIcon(activity.action);
              const TargetIcon = getTargetIcon(activity.targetType);

              return (
                <div key={activity.id} className="flex gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={activity.memberAvatar} />
                    <AvatarFallback className="text-xs">
                      {getInitials(activity.memberName)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 space-y-1">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm">
                          <span className="font-medium">
                            {activity.memberName}
                          </span>{' '}
                          {getActivityText(activity)}
                        </p>
                        {activity.metadata?.comment && (
                          <p className="text-sm text-gray-600 mt-1 italic">
                            "{activity.metadata.comment}"
                          </p>
                        )}
                        {activity.metadata?.mentions &&
                          activity.metadata.mentions.length > 0 && (
                            <div className="flex items-center gap-1 mt-1">
                              <AtSign className="h-3 w-3 text-blue-500" />
                              <span className="text-xs text-blue-600">
                                Mentioned{' '}
                                {activity.metadata.mentions.length}{' '}
                                {activity.metadata.mentions.length === 1
                                  ? 'person'
                                  : 'people'}
                              </span>
                            </div>
                          )}
                      </div>
                      <div className="flex items-center gap-2">
                        <ActionIcon className="h-4 w-4 text-gray-400" />
                        <TargetIcon className="h-4 w-4 text-gray-400" />
                      </div>
                    </div>
                    <p className="text-xs text-gray-500">
                      {formatRelativeTime(activity.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

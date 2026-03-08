'use client';

import { TeamMember, PresenceStatus } from '@/types/team';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatRelativeTime } from '@/lib/utils';
import { Circle, Clock, Eye } from 'lucide-react';

interface TeamPresenceProps {
  members: TeamMember[];
}

export function TeamPresence({ members }: TeamPresenceProps) {
  const getPresenceColor = (status: PresenceStatus) => {
    switch (status) {
      case 'online':
        return 'text-green-500';
      case 'away':
        return 'text-yellow-500';
      case 'busy':
        return 'text-red-500';
      default:
        return 'text-gray-400';
    }
  };

  const getPresenceLabel = (status: PresenceStatus) => {
    switch (status) {
      case 'online':
        return 'Online';
      case 'away':
        return 'Away';
      case 'busy':
        return 'Busy';
      default:
        return 'Offline';
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const onlineMembers = members.filter((m) => m.presenceStatus === 'online');
  const awayMembers = members.filter((m) => m.presenceStatus === 'away');
  const busyMembers = members.filter((m) => m.presenceStatus === 'busy');
  const offlineMembers = members.filter((m) => m.presenceStatus === 'offline');

  const sortedMembers = [
    ...onlineMembers,
    ...busyMembers,
    ...awayMembers,
    ...offlineMembers,
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Team Presence</CardTitle>
          <Badge variant="secondary">
            {onlineMembers.length} online
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {sortedMembers.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={member.avatar} alt={member.name} />
                    <AvatarFallback className="text-xs">
                      {getInitials(member.name)}
                    </AvatarFallback>
                  </Avatar>
                  <Circle
                    className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 fill-current ${getPresenceColor(
                      member.presenceStatus
                    )}`}
                  />
                </div>

                <div className="flex flex-col">
                  <span className="text-sm font-medium">{member.name}</span>
                  {member.currentlyViewing ? (
                    <div className="flex items-center gap-1 text-xs text-blue-600">
                      <Eye className="h-3 w-3" />
                      <span>Viewing {member.currentlyViewing.name}</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Clock className="h-3 w-3" />
                      <span>{formatRelativeTime(member.lastSeenAt)}</span>
                    </div>
                  )}
                </div>
              </div>

              <Badge
                variant="outline"
                className={`text-xs ${
                  member.presenceStatus === 'online'
                    ? 'border-green-200 text-green-700'
                    : member.presenceStatus === 'busy'
                    ? 'border-red-200 text-red-700'
                    : member.presenceStatus === 'away'
                    ? 'border-yellow-200 text-yellow-700'
                    : 'border-gray-200 text-gray-500'
                }`}
              >
                {getPresenceLabel(member.presenceStatus)}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

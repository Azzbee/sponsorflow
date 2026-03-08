'use client';

import { TeamMember, TeamMemberStats } from '@/types/team';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { formatRoleName, getRoleBadgeVariant } from '@/lib/permissions';
import { formatRelativeTime, formatCurrency } from '@/lib/utils';
import {
  MoreVertical,
  Mail,
  UserX,
  Shield,
  TrendingUp,
  Target,
  Activity,
  Clock,
  Circle,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface MemberCardProps {
  member: TeamMember;
  stats?: TeamMemberStats;
  currentUserRole: 'owner' | 'admin' | 'member' | 'viewer';
  onEdit?: (member: TeamMember) => void;
  onRemove?: (member: TeamMember) => void;
  onChangeRole?: (member: TeamMember) => void;
  onSendMessage?: (member: TeamMember) => void;
}

export function MemberCard({
  member,
  stats,
  currentUserRole,
  onEdit,
  onRemove,
  onChangeRole,
  onSendMessage,
}: MemberCardProps) {
  const canManage = currentUserRole === 'owner' || currentUserRole === 'admin';

  const getPresenceColor = (status: string) => {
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

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-4">
        <div className="flex items-start gap-3">
          <div className="relative">
            <Avatar className="h-12 w-12">
              <AvatarImage src={member.avatar} alt={member.name} />
              <AvatarFallback>{getInitials(member.name)}</AvatarFallback>
            </Avatar>
            <Circle
              className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 fill-current ${getPresenceColor(
                member.presenceStatus
              )}`}
            />
          </div>
          <div>
            <h3 className="font-semibold text-sm">{member.name}</h3>
            <p className="text-xs text-gray-500">{member.email}</p>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant={getRoleBadgeVariant(member.role)} className="text-xs">
                {formatRoleName(member.role)}
              </Badge>
              {member.outOfOffice?.enabled && (
                <Badge variant="outline" className="text-xs">
                  Out of Office
                </Badge>
              )}
            </div>
          </div>
        </div>

        {canManage && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {onSendMessage && (
                <DropdownMenuItem onClick={() => onSendMessage(member)}>
                  <Mail className="mr-2 h-4 w-4" />
                  Send Message
                </DropdownMenuItem>
              )}
              {onChangeRole && (
                <DropdownMenuItem onClick={() => onChangeRole(member)}>
                  <Shield className="mr-2 h-4 w-4" />
                  Change Role
                </DropdownMenuItem>
              )}
              {onEdit && (
                <DropdownMenuItem onClick={() => onEdit(member)}>
                  <Activity className="mr-2 h-4 w-4" />
                  Edit Member
                </DropdownMenuItem>
              )}
              {onRemove && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => onRemove(member)}
                    className="text-red-600"
                  >
                    <UserX className="mr-2 h-4 w-4" />
                    Remove Member
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </CardHeader>

      {stats && (
        <CardContent className="pt-0">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <Target className="h-3 w-3" />
                <span>Active Deals</span>
              </div>
              <p className="text-lg font-semibold">{stats.dealsPending}</p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <TrendingUp className="h-3 w-3" />
                <span>Won Deals</span>
              </div>
              <p className="text-lg font-semibold">{stats.dealsWon}</p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <span className="text-green-600">$</span>
                <span>Total Value</span>
              </div>
              <p className="text-sm font-semibold">
                {formatCurrency(stats.wonValue)}
              </p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <Activity className="h-3 w-3" />
                <span>Conversion</span>
              </div>
              <p className="text-sm font-semibold">
                {stats.conversionRate.toFixed(1)}%
              </p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>Last active</span>
              </div>
              <span>{formatRelativeTime(member.lastSeenAt)}</span>
            </div>
          </div>

          {member.currentlyViewing && (
            <div className="mt-2 p-2 bg-blue-50 rounded text-xs">
              <span className="text-blue-700">
                Currently viewing: {member.currentlyViewing.name}
              </span>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}

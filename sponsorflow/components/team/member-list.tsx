'use client';

import { useState } from 'react';
import { TeamMember, TeamMemberStats } from '@/types/team';
import { MemberCard } from './member-card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, UserPlus, Filter } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';

interface MemberListProps {
  members: TeamMember[];
  memberStats?: Record<string, TeamMemberStats>;
  currentUserRole: 'owner' | 'admin' | 'member' | 'viewer';
  onInvite?: () => void;
  onEdit?: (member: TeamMember) => void;
  onRemove?: (member: TeamMember) => void;
  onChangeRole?: (member: TeamMember) => void;
  onSendMessage?: (member: TeamMember) => void;
}

export function MemberList({
  members,
  memberStats,
  currentUserRole,
  onInvite,
  onEdit,
  onRemove,
  onChangeRole,
  onSendMessage,
}: MemberListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredMembers = members.filter((member) => {
    const matchesSearch =
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.email.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRole = roleFilter === 'all' || member.role === roleFilter;

    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'online' && member.presenceStatus === 'online') ||
      (statusFilter === 'offline' && member.presenceStatus === 'offline');

    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header with Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search members..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="flex gap-2">
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-[140px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="owner">Owner</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="member">Member</SelectItem>
              <SelectItem value="viewer">Viewer</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="online">Online</SelectItem>
              <SelectItem value="offline">Offline</SelectItem>
            </SelectContent>
          </Select>

          {onInvite && (currentUserRole === 'owner' || currentUserRole === 'admin') && (
            <Button onClick={onInvite}>
              <UserPlus className="h-4 w-4 mr-2" />
              Invite Member
            </Button>
          )}
        </div>
      </div>

      {/* Member Count */}
      <div className="text-sm text-gray-500">
        Showing {filteredMembers.length} of {members.length} members
      </div>

      {/* Members Grid */}
      {filteredMembers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMembers.map((member) => (
            <MemberCard
              key={member.id}
              member={member}
              stats={memberStats?.[member.id]}
              currentUserRole={currentUserRole}
              onEdit={onEdit}
              onRemove={onRemove}
              onChangeRole={onChangeRole}
              onSendMessage={onSendMessage}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Search}
          title="No members found"
          description="Try adjusting your search or filters"
        />
      )}
    </div>
  );
}

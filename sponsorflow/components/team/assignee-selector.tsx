'use client';

import { useState } from 'react';
import { TeamMember } from '@/types/team';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { UserPlus, X, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { getAvailableMembers } from '@/lib/team-utils';

interface AssigneeSelectorProps {
  members: TeamMember[];
  selectedMemberId?: string;
  onSelect: (memberId: string | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function AssigneeSelector({
  members,
  selectedMemberId,
  onSelect,
  placeholder = 'Assign to...',
  disabled = false,
}: AssigneeSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const availableMembers = getAvailableMembers(members);
  const selectedMember = members.find((m) => m.id === selectedMemberId);

  const filteredMembers = availableMembers.filter(
    (member) =>
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={disabled} className="gap-2">
          {selectedMember ? (
            <>
              <Avatar className="h-5 w-5">
                <AvatarImage src={selectedMember.avatar} />
                <AvatarFallback className="text-xs">
                  {getInitials(selectedMember.name)}
                </AvatarFallback>
              </Avatar>
              <span>{selectedMember.name}</span>
              <X
                className="h-3 w-3 hover:bg-gray-100 rounded"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(undefined);
                }}
              />
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              <span>{placeholder}</span>
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <div className="p-2">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search members..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 h-8"
            />
          </div>
        </div>
        <DropdownMenuSeparator />
        <div className="max-h-64 overflow-y-auto">
          {filteredMembers.length > 0 ? (
            filteredMembers.map((member) => (
              <DropdownMenuItem
                key={member.id}
                onClick={() => onSelect(member.id)}
                className="gap-2"
              >
                <Avatar className="h-6 w-6">
                  <AvatarImage src={member.avatar} />
                  <AvatarFallback className="text-xs">
                    {getInitials(member.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="text-sm">{member.name}</span>
                  <span className="text-xs text-gray-500">{member.email}</span>
                </div>
              </DropdownMenuItem>
            ))
          ) : (
            <div className="p-4 text-center text-sm text-gray-500">
              No members found
            </div>
          )}
        </div>
        {selectedMemberId && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onSelect(undefined)}
              className="text-red-600"
            >
              <X className="mr-2 h-4 w-4" />
              Clear assignee
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

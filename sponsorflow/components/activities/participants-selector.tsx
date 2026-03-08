'use client';

import { useState, useEffect } from 'react';
import { ParticipantRole, ActivityParticipant } from '@/types/company';
import { TeamMember } from '@/types/team';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { X, UserPlus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Participant {
  userId: string;
  userName: string;
  userAvatar?: string;
  role: ParticipantRole;
}

interface ParticipantsSelectorProps {
  teamMembers: TeamMember[];
  currentUserId?: string;
  selectedParticipants?: Participant[];
  onChange: (participants: Participant[]) => void;
  organizerRequired?: boolean;
  className?: string;
}

const roleLabels: Record<ParticipantRole, string> = {
  organizer: 'Organizer',
  attendee: 'Attendee',
  cc: 'CC',
};

const roleColors: Record<ParticipantRole, string> = {
  organizer: 'bg-blue-100 text-blue-700',
  attendee: 'bg-green-100 text-green-700',
  cc: 'bg-gray-100 text-gray-700',
};

export function ParticipantsSelector({
  teamMembers,
  currentUserId,
  selectedParticipants = [],
  onChange,
  organizerRequired = true,
  className,
}: ParticipantsSelectorProps) {
  const [participants, setParticipants] = useState<Participant[]>(selectedParticipants);
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<ParticipantRole>('attendee');

  // Initialize with current user as organizer if no participants and organizer is required
  useEffect(() => {
    if (
      organizerRequired &&
      participants.length === 0 &&
      currentUserId &&
      teamMembers.length > 0
    ) {
      const currentMember = teamMembers.find(m => m.userId === currentUserId);
      if (currentMember) {
        const initialParticipant: Participant = {
          userId: currentMember.userId,
          userName: currentMember.name,
          userAvatar: currentMember.avatar,
          role: 'organizer',
        };
        setParticipants([initialParticipant]);
        onChange([initialParticipant]);
      }
    }
  }, [currentUserId, teamMembers, organizerRequired, participants.length, onChange]);

  const addParticipant = () => {
    if (!selectedMemberId) return;

    const member = teamMembers.find(m => m.userId === selectedMemberId);
    if (!member) return;

    // Check if already added
    if (participants.some(p => p.userId === selectedMemberId)) {
      return;
    }

    // If adding organizer, change existing organizer to attendee
    let updatedParticipants = [...participants];
    if (selectedRole === 'organizer') {
      updatedParticipants = updatedParticipants.map(p =>
        p.role === 'organizer' ? { ...p, role: 'attendee' as ParticipantRole } : p
      );
    }

    const newParticipant: Participant = {
      userId: member.userId,
      userName: member.name,
      userAvatar: member.avatar,
      role: selectedRole,
    };

    updatedParticipants.push(newParticipant);
    setParticipants(updatedParticipants);
    onChange(updatedParticipants);

    // Reset selection
    setSelectedMemberId('');
    setSelectedRole('attendee');
  };

  const removeParticipant = (userId: string) => {
    const participant = participants.find(p => p.userId === userId);

    // Prevent removing organizer if required
    if (organizerRequired && participant?.role === 'organizer') {
      return;
    }

    const updatedParticipants = participants.filter(p => p.userId !== userId);
    setParticipants(updatedParticipants);
    onChange(updatedParticipants);
  };

  const changeParticipantRole = (userId: string, newRole: ParticipantRole) => {
    let updatedParticipants = [...participants];

    // If changing to organizer, demote existing organizer
    if (newRole === 'organizer') {
      updatedParticipants = updatedParticipants.map(p =>
        p.role === 'organizer' ? { ...p, role: 'attendee' as ParticipantRole } : p
      );
    }

    updatedParticipants = updatedParticipants.map(p =>
      p.userId === userId ? { ...p, role: newRole } : p
    );

    setParticipants(updatedParticipants);
    onChange(updatedParticipants);
  };

  const availableMembers = teamMembers.filter(
    m => !participants.some(p => p.userId === m.userId)
  );

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className={cn('space-y-4', className)}>
      <div>
        <Label className="text-sm font-medium">Participants</Label>
        <p className="text-xs text-muted-foreground mt-1">
          Who was involved in this activity?
        </p>
      </div>

      {/* Selected Participants */}
      {participants.length > 0 && (
        <div className="space-y-2">
          {participants.map(participant => (
            <div
              key={participant.userId}
              className="flex items-center justify-between p-2 border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3 flex-1">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={participant.userAvatar} alt={participant.userName} />
                  <AvatarFallback className="text-xs">
                    {getInitials(participant.userName)}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium">{participant.userName}</span>
              </div>

              <div className="flex items-center gap-2">
                <Select
                  value={participant.role}
                  onValueChange={(value) =>
                    changeParticipantRole(participant.userId, value as ParticipantRole)
                  }
                >
                  <SelectTrigger className="h-7 w-28">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(roleLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeParticipant(participant.userId)}
                  disabled={organizerRequired && participant.role === 'organizer'}
                  className="h-7 w-7 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Participant */}
      {availableMembers.length > 0 && (
        <div className="flex gap-2">
          <Select value={selectedMemberId} onValueChange={setSelectedMemberId}>
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="Select team member..." />
            </SelectTrigger>
            <SelectContent>
              {availableMembers.map(member => (
                <SelectItem key={member.userId} value={member.userId}>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-5 w-5">
                      <AvatarImage src={member.avatar} alt={member.name} />
                      <AvatarFallback className="text-[10px]">
                        {getInitials(member.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span>{member.name}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedRole} onValueChange={(v) => setSelectedRole(v as ParticipantRole)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(roleLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addParticipant}
            disabled={!selectedMemberId}
          >
            <UserPlus className="h-4 w-4" />
          </Button>
        </div>
      )}

      {participants.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-4 border border-dashed rounded-lg">
          No participants added yet
        </p>
      )}
    </div>
  );
}

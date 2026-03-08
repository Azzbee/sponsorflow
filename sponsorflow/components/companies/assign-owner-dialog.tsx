'use client';

import { useState } from 'react';
import { TeamMember } from '@/types/team';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { UserCheck, UserX } from 'lucide-react';

interface AssignOwnerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  companyName: string;
  currentOwnerId?: string;
  currentOwnerName?: string;
  teamMembers: TeamMember[];
  onAssign: (userId: string, userName: string, userAvatar?: string) => Promise<void>;
  onUnassign?: () => Promise<void>;
}

export function AssignOwnerDialog({
  open,
  onOpenChange,
  companyName,
  currentOwnerId,
  currentOwnerName,
  teamMembers,
  onAssign,
  onUnassign,
}: AssignOwnerDialogProps) {
  const [selectedUserId, setSelectedUserId] = useState<string>(currentOwnerId || '');
  const [loading, setLoading] = useState(false);

  const handleAssign = async () => {
    if (!selectedUserId) return;

    setLoading(true);
    try {
      const member = teamMembers.find(m => m.userId === selectedUserId);
      if (member) {
        await onAssign(member.userId, member.name, member.avatar);
        onOpenChange(false);
      }
    } catch (error) {
      console.error('Failed to assign owner:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUnassign = async () => {
    if (!onUnassign) return;

    setLoading(true);
    try {
      await onUnassign();
      setSelectedUserId('');
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to unassign owner:', error);
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const selectedMember = teamMembers.find(m => m.userId === selectedUserId);
  const hasChanged = selectedUserId !== currentOwnerId;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Assign Relationship Owner</DialogTitle>
          <DialogDescription>
            Choose who will be responsible for nurturing the relationship with {companyName}.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Current Owner */}
          {currentOwnerId && currentOwnerName && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">Current Owner</Label>
              <div className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <Avatar className="h-8 w-8">
                  <AvatarImage
                    src={teamMembers.find(m => m.userId === currentOwnerId)?.avatar}
                    alt={currentOwnerName}
                  />
                  <AvatarFallback className="text-xs">
                    {getInitials(currentOwnerName)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm font-medium">{currentOwnerName}</p>
                  <p className="text-xs text-muted-foreground">
                    {teamMembers.find(m => m.userId === currentOwnerId)?.role || 'Member'}
                  </p>
                </div>
                <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                  Current
                </Badge>
              </div>
            </div>
          )}

          {/* Select New Owner */}
          <div className="space-y-2">
            <Label htmlFor="owner-select">
              {currentOwnerId ? 'Reassign to' : 'Assign to'}
            </Label>
            <Select value={selectedUserId} onValueChange={setSelectedUserId}>
              <SelectTrigger id="owner-select">
                <SelectValue placeholder="Select a team member..." />
              </SelectTrigger>
              <SelectContent>
                {teamMembers
                  .filter(m => m.status === 'active')
                  .map(member => (
                    <SelectItem key={member.userId} value={member.userId}>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-5 w-5">
                          <AvatarImage src={member.avatar} alt={member.name} />
                          <AvatarFallback className="text-[10px]">
                            {getInitials(member.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="font-medium">{member.name}</span>
                          <span className="text-xs text-muted-foreground">{member.email}</span>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          {/* Selected Member Preview */}
          {selectedMember && hasChanged && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={selectedMember.avatar} alt={selectedMember.name} />
                  <AvatarFallback>{getInitials(selectedMember.name)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm font-medium">{selectedMember.name}</p>
                  <p className="text-xs text-muted-foreground">{selectedMember.email}</p>
                  <p className="text-xs text-muted-foreground capitalize mt-0.5">
                    {selectedMember.role}
                  </p>
                </div>
                <Badge variant="secondary" className="bg-green-100 text-green-700">
                  New Owner
                </Badge>
              </div>
            </div>
          )}

          {/* Info Box */}
          <div className="bg-muted p-3 rounded-lg">
            <p className="text-sm text-muted-foreground">
              The relationship owner will be responsible for maintaining contact and managing the
              relationship with this company. They'll receive notifications for important updates.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          {currentOwnerId && onUnassign && (
            <Button
              type="button"
              variant="outline"
              onClick={handleUnassign}
              disabled={loading}
              className="text-red-600 hover:text-red-700"
            >
              <UserX className="w-4 h-4 mr-2" />
              Unassign
            </Button>
          )}
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleAssign}
            disabled={!selectedUserId || !hasChanged || loading}
          >
            <UserCheck className="w-4 h-4 mr-2" />
            {loading ? 'Assigning...' : currentOwnerId ? 'Reassign' : 'Assign'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

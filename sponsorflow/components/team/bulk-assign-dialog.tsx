'use client';

import { useState } from 'react';
import { TeamMember } from '@/types/team';
import { Deal } from '@/types/pipeline';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { AssigneeSelector } from './assignee-selector';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Users, Send } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';

interface BulkAssignDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  deals: Deal[];
  members: TeamMember[];
  onAssign: (dealIds: string[], assigneeId: string, notify: boolean, message?: string) => Promise<void>;
}

export function BulkAssignDialog({
  open,
  onOpenChange,
  deals,
  members,
  onAssign,
}: BulkAssignDialogProps) {
  const [selectedAssignee, setSelectedAssignee] = useState<string | undefined>();
  const [notify, setNotify] = useState(true);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalValue = deals.reduce((sum, deal) => sum + deal.amountAsked, 0);

  const handleAssign = async () => {
    if (!selectedAssignee) {
      toast.error('Please select an assignee');
      return;
    }

    setIsSubmitting(true);
    try {
      await onAssign(
        deals.map((d) => d.id),
        selectedAssignee,
        notify,
        message || undefined
      );
      toast.success(`${deals.length} deals assigned successfully`);
      onOpenChange(false);
      // Reset form
      setSelectedAssignee(undefined);
      setNotify(true);
      setMessage('');
    } catch (error) {
      toast.error('Failed to assign deals');
    } finally {
      setIsSubmitting(false);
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Bulk Assign Deals
          </DialogTitle>
          <DialogDescription>
            Assign {deals.length} selected deals to a team member
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Summary */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Deals Selected</p>
                <p className="text-lg font-semibold">{deals.length}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Value</p>
                <p className="text-lg font-semibold">{formatCurrency(totalValue)}</p>
              </div>
            </div>
          </div>

          {/* Selected Deals */}
          <div>
            <Label className="text-sm font-medium mb-2 block">Selected Deals</Label>
            <div className="border rounded-lg max-h-48 overflow-y-auto">
              {deals.map((deal) => (
                <div
                  key={deal.id}
                  className="flex items-center justify-between p-3 border-b last:border-b-0"
                >
                  <div>
                    <p className="text-sm font-medium">{deal.companyName}</p>
                    <p className="text-xs text-gray-500">{deal.contactPerson}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">
                      {formatCurrency(deal.amountAsked)}
                    </p>
                    <Badge variant="outline" className="text-xs">
                      {deal.stage}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Assignee Selector */}
          <div>
            <Label className="text-sm font-medium mb-2 block">Assign To</Label>
            <AssigneeSelector
              members={members}
              selectedMemberId={selectedAssignee}
              onSelect={setSelectedAssignee}
              placeholder="Select team member..."
            />
          </div>

          {/* Notification Settings */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="notify"
                checked={notify}
                onCheckedChange={(checked) => setNotify(checked as boolean)}
              />
              <label
                htmlFor="notify"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Send notification to assignee
              </label>
            </div>

            {notify && (
              <div>
                <Label htmlFor="message" className="text-sm">
                  Optional message
                </Label>
                <Textarea
                  id="message"
                  placeholder="Add a note for the assignee..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={3}
                  className="mt-2"
                />
              </div>
            )}
          </div>

          {/* Preview */}
          {selectedAssignee && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage
                    src={members.find((m) => m.id === selectedAssignee)?.avatar}
                  />
                  <AvatarFallback>
                    {getInitials(
                      members.find((m) => m.id === selectedAssignee)?.name || ''
                    )}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    {members.find((m) => m.id === selectedAssignee)?.name}
                  </p>
                  <p className="text-sm text-blue-700 mt-1">
                    Will be assigned {deals.length} deal{deals.length > 1 ? 's' : ''} worth{' '}
                    {formatCurrency(totalValue)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button onClick={handleAssign} disabled={!selectedAssignee || isSubmitting}>
            <Send className="h-4 w-4 mr-2" />
            {isSubmitting ? 'Assigning...' : `Assign ${deals.length} Deals`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

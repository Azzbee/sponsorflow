'use client';

import { useState } from 'react';
import { ActivityType, CreateActivityInput } from '@/types/activity';
import { TeamMember } from '@/types/team';
import { ParticipantRole } from '@/types/company';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { ParticipantsSelector } from './participants-selector';
import { Phone, Calendar, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ActivityFormProps {
  dealId: string;
  teamMembers?: TeamMember[];
  currentUserId?: string;
  onSubmit: (activity: CreateActivityInput) => void;
  onCancel?: () => void;
}

interface Participant {
  userId: string;
  userName: string;
  userAvatar?: string;
  role: ParticipantRole;
}

export function ActivityForm({
  dealId,
  teamMembers = [],
  currentUserId,
  onSubmit,
  onCancel
}: ActivityFormProps) {
  const [activeTab, setActiveTab] = useState<'note' | 'call' | 'meeting'>('note');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [duration, setDuration] = useState('30');
  const [participants, setParticipants] = useState<Participant[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const activityTypeMap: Record<typeof activeTab, ActivityType> = {
      note: 'note',
      call: 'call',
      meeting: 'meeting',
    };

    const metadata: Record<string, any> = {};

    if (activeTab === 'call' || activeTab === 'meeting') {
      metadata.duration = parseInt(duration);
    }

    if (participants.length > 0) {
      metadata.participants = participants.map(p => ({
        user_id: p.userId,
        user_name: p.userName,
        user_avatar: p.userAvatar,
        role: p.role,
      }));
    }

    onSubmit({
      deal_id: dealId,
      type: activityTypeMap[activeTab],
      subject,
      body,
      metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
    });

    // Reset form
    setSubject('');
    setBody('');
    setDuration('30');
    setParticipants([]);
  };

  const tabConfig = [
    { value: 'note', label: 'Note', icon: FileText },
    { value: 'call', label: 'Call', icon: Phone },
    { value: 'meeting', label: 'Meeting', icon: Calendar },
  ] as const;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
        <TabsList className="grid w-full grid-cols-3">
          {tabConfig.map(({ value, label, icon: Icon }) => (
            <TabsTrigger key={value} value={value} className="flex items-center gap-2">
              <Icon className="h-4 w-4" />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="note" className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="note-subject">Subject</Label>
            <Input
              id="note-subject"
              placeholder="What's this note about?"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="note-body">Notes</Label>
            <textarea
              id="note-body"
              className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Add your notes here..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
            />
          </div>
        </TabsContent>

        <TabsContent value="call" className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="call-subject">Call Summary</Label>
            <Input
              id="call-subject"
              placeholder="Brief summary of the call"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="call-duration">Duration (minutes)</Label>
            <Input
              id="call-duration"
              type="number"
              min="1"
              placeholder="30"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="call-notes">Call Notes</Label>
            <textarea
              id="call-notes"
              className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="What was discussed?"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
            />
          </div>
        </TabsContent>

        <TabsContent value="meeting" className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="meeting-subject">Meeting Title</Label>
            <Input
              id="meeting-subject"
              placeholder="What was the meeting about?"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="meeting-duration">Duration (minutes)</Label>
            <Input
              id="meeting-duration"
              type="number"
              min="1"
              placeholder="60"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="meeting-notes">Meeting Notes</Label>
            <textarea
              id="meeting-notes"
              className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Key takeaways and action items..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
            />
          </div>
        </TabsContent>
      </Tabs>

      {/* Participants Selector - Show for calls and meetings */}
      {teamMembers.length > 0 && (activeTab === 'call' || activeTab === 'meeting') && (
        <>
          <Separator />
          <ParticipantsSelector
            teamMembers={teamMembers}
            currentUserId={currentUserId}
            selectedParticipants={participants}
            onChange={setParticipants}
            organizerRequired={activeTab === 'meeting'}
          />
        </>
      )}

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit">Add Activity</Button>
      </div>
    </form>
  );
}

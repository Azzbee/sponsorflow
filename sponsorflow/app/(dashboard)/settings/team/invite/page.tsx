'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { InviteForm } from '@/components/team/invite-form';
import { TeamRole, TeamInvite } from '@/types/team';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatRelativeTime } from '@/lib/utils';

// Mock pending invites
const mockPendingInvites: TeamInvite[] = [
  {
    id: '1',
    organizationId: 'org-1',
    email: 'newuser@example.com',
    role: 'member',
    status: 'pending',
    invitedBy: 'user-1',
    invitedByName: 'John Doe',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5),
    token: 'invite-token-1',
  },
  {
    id: '2',
    organizationId: 'org-1',
    email: 'developer@example.com',
    role: 'admin',
    status: 'pending',
    invitedBy: 'user-1',
    invitedByName: 'John Doe',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12),
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 6.5),
    token: 'invite-token-2',
  },
];

export default function TeamInvitePage() {
  const router = useRouter();
  const [pendingInvites, setPendingInvites] = useState<TeamInvite[]>(mockPendingInvites);
  const currentUserRole: TeamRole = 'owner'; // Get from auth context

  const handleSubmit = async (invites: Array<{ email: string; role: TeamRole }>) => {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    toast.success(`${invites.length} invitation${invites.length > 1 ? 's' : ''} sent successfully!`);

    // Redirect back to team page
    router.push('/settings/team');
  };

  const handleCancel = () => {
    router.back();
  };

  const handleRevokeInvite = async (inviteId: string) => {
    if (window.confirm('Are you sure you want to revoke this invitation?')) {
      setPendingInvites(pendingInvites.filter((inv) => inv.id !== inviteId));
      toast.success('Invitation revoked');
    }
  };

  const handleResendInvite = async (inviteId: string) => {
    toast.success('Invitation resent');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Invite Team Members</h1>
          <p className="text-gray-600 mt-1">
            Send invitations to add new members to your team
          </p>
        </div>
      </div>

      {/* Invite Form */}
      <InviteForm
        currentUserRole={currentUserRole}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
      />

      {/* Pending Invites */}
      {pendingInvites.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Pending Invitations</CardTitle>
            <CardDescription>
              Invitations that have been sent but not yet accepted
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingInvites.map((invite) => (
                <div
                  key={invite.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{invite.email}</p>
                      <Badge variant="secondary">
                        {invite.role}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {invite.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      Invited by {invite.invitedByName} •{' '}
                      {formatRelativeTime(invite.createdAt)}
                    </p>
                    <p className="text-xs text-gray-500">
                      Expires {formatRelativeTime(invite.expiresAt)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleResendInvite(invite.id)}
                    >
                      Resend
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRevokeInvite(invite.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      Revoke
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

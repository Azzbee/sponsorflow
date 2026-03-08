'use client';

import { useState } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { TeamMember, TeamMemberStats, TeamRole } from '@/types/team';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RoleSelector } from '@/components/team/role-selector';
import { MemberActivity } from '@/components/team/member-activity';
import { formatRoleName, getRoleBadgeVariant } from '@/lib/permissions';
import { formatRelativeTime, formatCurrency } from '@/lib/utils';
import {
  ArrowLeft,
  Mail,
  Clock,
  TrendingUp,
  Target,
  Activity,
  Shield,
  Calendar,
  UserX,
  Save,
  Circle,
} from 'lucide-react';
import { toast } from 'sonner';
import { Separator } from '@/components/ui/separator';

// Mock data - replace with real data fetching
const mockMember: TeamMember = {
  id: '2',
  userId: 'user-2',
  organizationId: 'org-1',
  email: 'sarah@sponsorflow.com',
  name: 'Sarah Johnson',
  role: 'admin',
  status: 'active',
  presenceStatus: 'online',
  lastSeenAt: new Date(),
  joinedAt: new Date('2024-02-01'),
  invitedBy: '1',
  bio: 'Senior account manager with 5+ years of experience in sponsorship sales',
  timezone: 'America/New_York',
};

const mockStats: TeamMemberStats = {
  memberId: '2',
  dealsCreated: 38,
  dealsWon: 19,
  dealsPending: 10,
  totalValue: 720000,
  wonValue: 410000,
  conversionRate: 50.0,
  activitiesCount: 198,
  averageResponseTime: 3.8,
  lastActivityAt: new Date(),
};

const mockActivities = [
  {
    id: '1',
    memberId: '2',
    memberName: 'Sarah Johnson',
    action: 'created' as const,
    targetType: 'deal' as const,
    targetId: 'deal-1',
    targetName: 'Tech Corp Sponsorship',
    createdAt: new Date(Date.now() - 1000 * 60 * 5),
  },
  {
    id: '2',
    memberId: '2',
    memberName: 'Sarah Johnson',
    action: 'commented' as const,
    targetType: 'deal' as const,
    targetId: 'deal-2',
    targetName: 'Media Group Deal',
    metadata: {
      comment: 'Following up next week',
    },
    createdAt: new Date(Date.now() - 1000 * 60 * 45),
  },
  {
    id: '3',
    memberId: '2',
    memberName: 'Sarah Johnson',
    action: 'moved' as const,
    targetType: 'deal' as const,
    targetId: 'deal-3',
    targetName: 'Sports LLC Sponsorship',
    createdAt: new Date(Date.now() - 1000 * 60 * 120),
  },
];

export default function TeamMemberDetailPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const memberId = params?.id as string;
  const action = searchParams?.get('action');

  const [member, setMember] = useState<TeamMember>(mockMember);
  const [stats] = useState<TeamMemberStats>(mockStats);
  const [isEditing, setIsEditing] = useState(action === 'change-role');
  const [editedRole, setEditedRole] = useState<TeamRole>(member.role);

  const currentUserRole: TeamRole = 'owner'; // Get from auth context

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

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

  const handleSaveRole = async () => {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500));

    setMember({ ...member, role: editedRole });
    setIsEditing(false);
    toast.success('Role updated successfully');
  };

  const handleRemoveMember = async () => {
    if (
      window.confirm(
        `Are you sure you want to remove ${member.name} from the team? This action cannot be undone.`
      )
    ) {
      toast.success(`${member.name} has been removed from the team`);
      router.push('/settings/team');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div className="relative">
            <Avatar className="h-16 w-16">
              <AvatarImage src={member.avatar} alt={member.name} />
              <AvatarFallback>{getInitials(member.name)}</AvatarFallback>
            </Avatar>
            <Circle
              className={`absolute bottom-0 right-0 h-4 w-4 fill-current border-2 border-white rounded-full ${getPresenceColor(
                member.presenceStatus
              )}`}
            />
          </div>
          <div>
            <h1 className="text-2xl font-bold">{member.name}</h1>
            <p className="text-gray-600">{member.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant={getRoleBadgeVariant(member.role)}>
                {formatRoleName(member.role)}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {member.status}
              </Badge>
            </div>
          </div>
        </div>

        {currentUserRole === 'owner' || currentUserRole === 'admin' ? (
          <Button
            variant="destructive"
            onClick={handleRemoveMember}
          >
            <UserX className="h-4 w-4 mr-2" />
            Remove Member
          </Button>
        ) : null}
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Deals</CardTitle>
            <Target className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.dealsPending}</div>
            <p className="text-xs text-gray-500 mt-1">Currently working on</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Won Deals</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.dealsWon}</div>
            <p className="text-xs text-gray-500 mt-1">
              {formatCurrency(stats.wonValue)} total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <Activity className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.conversionRate}%</div>
            <p className="text-xs text-gray-500 mt-1">Win rate</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Response Time</CardTitle>
            <Clock className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.averageResponseTime}h</div>
            <p className="text-xs text-gray-500 mt-1">Average</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="details" className="space-y-6">
        <TabsList>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Member Information</CardTitle>
              <CardDescription>Personal and professional details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm text-gray-500">Email</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <Mail className="h-4 w-4 text-gray-400" />
                    <span className="text-sm">{member.email}</span>
                  </div>
                </div>

                <div>
                  <Label className="text-sm text-gray-500">Joined</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <span className="text-sm">
                      {formatRelativeTime(member.joinedAt)}
                    </span>
                  </div>
                </div>

                <div>
                  <Label className="text-sm text-gray-500">Last Seen</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span className="text-sm">
                      {formatRelativeTime(member.lastSeenAt)}
                    </span>
                  </div>
                </div>

                <div>
                  <Label className="text-sm text-gray-500">Timezone</Label>
                  <span className="text-sm block mt-1">
                    {member.timezone || 'Not set'}
                  </span>
                </div>
              </div>

              {member.bio && (
                <>
                  <Separator />
                  <div>
                    <Label className="text-sm text-gray-500">Bio</Label>
                    <p className="text-sm mt-1">{member.bio}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity">
          <MemberActivity activities={mockActivities} memberId={member.id} />
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Role & Permissions</CardTitle>
              <CardDescription>
                Manage this member's role and access level
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isEditing ? (
                <>
                  <RoleSelector
                    currentRole={currentUserRole}
                    selectedRole={editedRole}
                    onChange={setEditedRole}
                  />
                  <div className="flex gap-2">
                    <Button onClick={handleSaveRole}>
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsEditing(false);
                        setEditedRole(member.role);
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm text-gray-500">Current Role</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Shield className="h-4 w-4 text-gray-400" />
                      <Badge variant={getRoleBadgeVariant(member.role)}>
                        {formatRoleName(member.role)}
                      </Badge>
                    </div>
                  </div>
                  {(currentUserRole === 'owner' || currentUserRole === 'admin') && (
                    <Button onClick={() => setIsEditing(true)}>
                      Change Role
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-red-200">
            <CardHeader>
              <CardTitle className="text-red-600">Danger Zone</CardTitle>
              <CardDescription>
                Irreversible actions for this team member
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="destructive"
                onClick={handleRemoveMember}
              >
                <UserX className="h-4 w-4 mr-2" />
                Remove from Team
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

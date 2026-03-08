'use client';

import { useState, useEffect } from 'react';
import { CompanyRelationship, TeamMemberActivity } from '@/types/company';
import { TeamMember } from '@/types/team';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { TeamActivityList } from './team-activity-list';
import { AssignOwnerDialog } from './assign-owner-dialog';
import { useCompanyRelationships } from '@/hooks/use-company-relationships';
import { formatDistanceToNow, format } from 'date-fns';
import {
  UserCheck,
  Clock,
  Activity,
  Users,
  Mail,
  Phone,
  Calendar,
  FileText,
  AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface RelationshipTrackerProps {
  companyId: string;
  companyName: string;
  teamMembers: TeamMember[];
  currentUserId?: string;
  className?: string;
}

const activityIcons: Record<string, React.ElementType> = {
  email_sent: Mail,
  email_received: Mail,
  call: Phone,
  meeting: Calendar,
  note: FileText,
};

export function RelationshipTracker({
  companyId,
  companyName,
  teamMembers,
  currentUserId,
  className,
}: RelationshipTrackerProps) {
  const [relationship, setRelationship] = useState<CompanyRelationship | null>(null);
  const [teamActivity, setTeamActivity] = useState<TeamMemberActivity[]>([]);
  const [activityTimeline, setActivityTimeline] = useState<any[]>([]);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const {
    loading,
    error,
    fetchRelationshipData,
    assignOwner,
    unassignOwner,
  } = useCompanyRelationships();

  useEffect(() => {
    loadData();
  }, [companyId]);

  const loadData = async () => {
    const data = await fetchRelationshipData(companyId);
    if (data) {
      setRelationship(data.relationship);
      setTeamActivity(data.teamActivity);
      setActivityTimeline(data.activityTimeline.slice(0, 10)); // Show last 10 activities
    }
    setIsInitialLoad(false);
  };

  const handleAssignOwner = async (userId: string, userName: string, userAvatar?: string) => {
    const success = await assignOwner(companyId, userId, userName, userAvatar);
    if (success) {
      await loadData();
    }
  };

  const handleUnassignOwner = async () => {
    const success = await unassignOwner(companyId);
    if (success) {
      await loadData();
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

  if (isInitialLoad && loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Relationship Management</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-40 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardContent className="py-8">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={loadData}
              className="mt-4"
            >
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const hasOwner = relationship?.assigned_to;
  const hasActivity = teamActivity.length > 0;

  return (
    <>
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Relationship Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Relationship Owner */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <UserCheck className="h-4 w-4" />
                Relationship Owner
              </h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAssignDialog(true)}
              >
                {hasOwner ? 'Reassign' : 'Assign Owner'}
              </Button>
            </div>

            {hasOwner ? (
              <div className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <Avatar className="h-12 w-12">
                  <AvatarImage
                    src={relationship.assigned_to_avatar}
                    alt={relationship.assigned_to_name || 'Owner'}
                  />
                  <AvatarFallback>
                    {getInitials(relationship.assigned_to_name || 'UN')}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-medium">{relationship.assigned_to_name}</p>
                  <p className="text-sm text-muted-foreground">
                    Responsible for nurturing this relationship
                  </p>
                </div>
                <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                  Owner
                </Badge>
              </div>
            ) : (
              <div className="p-4 border border-dashed rounded-lg text-center">
                <UserCheck className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">
                  No relationship owner assigned
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Assign someone to manage this relationship
                </p>
              </div>
            )}
          </div>

          <Separator />

          {/* Last Contact */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Last Contact
            </h3>

            {relationship?.last_contact_at ? (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback>
                      {getInitials(relationship.last_contact_by_name || 'UN')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium">{relationship.last_contact_by_name}</p>
                      {relationship.last_contact_type && (
                        <Badge variant="secondary" className="text-xs">
                          {relationship.last_contact_type.replace('_', ' ')}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {formatDistanceToNow(new Date(relationship.last_contact_at), {
                        addSuffix: true,
                      })}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(relationship.last_contact_at), 'PPpp')}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 border border-dashed rounded-lg text-center">
                <Clock className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No contact activity yet</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Log an activity to track contact history
                </p>
              </div>
            )}
          </div>

          <Separator />

          {/* Team Activity Summary */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Team Activity
            </h3>
            <TeamActivityList activities={teamActivity} />
          </div>

          {/* Activity Timeline */}
          {activityTimeline.length > 0 && (
            <>
              <Separator />
              <div className="space-y-3">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Recent Activity Timeline
                </h3>
                <div className="space-y-3">
                  {activityTimeline.map((activity, index) => {
                    const Icon = activityIcons[activity.activity_type] || FileText;
                    return (
                      <div
                        key={activity.id}
                        className={cn(
                          'flex gap-3 pb-3',
                          index < activityTimeline.length - 1 && 'border-b'
                        )}
                      >
                        <div className="relative">
                          <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                            <Icon className="h-4 w-4 text-muted-foreground" />
                          </div>
                          {index < activityTimeline.length - 1 && (
                            <div className="absolute left-4 top-8 bottom-0 w-px bg-border" />
                          )}
                        </div>
                        <div className="flex-1 pt-0.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <p className="text-sm font-medium">{activity.subject}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <Avatar className="h-5 w-5">
                                  <AvatarImage
                                    src={activity.user_avatar}
                                    alt={activity.user_name}
                                  />
                                  <AvatarFallback className="text-[10px]">
                                    {getInitials(activity.user_name)}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="text-xs text-muted-foreground">
                                  {activity.user_name}
                                </span>
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground whitespace-nowrap">
                              {formatDistanceToNow(new Date(activity.created_at), {
                                addSuffix: true,
                              })}
                            </p>
                          </div>
                          {activity.participants && activity.participants.length > 0 && (
                            <div className="flex items-center gap-1 mt-2">
                              <Users className="h-3 w-3 text-muted-foreground" />
                              <p className="text-xs text-muted-foreground">
                                {activity.participants.length} participant
                                {activity.participants.length > 1 ? 's' : ''}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <AssignOwnerDialog
        open={showAssignDialog}
        onOpenChange={setShowAssignDialog}
        companyName={companyName}
        currentOwnerId={relationship?.assigned_to}
        currentOwnerName={relationship?.assigned_to_name}
        teamMembers={teamMembers}
        onAssign={handleAssignOwner}
        onUnassign={handleUnassignOwner}
      />
    </>
  );
}

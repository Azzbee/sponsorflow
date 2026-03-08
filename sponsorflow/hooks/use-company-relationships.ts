'use client';

import { useState, useCallback } from 'react';
import {
  CompanyRelationship,
  TeamMemberActivity,
  ActivityParticipant,
  ParticipantRole
} from '@/types/company';
import { TeamMember } from '@/types/team';

interface RelationshipData {
  relationship: CompanyRelationship;
  teamActivity: TeamMemberActivity[];
  activityTimeline: ActivityTimelineItem[];
}

interface ActivityTimelineItem {
  id: string;
  user_id: string;
  user_name: string;
  user_avatar?: string;
  activity_type: string;
  subject: string;
  created_at: string;
  participants?: ActivityParticipant[];
}

export function useCompanyRelationships() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Fetch relationship data for a company
   */
  const fetchRelationshipData = useCallback(async (companyId: string): Promise<RelationshipData | null> => {
    setLoading(true);
    setError(null);

    try {
      // In a real app, this would be an API call
      // For now, simulate with local storage
      const relationshipKey = `company_relationship_${companyId}`;
      const activityKey = `company_activities_${companyId}`;

      const storedRelationship = localStorage.getItem(relationshipKey);
      const storedActivities = localStorage.getItem(activityKey);

      const relationship: CompanyRelationship = storedRelationship
        ? JSON.parse(storedRelationship)
        : {};

      const activities: ActivityTimelineItem[] = storedActivities
        ? JSON.parse(storedActivities)
        : [];

      // Calculate team activity stats
      const teamActivityMap = new Map<string, TeamMemberActivity>();

      activities.forEach(activity => {
        const userId = activity.user_id;

        if (!teamActivityMap.has(userId)) {
          teamActivityMap.set(userId, {
            user_id: userId,
            user_name: activity.user_name,
            user_avatar: activity.user_avatar,
            activity_count: 0,
            last_activity_at: activity.created_at,
            activity_types: [],
          });
        }

        const member = teamActivityMap.get(userId)!;
        member.activity_count++;

        if (!member.activity_types.includes(activity.activity_type)) {
          member.activity_types.push(activity.activity_type);
        }

        if (new Date(activity.created_at) > new Date(member.last_activity_at)) {
          member.last_activity_at = activity.created_at;
        }
      });

      const teamActivity = Array.from(teamActivityMap.values())
        .sort((a, b) => b.activity_count - a.activity_count);

      return {
        relationship,
        teamActivity,
        activityTimeline: activities.sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        ),
      };
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch relationship data');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Assign a team member as the relationship owner for a company
   */
  const assignOwner = useCallback(async (
    companyId: string,
    userId: string,
    userName: string,
    userAvatar?: string
  ): Promise<boolean> => {
    setLoading(true);
    setError(null);

    try {
      // In a real app, this would be an API call
      const relationshipKey = `company_relationship_${companyId}`;
      const storedRelationship = localStorage.getItem(relationshipKey);

      const relationship: CompanyRelationship = storedRelationship
        ? JSON.parse(storedRelationship)
        : {};

      relationship.assigned_to = userId;
      relationship.assigned_to_name = userName;
      relationship.assigned_to_avatar = userAvatar;

      localStorage.setItem(relationshipKey, JSON.stringify(relationship));

      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign owner');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Unassign the relationship owner
   */
  const unassignOwner = useCallback(async (companyId: string): Promise<boolean> => {
    setLoading(true);
    setError(null);

    try {
      const relationshipKey = `company_relationship_${companyId}`;
      const storedRelationship = localStorage.getItem(relationshipKey);

      const relationship: CompanyRelationship = storedRelationship
        ? JSON.parse(storedRelationship)
        : {};

      delete relationship.assigned_to;
      delete relationship.assigned_to_name;
      delete relationship.assigned_to_avatar;

      localStorage.setItem(relationshipKey, JSON.stringify(relationship));

      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to unassign owner');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Get team activity for a company
   */
  const getTeamActivity = useCallback(async (companyId: string): Promise<TeamMemberActivity[]> => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchRelationshipData(companyId);
      return data?.teamActivity || [];
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch team activity');
      return [];
    } finally {
      setLoading(false);
    }
  }, [fetchRelationshipData]);

  /**
   * Add participants to an activity
   */
  const addActivityParticipants = useCallback(async (
    activityId: string,
    participants: Array<{ userId: string; userName: string; userAvatar?: string; role: ParticipantRole }>
  ): Promise<boolean> => {
    setLoading(true);
    setError(null);

    try {
      // In a real app, this would be an API call
      const participantsKey = `activity_participants_${activityId}`;

      const activityParticipants: ActivityParticipant[] = participants.map((p, index) => ({
        id: `participant-${activityId}-${index}`,
        activity_id: activityId,
        user_id: p.userId,
        user_name: p.userName,
        user_avatar: p.userAvatar,
        role: p.role,
      }));

      localStorage.setItem(participantsKey, JSON.stringify(activityParticipants));

      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add activity participants');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Log a contact activity and update relationship data
   */
  const logContactActivity = useCallback(async (
    companyId: string,
    activity: {
      id: string;
      userId: string;
      userName: string;
      userAvatar?: string;
      activityType: string;
      subject: string;
      participants?: ActivityParticipant[];
    }
  ): Promise<boolean> => {
    setLoading(true);
    setError(null);

    try {
      // Update relationship last contact
      const relationshipKey = `company_relationship_${companyId}`;
      const storedRelationship = localStorage.getItem(relationshipKey);
      const relationship: CompanyRelationship = storedRelationship
        ? JSON.parse(storedRelationship)
        : {};

      relationship.last_contact_at = new Date().toISOString();
      relationship.last_contact_by = activity.userId;
      relationship.last_contact_by_name = activity.userName;
      relationship.last_contact_type = activity.activityType;

      localStorage.setItem(relationshipKey, JSON.stringify(relationship));

      // Add to activity timeline
      const activityKey = `company_activities_${companyId}`;
      const storedActivities = localStorage.getItem(activityKey);
      const activities: ActivityTimelineItem[] = storedActivities
        ? JSON.parse(storedActivities)
        : [];

      activities.unshift({
        id: activity.id,
        user_id: activity.userId,
        user_name: activity.userName,
        user_avatar: activity.userAvatar,
        activity_type: activity.activityType,
        subject: activity.subject,
        created_at: new Date().toISOString(),
        participants: activity.participants,
      });

      // Keep only last 100 activities
      if (activities.length > 100) {
        activities.splice(100);
      }

      localStorage.setItem(activityKey, JSON.stringify(activities));

      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to log contact activity');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    fetchRelationshipData,
    assignOwner,
    unassignOwner,
    getTeamActivity,
    addActivityParticipants,
    logContactActivity,
  };
}

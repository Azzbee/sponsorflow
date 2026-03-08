'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';

export type TeamRole = 'owner' | 'admin' | 'member' | 'viewer';
export type MemberStatus = 'active' | 'invited' | 'suspended';

export interface TeamMember {
  id: string;
  userId: string;
  organizationId: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  role: TeamRole;
  status: MemberStatus;
  joinedAt: Date;
  invitedBy: string | null;
  invitedAt: Date | null;
  lastSeenAt: Date | null;
}

export interface TeamInvitation {
  id: string;
  organizationId: string;
  email: string;
  role: TeamRole;
  invitedBy: string;
  invitedByName: string | null;
  invitedAt: Date;
  expiresAt: Date;
  status: 'pending' | 'accepted' | 'expired';
}

export function useTeamManagement() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [invitations, setInvitations] = useState<TeamInvitation[]>([]);
  const [organizationId, setOrganizationId] = useState<string | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<TeamRole>('member');
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  // Get user's organization
  useEffect(() => {
    const getOrganization = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: membership } = await supabase
        .from('memberships')
        .select('organization_id, role')
        .eq('user_id', user.id)
        .single();

      if (membership) {
        setOrganizationId(membership.organization_id);
        setCurrentUserRole(membership.role as TeamRole);
      }
    };

    getOrganization();
  }, []);

  // Load team members
  useEffect(() => {
    if (!organizationId) return;

    const loadMembers = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('memberships')
          .select(`
            id,
            user_id,
            organization_id,
            role,
            joined_at,
            invited_by,
            users!memberships_user_id_fkey(
              id,
              email,
              full_name,
              avatar_url,
              last_seen_at
            )
          `)
          .eq('organization_id', organizationId)
          .order('joined_at', { ascending: true });

        if (error) throw error;

        const teamMembers = (data || []).map((m: any) => ({
          id: m.id,
          userId: m.user_id,
          organizationId: m.organization_id,
          email: m.users?.email || '',
          fullName: m.users?.full_name || null,
          avatarUrl: m.users?.avatar_url || null,
          role: m.role as TeamRole,
          status: 'active' as MemberStatus,
          joinedAt: new Date(m.joined_at),
          invitedBy: m.invited_by,
          invitedAt: null,
          lastSeenAt: m.users?.last_seen_at ? new Date(m.users.last_seen_at) : null,
        }));

        setMembers(teamMembers);
      } catch (error) {
        console.error('Error loading members:', error);
      } finally {
        setLoading(false);
      }
    };

    loadMembers();

    // Real-time subscription for memberships
    const subscription = supabase
      .channel('team_memberships')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'memberships',
          filter: `organization_id=eq.${organizationId}`,
        },
        () => {
          loadMembers(); // Reload when memberships change
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [organizationId]);

  // Invite team member
  const inviteMember = useCallback(
    async (email: string, role: TeamRole) => {
      if (!organizationId) throw new Error('No organization found');

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user found');

      // Check if user already exists
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('email', email)
        .single();

      if (existingUser) {
        // Check if already a member
        const { data: existingMembership } = await supabase
          .from('memberships')
          .select('id')
          .eq('organization_id', organizationId)
          .eq('user_id', existingUser.id)
          .single();

        if (existingMembership) {
          throw new Error('User is already a member of this organization');
        }

        // Add existing user as member
        const { data, error } = await supabase
          .from('memberships')
          .insert({
            organization_id: organizationId,
            user_id: existingUser.id,
            role,
            invited_by: user.id,
          })
          .select()
          .single();

        if (error) throw error;

        return data;
      } else {
        // Create invitation for new user
        // Note: You'll need to create an invitations table
        // For now, we'll just throw an error
        throw new Error('Invitation system not yet implemented. User must sign up first.');
      }
    },
    [organizationId, supabase]
  );

  // Update member role
  const updateMemberRole = useCallback(
    async (memberId: string, newRole: TeamRole) => {
      const { error } = await supabase
        .from('memberships')
        .update({ role: newRole })
        .eq('id', memberId);

      if (error) {
        console.error('Error updating role:', error);
        throw error;
      }
    },
    [supabase]
  );

  // Remove member
  const removeMember = useCallback(
    async (memberId: string) => {
      const { error } = await supabase
        .from('memberships')
        .delete()
        .eq('id', memberId);

      if (error) {
        console.error('Error removing member:', error);
        throw error;
      }
    },
    [supabase]
  );

  // Check if current user can perform action
  const canManageMembers = useCallback(() => {
    return currentUserRole === 'owner' || currentUserRole === 'admin';
  }, [currentUserRole]);

  const canManageRoles = useCallback(() => {
    return currentUserRole === 'owner';
  }, [currentUserRole]);

  return {
    members,
    invitations,
    currentUserRole,
    loading,
    inviteMember,
    updateMemberRole,
    removeMember,
    canManageMembers,
    canManageRoles,
  };
}

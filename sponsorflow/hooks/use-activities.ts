'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';

export function useActivities(dealId?: string) {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [organizationId, setOrganizationId] = useState<string | null>(null);
  const supabase = createClient();

  // Get user's organization
  useEffect(() => {
    const getOrganization = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: membership } = await supabase
        .from('memberships')
        .select('organization_id')
        .eq('user_id', user.id)
        .single();

      if (membership) {
        setOrganizationId(membership.organization_id);
      }
    };

    getOrganization();
  }, []);

  // Load activities from Supabase
  useEffect(() => {
    if (!organizationId) return;

    const loadActivities = async () => {
      setLoading(true);
      try {
        let query = supabase
          .from('activities')
          .select(`
            *,
            user:users!activities_user_id_fkey(id, full_name, email),
            deal:deals!activities_deal_id_fkey(id, title, company:companies(name))
          `)
          .eq('organization_id', organizationId);

        if (dealId) {
          query = query.eq('deal_id', dealId);
        }

        const { data, error } = await query.order('created_at', { ascending: false });

        if (error) throw error;

        const activitiesWithDates = (data || []).map((a: any) => ({
          id: a.id,
          dealId: a.deal_id,
          organizationId: a.organization_id,
          userId: a.user_id,
          type: a.type,
          subject: a.subject,
          body: a.body,
          durationMinutes: a.duration_minutes,
          metadata: a.metadata || {},
          createdAt: new Date(a.created_at),
          user: a.user ? {
            id: a.user.id,
            fullName: a.user.full_name,
            email: a.user.email,
          } : null,
          deal: a.deal ? {
            id: a.deal.id,
            title: a.deal.title,
            companyName: a.deal.company?.name,
          } : null,
        }));

        setActivities(activitiesWithDates);
      } catch (error) {
        console.error('Error loading activities:', error);
      } finally {
        setLoading(false);
      }
    };

    loadActivities();

    // Real-time subscription
    const channelName = dealId ? `activities_deal_${dealId}` : 'activities_all';
    const subscription = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'activities',
          filter: dealId 
            ? `deal_id=eq.${dealId}`
            : `organization_id=eq.${organizationId}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            loadActivities(); // Reload to get related data
          } else if (payload.eventType === 'UPDATE') {
            setActivities((prev) =>
              prev.map((a) =>
                a.id === payload.new.id
                  ? {
                      ...a,
                      type: payload.new.type,
                      subject: payload.new.subject,
                      body: payload.new.body,
                      durationMinutes: payload.new.duration_minutes,
                      metadata: payload.new.metadata || {},
                    }
                  : a
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setActivities((prev) => prev.filter((a) => a.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [organizationId, dealId]);

  // Create activity
  const createActivity = useCallback(
    async (activityData: any) => {
      if (!organizationId) throw new Error('No organization found');

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user found');

      const { data, error } = await supabase
        .from('activities')
        .insert({
          organization_id: organizationId,
          deal_id: activityData.dealId,
          user_id: user.id,
          type: activityData.type,
          subject: activityData.subject,
          body: activityData.body,
          duration_minutes: activityData.durationMinutes,
          metadata: activityData.metadata || {},
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating activity:', error);
        throw error;
      }

      return data;
    },
    [organizationId, supabase]
  );

  // Update activity
  const updateActivity = useCallback(
    async (id: string, updates: any) => {
      const { error } = await supabase
        .from('activities')
        .update({
          type: updates.type,
          subject: updates.subject,
          body: updates.body,
          duration_minutes: updates.durationMinutes,
          metadata: updates.metadata,
        })
        .eq('id', id);

      if (error) {
        console.error('Error updating activity:', error);
        throw error;
      }
    },
    [supabase]
  );

  // Delete activity
  const deleteActivity = useCallback(
    async (id: string) => {
      const { error } = await supabase
        .from('activities')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting activity:', error);
        throw error;
      }
    },
    [supabase]
  );

  // Get activities by deal
  const getActivitiesByDeal = useCallback(
    (dealId: string) => {
      return activities.filter((a) => a.dealId === dealId);
    },
    [activities]
  );

  // Get activities by type
  const getActivitiesByType = useCallback(
    (type: string) => {
      return activities.filter((a) => a.type === type);
    },
    [activities]
  );

  return {
    activities,
    loading,
    createActivity,
    updateActivity,
    deleteActivity,
    getActivitiesByDeal,
    getActivitiesByType,
  };
}

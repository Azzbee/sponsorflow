'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';

export function useReminders(dealId?: string) {
  const [reminders, setReminders] = useState<any[]>([]);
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

  // Load reminders from Supabase
  useEffect(() => {
    if (!organizationId) return;

    const loadReminders = async () => {
      setLoading(true);
      try {
        let query = supabase
          .from('reminders')
          .select(`
            *,
            deal:deals!reminders_deal_id_fkey(id, title),
            assignedUser:users!reminders_assigned_to_fkey(id, full_name, email)
          `)
          .eq('organization_id', organizationId);

        if (dealId) {
          query = query.eq('deal_id', dealId);
        }

        const { data, error } = await query.order('due_at', { ascending: true });

        if (error) throw error;

        const remindersWithDates = (data || []).map((r: any) => ({
          id: r.id,
          dealId: r.deal_id,
          organizationId: r.organization_id,
          assignedTo: r.assigned_to,
          title: r.title,
          description: r.description,
          dueAt: new Date(r.due_at),
          completedAt: r.completed_at ? new Date(r.completed_at) : null,
          priority: r.priority,
          metadata: r.metadata || {},
          createdAt: new Date(r.created_at),
          updatedAt: new Date(r.updated_at),
          deal: r.deal ? {
            id: r.deal.id,
            title: r.deal.title,
          } : null,
          assignedUser: r.assignedUser ? {
            id: r.assignedUser.id,
            fullName: r.assignedUser.full_name,
            email: r.assignedUser.email,
          } : null,
        }));

        setReminders(remindersWithDates);
      } catch (error) {
        console.error('Error loading reminders:', error);
      } finally {
        setLoading(false);
      }
    };

    loadReminders();

    // Real-time subscription
    const channelName = dealId ? `reminders_deal_${dealId}` : 'reminders_all';
    const subscription = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'reminders',
          filter: dealId 
            ? `deal_id=eq.${dealId}`
            : `organization_id=eq.${organizationId}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            loadReminders(); // Reload to get related data
          } else if (payload.eventType === 'UPDATE') {
            setReminders((prev) =>
              prev.map((r) =>
                r.id === payload.new.id
                  ? {
                      ...r,
                      title: payload.new.title,
                      description: payload.new.description,
                      dueAt: new Date(payload.new.due_at),
                      completedAt: payload.new.completed_at ? new Date(payload.new.completed_at) : null,
                      priority: payload.new.priority,
                      metadata: payload.new.metadata || {},
                      updatedAt: new Date(payload.new.updated_at),
                    }
                  : r
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setReminders((prev) => prev.filter((r) => r.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [organizationId, dealId]);

  // Create reminder
  const createReminder = useCallback(
    async (reminderData: any) => {
      if (!organizationId) throw new Error('No organization found');

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user found');

      const { data, error } = await supabase
        .from('reminders')
        .insert({
          organization_id: organizationId,
          deal_id: reminderData.dealId,
          assigned_to: reminderData.assignedTo || user.id,
          title: reminderData.title,
          description: reminderData.description,
          due_at: reminderData.dueAt,
          priority: reminderData.priority || 'medium',
          metadata: reminderData.metadata || {},
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating reminder:', error);
        throw error;
      }

      return data;
    },
    [organizationId, supabase]
  );

  // Update reminder
  const updateReminder = useCallback(
    async (id: string, updates: any) => {
      const { error } = await supabase
        .from('reminders')
        .update({
          title: updates.title,
          description: updates.description,
          due_at: updates.dueAt,
          priority: updates.priority,
          metadata: updates.metadata,
        })
        .eq('id', id);

      if (error) {
        console.error('Error updating reminder:', error);
        throw error;
      }
    },
    [supabase]
  );

  // Toggle complete
  const toggleComplete = useCallback(
    async (id: string, completed: boolean) => {
      const { error } = await supabase
        .from('reminders')
        .update({
          completed_at: completed ? new Date().toISOString() : null,
        })
        .eq('id', id);

      if (error) {
        console.error('Error toggling reminder completion:', error);
        throw error;
      }
    },
    [supabase]
  );

  // Delete reminder
  const deleteReminder = useCallback(
    async (id: string) => {
      const { error } = await supabase
        .from('reminders')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting reminder:', error);
        throw error;
      }
    },
    [supabase]
  );

  // Get overdue reminders
  const getOverdueReminders = useCallback(() => {
    const now = new Date();
    return reminders.filter(
      (r) => !r.completedAt && new Date(r.dueAt) < now
    );
  }, [reminders]);

  // Get today's reminders
  const getTodayReminders = useCallback(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
    
    return reminders.filter(
      (r) =>
        !r.completedAt &&
        new Date(r.dueAt) >= today &&
        new Date(r.dueAt) < tomorrow
    );
  }, [reminders]);

  // Get upcoming reminders
  const getUpcomingReminders = useCallback(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
    
    return reminders.filter(
      (r) =>
        !r.completedAt &&
        new Date(r.dueAt) >= tomorrow
    );
  }, [reminders]);

  return {
    reminders,
    loading,
    createReminder,
    updateReminder,
    toggleComplete,
    deleteReminder,
    getOverdueReminders,
    getTodayReminders,
    getUpcomingReminders,
  };
}

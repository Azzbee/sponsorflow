'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';

// Assuming Deal type exists in types
export function useDeals() {
  const [deals, setDeals] = useState<any[]>([]);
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

  // Load deals from Supabase
  useEffect(() => {
    if (!organizationId) return;

    const loadDeals = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('deals')
          .select(`
            *,
            company:companies(id, name, industry),
            assignedUser:users!deals_assigned_to_fkey(id, full_name, email)
          `)
          .eq('organization_id', organizationId)
          .order('created_at', { ascending: false });

        if (error) throw error;

        const dealsWithDates = (data || []).map((d: any) => ({
          id: d.id,
          companyId: d.company_id,
          companyName: d.company?.name,
          organizationId: d.organization_id,
          title: d.title,
          description: d.description,
          amount: d.amount,
          probability: d.probability,
          stage: d.stage,
          status: d.status,
          expectedCloseDate: d.expected_close_date ? new Date(d.expected_close_date) : undefined,
          actualCloseDate: d.actual_close_date ? new Date(d.actual_close_date) : undefined,
          assignedTo: d.assigned_to,
          assignedUser: d.assignedUser,
          notes: d.notes,
          metadata: d.metadata || {},
          createdAt: new Date(d.created_at),
          updatedAt: new Date(d.updated_at),
        }));

        setDeals(dealsWithDates);
      } catch (error) {
        console.error('Error loading deals:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDeals();

    // Real-time subscription
    const subscription = supabase
      .channel('deals_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'deals',
          filter: `organization_id=eq.${organizationId}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            loadDeals(); // Reload to get related data
          } else if (payload.eventType === 'UPDATE') {
            setDeals((prev) =>
              prev.map((d) =>
                d.id === payload.new.id
                  ? {
                      ...d,
                      title: payload.new.title,
                      description: payload.new.description,
                      amount: payload.new.amount,
                      probability: payload.new.probability,
                      stage: payload.new.stage,
                      status: payload.new.status,
                      expectedCloseDate: payload.new.expected_close_date ? new Date(payload.new.expected_close_date) : undefined,
                      actualCloseDate: payload.new.actual_close_date ? new Date(payload.new.actual_close_date) : undefined,
                      assignedTo: payload.new.assigned_to,
                      notes: payload.new.notes,
                      metadata: payload.new.metadata || {},
                      updatedAt: new Date(payload.new.updated_at),
                    }
                  : d
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setDeals((prev) => prev.filter((d) => d.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [organizationId]);

  // Create deal
  const createDeal = useCallback(
    async (dealData: any) => {
      if (!organizationId) throw new Error('No organization found');

      const { data, error } = await supabase
        .from('deals')
        .insert({
          organization_id: organizationId,
          company_id: dealData.companyId,
          title: dealData.title,
          description: dealData.description,
          amount: dealData.amount,
          probability: dealData.probability,
          stage: dealData.stage || 'identified',
          status: dealData.status || 'active',
          expected_close_date: dealData.expectedCloseDate,
          assigned_to: dealData.assignedTo,
          notes: dealData.notes,
          metadata: dealData.metadata || {},
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating deal:', error);
        throw error;
      }

      return data;
    },
    [organizationId, supabase]
  );

  // Update deal
  const updateDeal = useCallback(
    async (id: string, updates: any) => {
      const { error } = await supabase
        .from('deals')
        .update({
          title: updates.title,
          description: updates.description,
          amount: updates.amount,
          probability: updates.probability,
          stage: updates.stage,
          status: updates.status,
          expected_close_date: updates.expectedCloseDate,
          actual_close_date: updates.actualCloseDate,
          assigned_to: updates.assignedTo,
          notes: updates.notes,
          metadata: updates.metadata,
        })
        .eq('id', id);

      if (error) {
        console.error('Error updating deal:', error);
        throw error;
      }
    },
    [supabase]
  );

  // Delete deal
  const deleteDeal = useCallback(
    async (id: string) => {
      const { error } = await supabase
        .from('deals')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting deal:', error);
        throw error;
      }
    },
    [supabase]
  );

  // Move deal to stage
  const moveDealToStage = useCallback(
    async (dealId: string, newStage: string) => {
      await updateDeal(dealId, { stage: newStage });
    },
    [updateDeal]
  );

  // Get deals by stage
  const getDealsByStage = useCallback(
    (stage: string) => {
      return deals.filter((d) => d.stage === stage);
    },
    [deals]
  );

  return {
    deals,
    loading,
    createDeal,
    updateDeal,
    deleteDeal,
    moveDealToStage,
    getDealsByStage,
  };
}

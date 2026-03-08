'use client';

import { useState, useEffect, useCallback } from 'react';
import { Deal, DealStage } from '@/types';

interface DealFilters {
  searchQuery?: string;
  stage?: DealStage;
  assignee?: string;
  minAmount?: number;
  maxAmount?: number;
  startDate?: Date;
  endDate?: Date;
}

export function useDeals() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<DealFilters>({});

  // Fetch deals
  const fetchDeals = async (view?: string) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (view) params.append('view', view);
      if (filters.searchQuery) params.append('q', filters.searchQuery);
      if (filters.stage) params.append('stage', filters.stage);
      if (filters.assignee) params.append('assignee', filters.assignee);

      const response = await fetch(`/api/deals${params.toString() ? `?${params}` : ''}`);

      if (!response.ok) throw new Error('Failed to fetch deals');

      const data = await response.json();

      // Handle different response formats based on view
      if (view === 'pipeline') {
        // Pipeline view returns deals grouped by stage
        const allDeals: Deal[] = [];
        Object.values(data).forEach((stageDeals: any) => {
          allDeals.push(...stageDeals);
        });
        setDeals(allDeals);
      } else {
        setDeals(data);
      }
      setError(null);
    } catch (error) {
      console.error('Error fetching deals:', error);
      setError('Failed to load deals');
    } finally {
      setLoading(false);
    }
  };

  // Create deal
  const createDeal = async (dealData: Partial<Deal>) => {
    try {
      const response = await fetch('/api/deals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dealData),
      });

      if (!response.ok) throw new Error('Failed to create deal');

      const newDeal = await response.json();
      setDeals(prev => [newDeal, ...prev]);
      return newDeal;
    } catch (error) {
      console.error('Error creating deal:', error);
      throw error;
    }
  };

  // Update deal
  const updateDeal = async (id: string, updates: Partial<Deal>) => {
    try {
      const response = await fetch(`/api/deals?id=${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });

      if (!response.ok) throw new Error('Failed to update deal');

      const updatedDeal = await response.json();
      setDeals(prev =>
        prev.map(d => d.id === id ? updatedDeal : d)
      );
      return updatedDeal;
    } catch (error) {
      console.error('Error updating deal:', error);
      throw error;
    }
  };

  // Move deal to stage
  const moveDealToStage = async (dealId: string, newStage: DealStage) => {
    try {
      const response = await fetch(`/api/deals?id=${dealId}&action=move-stage`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: newStage }),
      });

      if (!response.ok) throw new Error('Failed to move deal');

      const updatedDeal = await response.json();
      setDeals(prev =>
        prev.map(d => d.id === dealId ? updatedDeal : d)
      );
      return updatedDeal;
    } catch (error) {
      console.error('Error moving deal:', error);
      throw error;
    }
  };

  // Delete deal
  const deleteDeal = async (id: string) => {
    try {
      const response = await fetch(`/api/deals?id=${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete deal');

      setDeals(prev => prev.filter(d => d.id !== id));
    } catch (error) {
      console.error('Error deleting deal:', error);
      throw error;
    }
  };

  // Get deals by pipeline
  const getDealsByPipeline = useCallback(() => {
    const pipeline: Record<DealStage, Deal[]> = {
      'lead': [],
      'contacted': [],
      'negotiation': [],
      'proposal': [],
      'closed_won': [],
      'closed_lost': [],
    };

    deals.forEach(deal => {
      if (deal.stage && pipeline[deal.stage]) {
        pipeline[deal.stage].push(deal);
      }
    });

    return pipeline;
  }, [deals]);

  // Get deal statistics
  const getStats = useCallback(() => {
    const total = deals.length;
    const totalValue = deals.reduce((sum, d) => sum + (d.amount || 0), 0);
    const wonDeals = deals.filter(d => d.stage === 'closed_won');
    const lostDeals = deals.filter(d => d.stage === 'closed_lost');
    const activeDeals = deals.filter(d =>
      d.stage !== 'closed_won' && d.stage !== 'closed_lost'
    );

    const conversionRate = total > 0
      ? (wonDeals.length / (wonDeals.length + lostDeals.length)) * 100
      : 0;

    const avgDealSize = total > 0 ? totalValue / total : 0;
    const avgDealTime = 0; // Can be calculated if we track deal creation and close dates

    return {
      total,
      totalValue,
      wonDeals: wonDeals.length,
      lostDeals: lostDeals.length,
      activeDeals: activeDeals.length,
      conversionRate: Math.round(conversionRate),
      avgDealSize,
      avgDealTime,
      byStage: getDealsByPipeline(),
    };
  }, [deals, getDealsByPipeline]);

  // Get unique assignees
  const getAssignees = useCallback(() => {
    const assignees = new Set<string>();
    deals.forEach(deal => {
      if (deal.assignee_name) assignees.add(deal.assignee_name);
    });
    return Array.from(assignees).sort();
  }, [deals]);

  // Effect to fetch deals on mount and filter change
  useEffect(() => {
    fetchDeals();
  }, [filters]);

  return {
    deals,
    loading,
    error,
    filters,
    setFilters,
    createDeal,
    updateDeal,
    deleteDeal,
    moveDealToStage,
    getDealsByPipeline,
    getStats,
    getAssignees,
    refetch: fetchDeals,
  };
}
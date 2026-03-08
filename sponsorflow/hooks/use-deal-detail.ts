'use client';

import { useState, useEffect } from 'react';
import { Deal } from '@/types/pipeline';
import { Activity } from '@/types/activity';
import { Reminder } from '@/types/reminder';

interface DealDetail extends Deal {
  activities: Activity[];
  reminders: Reminder[];
}

// Mock deal data
const mockDeals: Record<string, DealDetail> = {
  'deal-1': {
    id: 'deal-1',
    companyName: 'TechCorp Industries',
    amountAsked: 50000,
    contactPerson: 'John Smith',
    stage: 'negotiation',
    probability: 75,
    assignee: 'Alex Morgan',
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    stageEnteredAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    notes: 'Large enterprise company looking for premium sponsorship package. Very interested in brand visibility.',
    activities: [],
    reminders: [],
  },
  'deal-2': {
    id: 'deal-2',
    companyName: 'Innovation Labs',
    amountAsked: 25000,
    contactPerson: 'Sarah Johnson',
    stage: 'meeting',
    probability: 60,
    assignee: 'Alex Morgan',
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    stageEnteredAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    notes: 'Startup with good funding. Looking for partnership opportunities.',
    activities: [],
    reminders: [],
  },
  'deal-3': {
    id: 'deal-3',
    companyName: 'Global Solutions',
    amountAsked: 75000,
    contactPerson: 'Michael Chen',
    stage: 'contacted',
    probability: 40,
    assignee: 'Alex Morgan',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    stageEnteredAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    notes: 'Initial outreach sent. Waiting for response.',
    activities: [],
    reminders: [],
  },
};

export function useDealDetail(dealId: string) {
  const [deal, setDeal] = useState<DealDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDeal = async () => {
      setIsLoading(true);
      setError(null);

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));

      const dealData = mockDeals[dealId];

      if (!dealData) {
        setError('Deal not found');
        setIsLoading(false);
        return;
      }

      setDeal(dealData);
      setIsLoading(false);
    };

    loadDeal();
  }, [dealId]);

  const updateDeal = async (updates: Partial<Deal>) => {
    if (!deal) return;

    const updatedDeal = {
      ...deal,
      ...updates,
      updatedAt: new Date(),
    };

    setDeal(updatedDeal);
    // In a real app, this would call an API
  };

  return {
    deal,
    isLoading,
    error,
    updateDeal,
  };
}

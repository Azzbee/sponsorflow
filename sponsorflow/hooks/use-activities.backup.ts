'use client';

import { useState, useEffect } from 'react';
import { Activity, CreateActivityInput, ActivityFilters } from '@/types/activity';

// Mock data for demonstration
const mockActivities: Activity[] = [
  {
    id: '1',
    deal_id: 'deal-1',
    type: 'meeting',
    subject: 'Initial discovery call',
    body: 'Discussed their marketing goals and budget. They seem very interested in sponsoring the Q1 event.',
    metadata: {
      duration: 45,
      attendees: ['John Smith', 'Sarah Johnson'],
    },
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    user: {
      id: 'user-1',
      name: 'Alex Morgan',
      avatar: undefined,
    },
  },
  {
    id: '2',
    deal_id: 'deal-1',
    type: 'email_sent',
    subject: 'Proposal sent',
    body: 'Sent the full sponsorship proposal with three tier options. Follow up scheduled for next week.',
    metadata: {
      email_to: 'john@techcorp.com',
    },
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
    user: {
      id: 'user-1',
      name: 'Alex Morgan',
      avatar: undefined,
    },
  },
  {
    id: '3',
    deal_id: 'deal-1',
    type: 'call',
    subject: 'Quick check-in',
    body: 'Called to answer questions about the proposal. They need to discuss with their team.',
    metadata: {
      duration: 15,
    },
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    user: {
      id: 'user-1',
      name: 'Alex Morgan',
      avatar: undefined,
    },
  },
  {
    id: '4',
    deal_id: 'deal-1',
    type: 'stage_change',
    subject: 'Stage updated',
    body: 'Deal moved to Negotiation stage',
    metadata: {
      from_stage: 'Meeting',
      to_stage: 'Negotiation',
    },
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
    user: {
      id: 'user-1',
      name: 'Alex Morgan',
      avatar: undefined,
    },
  },
];

export function useActivities(filters?: ActivityFilters) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate API call
    const loadActivities = async () => {
      setIsLoading(true);

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));

      let filtered = [...mockActivities];

      if (filters?.deal_id) {
        filtered = filtered.filter(a => a.deal_id === filters.deal_id);
      }

      if (filters?.type) {
        filtered = filtered.filter(a => a.type === filters.type);
      }

      if (filters?.user_id) {
        filtered = filtered.filter(a => a.user.id === filters.user_id);
      }

      // Sort by created_at descending (newest first)
      filtered.sort((a, b) => b.created_at.getTime() - a.created_at.getTime());

      setActivities(filtered);
      setIsLoading(false);
    };

    loadActivities();
  }, [filters?.deal_id, filters?.type, filters?.user_id]);

  const createActivity = async (input: CreateActivityInput) => {
    const newActivity: Activity = {
      id: `activity-${Date.now()}`,
      ...input,
      created_at: new Date(),
      user: {
        id: 'user-1',
        name: 'Alex Morgan',
        avatar: undefined,
      },
    };

    setActivities(prev => [newActivity, ...prev]);

    // In a real app, this would call an API
    return newActivity;
  };

  const deleteActivity = async (id: string) => {
    setActivities(prev => prev.filter(a => a.id !== id));
    // In a real app, this would call an API
  };

  return {
    activities,
    isLoading,
    createActivity,
    deleteActivity,
  };
}

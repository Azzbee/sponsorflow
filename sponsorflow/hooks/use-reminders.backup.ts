'use client';

import { useState, useEffect } from 'react';
import { Reminder, CreateReminderInput, UpdateReminderInput, ReminderFilters } from '@/types/reminder';

// Mock data for demonstration
const mockReminders: Reminder[] = [
  {
    id: '1',
    deal_id: 'deal-1',
    title: 'Follow up on proposal',
    description: 'Check if they have any questions about the sponsorship tiers',
    due_at: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago (overdue)
    assigned_to: {
      id: 'user-1',
      name: 'Alex Morgan',
    },
    priority: 'high',
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    updated_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
  },
  {
    id: '2',
    deal_id: 'deal-2',
    title: 'Send contract',
    description: 'Prepare and send the final sponsorship contract',
    due_at: new Date(Date.now() + 4 * 60 * 60 * 1000), // 4 hours from now (today)
    assigned_to: {
      id: 'user-1',
      name: 'Alex Morgan',
    },
    priority: 'urgent',
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    id: '3',
    deal_id: 'deal-3',
    title: 'Schedule demo',
    description: 'Set up a demo session to showcase our platform',
    due_at: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now (upcoming)
    assigned_to: {
      id: 'user-1',
      name: 'Alex Morgan',
    },
    priority: 'medium',
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000),
    updated_at: new Date(Date.now() - 24 * 60 * 60 * 1000),
  },
  {
    id: '4',
    deal_id: 'deal-1',
    title: 'Prepare presentation',
    description: 'Create customized deck for their team meeting',
    due_at: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now (upcoming)
    assigned_to: {
      id: 'user-1',
      name: 'Alex Morgan',
    },
    priority: 'low',
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    updated_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
  },
  {
    id: '5',
    deal_id: 'deal-4',
    title: 'Completed task',
    description: 'This one is done',
    due_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    assigned_to: {
      id: 'user-1',
      name: 'Alex Morgan',
    },
    completed_at: new Date(Date.now() - 12 * 60 * 60 * 1000),
    priority: 'medium',
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    updated_at: new Date(Date.now() - 12 * 60 * 60 * 1000),
  },
];

export function useReminders(filters?: ReminderFilters) {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadReminders = async () => {
      setIsLoading(true);

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));

      let filtered = [...mockReminders];

      // Apply filters
      if (filters?.deal_id) {
        filtered = filtered.filter(r => r.deal_id === filters.deal_id);
      }

      if (filters?.assigned_to_id) {
        filtered = filtered.filter(r => r.assigned_to.id === filters.assigned_to_id);
      }

      if (filters?.completed !== undefined) {
        filtered = filtered.filter(r => !!r.completed_at === filters.completed);
      }

      if (filters?.priority) {
        filtered = filtered.filter(r => r.priority === filters.priority);
      }

      if (filters?.status) {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

        filtered = filtered.filter(r => {
          if (r.completed_at) return false;

          const dueDate = new Date(r.due_at);

          if (filters.status === 'overdue') {
            return dueDate < now;
          } else if (filters.status === 'today') {
            return dueDate >= today && dueDate < tomorrow;
          } else if (filters.status === 'upcoming') {
            return dueDate >= tomorrow;
          }

          return true;
        });
      }

      // Sort by due_at ascending (earliest first)
      filtered.sort((a, b) => {
        // Completed items go to the bottom
        if (a.completed_at && !b.completed_at) return 1;
        if (!a.completed_at && b.completed_at) return -1;

        return a.due_at.getTime() - b.due_at.getTime();
      });

      setReminders(filtered);
      setIsLoading(false);
    };

    loadReminders();
  }, [
    filters?.deal_id,
    filters?.assigned_to_id,
    filters?.completed,
    filters?.priority,
    filters?.status,
  ]);

  const createReminder = async (input: CreateReminderInput) => {
    const newReminder: Reminder = {
      id: `reminder-${Date.now()}`,
      deal_id: input.deal_id,
      title: input.title,
      description: input.description,
      due_at: input.due_at,
      assigned_to: {
        id: input.assigned_to_id,
        name: 'Alex Morgan', // In real app, would fetch from user data
      },
      priority: input.priority,
      created_at: new Date(),
      updated_at: new Date(),
    };

    setReminders(prev => [...prev, newReminder]);
    return newReminder;
  };

  const updateReminder = async (id: string, input: UpdateReminderInput) => {
    setReminders(prev =>
      prev.map(r => {
        if (r.id !== id) return r;

        return {
          ...r,
          ...input,
          updated_at: new Date(),
        };
      })
    );
  };

  const toggleComplete = async (id: string, completed: boolean) => {
    setReminders(prev =>
      prev.map(r => {
        if (r.id !== id) return r;

        return {
          ...r,
          completed_at: completed ? new Date() : undefined,
          updated_at: new Date(),
        };
      })
    );
  };

  const deleteReminder = async (id: string) => {
    setReminders(prev => prev.filter(r => r.id !== id));
  };

  return {
    reminders,
    isLoading,
    createReminder,
    updateReminder,
    toggleComplete,
    deleteReminder,
  };
}

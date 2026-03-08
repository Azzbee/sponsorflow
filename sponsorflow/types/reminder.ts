/**
 * Reminder type definitions for SponsorFlow
 */

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface Reminder {
  id: string;
  deal_id: string;
  title: string;
  description?: string;
  due_at: Date;
  assigned_to: {
    id: string;
    name: string;
    avatar?: string;
  };
  completed_at?: Date;
  priority: Priority;
  created_at: Date;
  updated_at: Date;
}

export interface CreateReminderInput {
  deal_id: string;
  title: string;
  description?: string;
  due_at: Date;
  assigned_to_id: string;
  priority: Priority;
}

export interface UpdateReminderInput {
  title?: string;
  description?: string;
  due_at?: Date;
  assigned_to_id?: string;
  priority?: Priority;
  completed_at?: Date;
}

export interface ReminderFilters {
  deal_id?: string;
  assigned_to_id?: string;
  completed?: boolean;
  priority?: Priority;
  status?: 'overdue' | 'today' | 'upcoming';
}

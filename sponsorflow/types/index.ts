/**
 * Core type definitions for SponsorFlow
 */

// Common types
export type Status = "active" | "inactive" | "pending" | "completed";

export type Priority = "low" | "medium" | "high" | "urgent";

// User related types
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: "admin" | "member" | "viewer";
  createdAt: Date;
  updatedAt: Date;
}

// Organization types
export interface Organization {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logo?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Contact/Sponsor types
export interface Contact {
  id: string;
  name: string;
  email: string;
  company: string;
  position?: string;
  phone?: string;
  linkedin?: string;
  notes?: string;
  status: Status;
  createdAt: Date;
  updatedAt: Date;
}

// Outreach/Campaign types
export interface Outreach {
  id: string;
  contactId: string;
  subject: string;
  message: string;
  status: "draft" | "sent" | "opened" | "replied" | "declined";
  sentAt?: Date;
  openedAt?: Date;
  repliedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Pipeline/Deal types
export interface Pipeline {
  id: string;
  contactId: string;
  stage: "prospect" | "contacted" | "negotiation" | "closed-won" | "closed-lost";
  value?: number;
  probability?: number;
  expectedCloseDate?: Date;
  notes?: string;
  stageEnteredAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

// Form types
export interface FormField {
  name: string;
  label: string;
  type: "text" | "email" | "number" | "textarea" | "select" | "date";
  placeholder?: string;
  required?: boolean;
  options?: { label: string; value: string }[];
}

// Navigation types
export interface NavItem {
  name: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: string | number;
}

// Analytics types
export interface AnalyticsMetric {
  label: string;
  value: number | string;
  change?: number;
  trend?: "up" | "down" | "neutral";
}

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string
          name: string
          domain: string | null
          logo_url: string | null
          settings: Json | null
          subscription_tier: string
          subscription_status: string
          trial_ends_at: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          domain?: string | null
          logo_url?: string | null
          settings?: Json | null
          subscription_tier?: string
          subscription_status?: string
          trial_ends_at?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          domain?: string | null
          logo_url?: string | null
          settings?: Json | null
          subscription_tier?: string
          subscription_status?: string
          trial_ends_at?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      companies: {
        Row: {
          id: string
          organization_id: string
          name: string
          domain: string | null
          industry: string | null
          size: string | null
          description: string | null
          logo_url: string | null
          founded: number | null
          employees_count: number | null
          annual_revenue: number | null
          linkedin_url: string | null
          twitter_handle: string | null
          address: string | null
          city: string | null
          state: string | null
          country: string | null
          postal_code: string | null
          phone: string | null
          tags: string[] | null
          custom_fields: Json | null
          metadata: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          name: string
          domain?: string | null
          industry?: string | null
          size?: string | null
          description?: string | null
          logo_url?: string | null
          founded?: number | null
          employees_count?: number | null
          annual_revenue?: number | null
          linkedin_url?: string | null
          twitter_handle?: string | null
          address?: string | null
          city?: string | null
          state?: string | null
          country?: string | null
          postal_code?: string | null
          phone?: string | null
          tags?: string[] | null
          custom_fields?: Json | null
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          name?: string
          domain?: string | null
          industry?: string | null
          size?: string | null
          description?: string | null
          logo_url?: string | null
          founded?: number | null
          employees_count?: number | null
          annual_revenue?: number | null
          linkedin_url?: string | null
          twitter_handle?: string | null
          address?: string | null
          city?: string | null
          state?: string | null
          country?: string | null
          postal_code?: string | null
          phone?: string | null
          tags?: string[] | null
          custom_fields?: Json | null
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
      }
      contacts: {
        Row: {
          id: string
          organization_id: string
          company_id: string | null
          first_name: string
          last_name: string
          email: string
          phone: string | null
          title: string | null
          department: string | null
          linkedin_url: string | null
          twitter_handle: string | null
          avatar_url: string | null
          preferred_contact_method: string | null
          timezone: string | null
          notes: string | null
          tags: string[] | null
          custom_fields: Json | null
          metadata: Json | null
          last_contacted_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          company_id?: string | null
          first_name: string
          last_name: string
          email: string
          phone?: string | null
          title?: string | null
          department?: string | null
          linkedin_url?: string | null
          twitter_handle?: string | null
          avatar_url?: string | null
          preferred_contact_method?: string | null
          timezone?: string | null
          notes?: string | null
          tags?: string[] | null
          custom_fields?: Json | null
          metadata?: Json | null
          last_contacted_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          company_id?: string | null
          first_name?: string
          last_name?: string
          email?: string
          phone?: string | null
          title?: string | null
          department?: string | null
          linkedin_url?: string | null
          twitter_handle?: string | null
          avatar_url?: string | null
          preferred_contact_method?: string | null
          timezone?: string | null
          notes?: string | null
          tags?: string[] | null
          custom_fields?: Json | null
          metadata?: Json | null
          last_contacted_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      deals: {
        Row: {
          id: string
          organization_id: string
          company_id: string
          contact_id: string | null
          user_id: string | null
          title: string
          description: string | null
          amount: number | null
          currency: string
          stage: string
          stage_order: number | null
          stage_changed_at: string | null
          probability: number | null
          expected_close_date: string | null
          actual_close_date: string | null
          lost_reason: string | null
          tags: string[] | null
          custom_fields: Json | null
          metadata: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          company_id: string
          contact_id?: string | null
          user_id?: string | null
          title: string
          description?: string | null
          amount?: number | null
          currency?: string
          stage?: string
          stage_order?: number | null
          stage_changed_at?: string | null
          probability?: number | null
          expected_close_date?: string | null
          actual_close_date?: string | null
          lost_reason?: string | null
          tags?: string[] | null
          custom_fields?: Json | null
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          company_id?: string
          contact_id?: string | null
          user_id?: string | null
          title?: string
          description?: string | null
          amount?: number | null
          currency?: string
          stage?: string
          stage_order?: number | null
          stage_changed_at?: string | null
          probability?: number | null
          expected_close_date?: string | null
          actual_close_date?: string | null
          lost_reason?: string | null
          tags?: string[] | null
          custom_fields?: Json | null
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
      }
      activities: {
        Row: {
          id: string
          organization_id: string
          user_id: string
          deal_id: string | null
          company_id: string | null
          contact_id: string | null
          type: string
          subject: string
          description: string | null
          occurred_at: string
          duration_minutes: number | null
          location: string | null
          attendees: string[] | null
          outcome: string | null
          next_steps: string | null
          metadata: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          user_id: string
          deal_id?: string | null
          company_id?: string | null
          contact_id?: string | null
          type: string
          subject: string
          description?: string | null
          occurred_at?: string
          duration_minutes?: number | null
          location?: string | null
          attendees?: string[] | null
          outcome?: string | null
          next_steps?: string | null
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          user_id?: string
          deal_id?: string | null
          company_id?: string | null
          contact_id?: string | null
          type?: string
          subject?: string
          description?: string | null
          occurred_at?: string
          duration_minutes?: number | null
          location?: string | null
          attendees?: string[] | null
          outcome?: string | null
          next_steps?: string | null
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
      }
      reminders: {
        Row: {
          id: string
          organization_id: string
          user_id: string
          deal_id: string | null
          contact_id: string | null
          company_id: string | null
          title: string
          description: string | null
          due_date: string
          reminder_date: string | null
          status: string
          completed_at: string | null
          metadata: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          user_id: string
          deal_id?: string | null
          contact_id?: string | null
          company_id?: string | null
          title: string
          description?: string | null
          due_date: string
          reminder_date?: string | null
          status?: string
          completed_at?: string | null
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          user_id?: string
          deal_id?: string | null
          contact_id?: string | null
          company_id?: string | null
          title?: string
          description?: string | null
          due_date?: string
          reminder_date?: string | null
          status?: string
          completed_at?: string | null
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
      }
      email_templates: {
        Row: {
          id: string
          organization_id: string
          user_id: string
          name: string
          subject: string
          body: string
          category: string | null
          variables: string[] | null
          is_public: boolean
          usage_count: number
          metadata: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          user_id: string
          name: string
          subject: string
          body: string
          category?: string | null
          variables?: string[] | null
          is_public?: boolean
          usage_count?: number
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          user_id?: string
          name?: string
          subject?: string
          body?: string
          category?: string | null
          variables?: string[] | null
          is_public?: boolean
          usage_count?: number
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
      }
      memberships: {
        Row: {
          id: string
          organization_id: string
          user_id: string
          role: string
          permissions: string[] | null
          joined_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          user_id: string
          role?: string
          permissions?: string[] | null
          joined_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          user_id?: string
          role?: string
          permissions?: string[] | null
          joined_at?: string
          created_at?: string
          updated_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          full_name: string | null
          email: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          email?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          email?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
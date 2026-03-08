# SponsorFlow

A multi-tenant sponsorship CRM built for student organizations to manage their entire sponsor pipeline -- from first contact to payment. Features a full deal pipeline, contact management, activity tracking, email templates, and team collaboration, all secured with Row Level Security.

## The Problem

Student clubs (MUN, BDE, BDA, junior enterprises) run sponsorship campaigns every year but track everything in shared spreadsheets. Deals fall through the cracks, follow-ups get missed, and new board members start from scratch. SponsorFlow gives student organizations a proper CRM purpose-built for sponsorship workflows.

## Key Features

### Deal Pipeline
- **7-stage pipeline**: Identified, Contacted, Meeting, Negotiation, Committed, Paid, Lost
- Automatic stage change tracking with timestamped history (stored as JSONB)
- Deal probability scoring (0-100%) and priority levels (low/medium/high/critical)
- Financial tracking with amount, currency (EUR default), and expected close dates
- Loss reason tracking for pipeline analytics

### Company and Contact Management
- Full company profiles with industry, revenue, employee count, and relationship scoring
- Multi-contact support per company with primary contact and decision-maker flags
- LinkedIn integration for contact profiles
- Tag-based categorization with GIN-indexed array search
- Automatic `last_contact_date` updates triggered by new activities

### Activity Timeline
- Six activity types: email sent, email received, call, meeting, note, stage change
- Duration tracking for calls and meetings
- Email-specific fields (subject, body, from, to, cc)
- Outcome tracking for calls (successful, voicemail, no answer, rescheduled)
- Automatic activity creation on deal stage changes via database trigger

### Multi-Tenant Architecture
- Organization-scoped data isolation via Supabase Row Level Security
- Role-based access: Owner, Admin, Member
- Multi-organization support with context switching
- Team member invitation flow with onboarding wizard
- JSONB permissions for fine-grained access control

### Authentication
- Email/password authentication with Supabase Auth
- Google OAuth with PKCE flow
- HTTP-only cookie-based sessions with automatic refresh
- Password reset flow with email verification
- Protected routes via Next.js middleware

### Productivity Tools
- Reusable email templates with variable placeholders (`company_name`, `contact_name`, `amount`)
- Template categorization (first contact, follow-up, proposal, thank you)
- Reminders with due dates, priority levels, and notification tracking
- Audit logging for all critical data changes

## Database Schema

10 tables with full RLS, automated triggers, and utility functions:

```
organizations          # Multi-tenant root entity
  users                # Platform users (linked to Supabase Auth)
    memberships        # User-org relationships with roles
companies              # Sponsor companies per organization
  contacts             # People at companies
deals                  # Pipeline opportunities
  activities           # Interaction timeline
reminders              # Follow-up tasks
email_templates        # Reusable outreach templates
audit_logs             # Change tracking
```

### Key Database Features
- `get_pipeline_metrics(org_id)` -- Aggregated deal counts and values by stage
- `get_upcoming_reminders(user_auth_id, days_ahead)` -- Filtered reminder queries
- `get_deal_timeline(deal_uuid)` -- Full activity history for a deal
- Automatic `updated_at` triggers on all mutable tables
- Soft deletes with `deleted_at` timestamps and partial indexes

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | Next.js 14 (App Router) |
| **Auth** | Supabase Auth (Email + Google OAuth, PKCE) |
| **Database** | PostgreSQL via Supabase with Row Level Security |
| **Styling** | Tailwind CSS + shadcn/ui (Radix UI) |
| **Forms** | React Hook Form + Zod validation |
| **State** | React Context (Auth + Organization providers) |
| **Language** | TypeScript |

## Project Structure

```
SponsorFlow/
├── app/
│   ├── (auth)/                  # Auth pages (login, signup, forgot/reset password)
│   ├── api/auth/                # Auth API routes (callback, signup, logout, session)
│   ├── dashboard/               # Protected dashboard
│   ├── onboarding/              # Multi-step onboarding wizard
│   └── providers/               # Auth + Organization context providers
├── components/
│   ├── auth/                    # Login form, signup form, OAuth button, auth guard
│   ├── onboarding/              # Organization setup, team invitations
│   └── ui/                      # 20+ shadcn/ui components
├── hooks/                       # useAuth, useUser, useOrganization, useSession
├── lib/
│   └── supabase/                # Client, server, middleware, auth helpers, types
└── supabase/
    └── migrations/              # SQL migrations with full schema
```

## Getting Started

### Prerequisites

- Node.js 18+
- A Supabase project with Auth enabled

### Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Installation

```bash
npm install
npm run dev
```

### Database Setup

Run the migration in `supabase/migrations/001_initial_schema.sql` in your Supabase SQL editor. This creates all 10 tables, indexes, RLS policies, triggers, and utility functions.

### Google OAuth (Optional)

1. Go to Supabase Dashboard > Authentication > Providers
2. Enable Google provider with your OAuth credentials
3. Add authorized redirect URL: `https://your-project.supabase.co/auth/v1/callback`

## Custom Hooks

```tsx
const { user, authUser, loading, signOut, refreshUser } = useAuth();
const { user, isAuthenticated, isLoading } = useUser();
const { currentOrganization, organizations, switchOrganization } = useOrganization();
const { session, expiresAt, refreshSession } = useSession();
```

## Security

- HTTP-only cookies for session storage
- PKCE flow for OAuth
- Row Level Security on all 10 tables
- Server-side session validation
- Automatic session refresh
- Input validation with Zod
- Helper function `get_user_organization_ids()` with SECURITY DEFINER for RLS
- Soft deletes with partial indexes for query performance

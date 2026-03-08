# SponsorFlow Database Schema

This directory contains the complete Supabase database schema for SponsorFlow, a multi-tenant sponsorship CRM platform for student organizations.

## Overview

The database is designed with the following principles:
- **Multi-tenancy**: Organization-based data isolation with Row Level Security (RLS)
- **High Performance**: Optimized indexes for common query patterns
- **Data Integrity**: Comprehensive foreign key constraints and cascade rules
- **Audit Trail**: Automatic tracking of critical changes
- **Scalability**: JSONB fields for flexible custom data

## Files

- `migrations/001_initial_schema.sql` - Complete database schema
- `seed.sql` - Default email templates in French
- `README.md` - This documentation

## Schema Structure

### Core Tables

#### 1. organizations
Central tenant entity for multi-tenancy.
- Student clubs and associations using the platform
- Subscription management
- Organization settings

#### 2. users
Platform users who are members of organizations.
- Linked to Supabase Auth via `auth_id`
- Can be members of multiple organizations
- Profile and contact information

#### 3. memberships
Many-to-many relationship between users and organizations.
- Role-based access (owner, admin, member)
- Custom permissions per membership
- Invitation tracking

#### 4. companies
Potential sponsor companies tracked by organizations.
- Complete business information
- Address and contact details
- Relationship scoring
- Custom fields support
- Tag-based categorization

#### 5. contacts
Individual contacts at sponsor companies.
- Personal and professional information
- Primary contact designation
- Decision maker tracking
- LinkedIn integration

#### 6. deals
Sponsorship opportunities in the sales pipeline.
- Multi-stage pipeline (identified → paid/lost)
- Financial tracking
- Probability and priority scoring
- Stage change history
- Assignment to team members

#### 7. activities
Timeline of interactions and communications.
- Email, call, meeting, and note tracking
- Linked to deals, companies, and contacts
- Email-specific fields (subject, body, recipients)
- Call/meeting outcomes
- Attachment support

#### 8. reminders
Follow-up tasks and reminders for users.
- Assignment to team members
- Due date tracking
- Priority levels
- Completion status
- Notification settings

#### 9. email_templates
Reusable email templates for outreach.
- Organization-specific or global templates
- Variable placeholder support
- Categorization
- Usage tracking

#### 10. audit_logs
Audit trail for critical data changes.
- Tracks INSERT, UPDATE, DELETE operations
- Stores old and new values
- User and timestamp tracking
- IP address and user agent logging

## Database Features

### Enums

```sql
organization_type: 'mun', 'bde', 'bda', 'junior_enterprise', 'other'
user_role: 'owner', 'admin', 'member'
deal_stage: 'identified', 'contacted', 'meeting', 'negotiation', 'committed', 'paid', 'lost'
activity_type: 'email_sent', 'email_received', 'call', 'meeting', 'note', 'stage_change'
subscription_status: 'trial', 'active', 'cancelled', 'past_due'
```

### Automatic Triggers

1. **updated_at Timestamps**: Automatically updated on row changes
2. **Deal Stage Changes**: Tracked in `stage_history` JSONB field with automatic activity creation
3. **Company Last Contact**: Updated when activities are logged
4. **Reminder Completion**: Automatically sets `completed_at` timestamp

### Helper Functions

1. **get_pipeline_metrics(org_id)**: Returns deal counts and values by stage
2. **get_upcoming_reminders(user_auth_id, days_ahead)**: Returns upcoming tasks
3. **get_deal_timeline(deal_id)**: Returns chronological activity timeline
4. **get_user_organization_ids(user_auth_id)**: Returns organizations for a user

### Row Level Security (RLS)

All tables have RLS enabled with organization-based access control:

- Users can only access data from their own organizations
- Organization owners can update organization settings
- Admins and owners can manage memberships
- Global email templates are accessible to all users

## Usage

### Running Migrations

```bash
# Using Supabase CLI
supabase db reset

# Or apply specific migration
supabase db push migrations/001_initial_schema.sql

# Run seed data
psql -h localhost -U postgres -d postgres -f supabase/seed.sql
```

### Generating TypeScript Types

```bash
# Generate types from your Supabase project
npx supabase gen types typescript --project-id <your-project-id> > lib/supabase/types.ts

# Or use the provided type definitions
# Types are already defined in lib/supabase/types.ts
```

### Example Queries

#### Get deals in pipeline for an organization

```sql
SELECT
  d.*,
  c.name as company_name,
  u.full_name as owner_name
FROM deals d
JOIN companies c ON c.id = d.company_id
LEFT JOIN users u ON u.id = d.owner_id
WHERE d.organization_id = '<org-id>'
  AND d.deleted_at IS NULL
ORDER BY d.expected_close_date ASC;
```

#### Get pipeline metrics

```sql
SELECT * FROM get_pipeline_metrics('<org-id>');
```

#### Get upcoming reminders for a user

```sql
SELECT * FROM get_upcoming_reminders('<user-auth-id>', 7);
```

#### Get deal timeline with activities

```sql
SELECT * FROM get_deal_timeline('<deal-id>');
```

## Performance Optimization

### Indexes

The schema includes optimized indexes for:
- Organization-based filtering (multi-tenancy)
- Deal pipeline queries
- Activity timelines
- Contact lookups
- Tag-based searches (GIN indexes)
- Soft delete filtering

### Query Patterns

Recommended query patterns for best performance:

1. **Always filter by organization_id first**
2. **Use indexes on foreign keys**
3. **Leverage JSONB indexes for custom_fields**
4. **Use GIN indexes for tag arrays**
5. **Filter out soft-deleted records (WHERE deleted_at IS NULL)**

## Data Isolation

Multi-tenancy is enforced through:

1. **organization_id foreign key** on all tenant-scoped tables
2. **Row Level Security policies** checking organization membership
3. **Helper function** `get_user_organization_ids()` for RLS policies
4. **Cascade delete rules** ensuring data consistency

## Soft Deletes

Tables with soft delete support (deleted_at column):
- organizations
- users
- companies
- contacts
- deals
- email_templates

Soft deletes preserve data for audit purposes while hiding records from normal queries.

## Custom Fields

Tables with JSONB custom_fields support:
- companies
- contacts
- deals
- activities (as attachments)

This allows organizations to add custom data without schema changes.

## Email Templates

The seed data includes 10 French email templates:

1. **Premier Contact** - First contact with potential sponsor
2. **Relance Premier Contact** - Follow-up after first contact
3. **Suite Appel Téléphonique** - After phone call
4. **Envoi Dossier de Sponsoring** - Sending sponsorship proposal
5. **Relance Après Dossier** - Follow-up after proposal
6. **Confirmation Partenariat** - Partnership confirmation
7. **Remerciement Post-Événement** - Thank you after event
8. **Proposition Renouvellement** - Renewal proposal
9. **Demande de Mise en Relation** - Request for referral
10. **Réponse Rapide Positive** - Quick positive response

All templates support variable placeholders (e.g., `{{contact_name}}`, `{{company_name}}`).

## Security Considerations

1. **RLS is enabled on all tables** - Data isolation at the database level
2. **Auth integration** - Users linked to Supabase Auth via auth_id
3. **Audit logging** - All critical changes are tracked
4. **Input validation** - CHECK constraints on critical fields
5. **Email validation** - Regex pattern for email fields

## Migration Best Practices

When creating new migrations:

1. **Always use transactions** for atomic changes
2. **Test migrations** on development before production
3. **Create rollback scripts** for critical changes
4. **Update TypeScript types** after schema changes
5. **Document breaking changes** in migration comments

## Monitoring and Maintenance

Recommended monitoring:

1. **Query performance** - Use `pg_stat_statements`
2. **Index usage** - Monitor with `pg_stat_user_indexes`
3. **Table sizes** - Track growth with `pg_total_relation_size`
4. **RLS policy performance** - Test with EXPLAIN ANALYZE
5. **Audit log size** - Archive old logs periodically

## Support

For database-related issues:
1. Check migration logs for errors
2. Verify RLS policies are working correctly
3. Review query performance with EXPLAIN
4. Check foreign key constraints
5. Validate data integrity with constraints

## Version History

- **v1.0.0** (Initial Release)
  - Complete multi-tenant schema
  - 10 core tables
  - RLS policies for all tables
  - Helper functions and triggers
  - Default French email templates
  - TypeScript type definitions

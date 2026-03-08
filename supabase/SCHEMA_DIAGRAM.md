# SponsorFlow Database Schema Diagram

Visual representation of the database relationships and structure.

## Entity Relationship Diagram

```
┌─────────────────────┐
│   organizations     │
│──────────────────── │
│ id (PK)             │
│ name                │
│ type                │
│ subscription_status │
│ settings            │
└──────────┬──────────┘
           │
           │ 1:N
           │
┌──────────┴──────────────────────────────────────────────────────┐
│                                                                  │
│                                                                  │
┌──────────▼──────────┐    ┌────────────────┐    ┌──────────────▼────────┐
│   memberships       │◄───┤  users         │    │     companies         │
│──────────────────── │ N:1│────────────────│    │───────────────────────│
│ id (PK)             │    │ id (PK)        │    │ id (PK)               │
│ user_id (FK)        │    │ email          │    │ organization_id (FK)  │
│ organization_id (FK)│    │ full_name      │    │ name                  │
│ role                │    │ auth_id        │    │ industry              │
│ permissions         │    └────────┬───────┘    │ relationship_score    │
└─────────────────────┘             │            │ tags[]                │
                                    │            │ custom_fields         │
                                    │            └──────────┬────────────┘
                                    │                       │
                                    │                       │ 1:N
                                    │            ┌──────────┴────────────┐
                                    │            │                       │
                                    │  ┌─────────▼─────────┐   ┌─────────▼─────────┐
                                    │  │    contacts       │   │      deals        │
                                    │  │───────────────────│   │───────────────────│
                                    │  │ id (PK)           │   │ id (PK)           │
                                    │  │ organization_id   │   │ organization_id   │
                                    │  │ company_id (FK)   │   │ company_id (FK)   │
                                    │  │ first_name        │   │ title             │
                                    │  │ last_name         │   │ stage             │
                                    │  │ email             │   │ amount            │
                                    │  │ is_primary        │   │ owner_id (FK) ────┼─┐
                                    │  │ decision_maker    │   │ priority          │ │
                                    │  │ custom_fields     │   │ probability       │ │
                                    │  └───────────────────┘   │ stage_history     │ │
                                    │                          │ tags[]            │ │
                                    │                          │ custom_fields     │ │
                                    │                          └──────────┬────────┘ │
                                    │                                     │          │
                                    └─────────────────────────────────────┘          │
                                                  1:N                                │
                                                   │                                 │
                        ┌──────────────────────────┼─────────────────────────────────┘
                        │                          │                     │
                        │                          │                     │
             ┌──────────▼─────────┐    ┌───────────▼─────────┐  ┌───────▼───────────┐
             │   activities       │    │    reminders        │  │   audit_logs      │
             │────────────────────│    │─────────────────────│  │───────────────────│
             │ id (PK)            │    │ id (PK)             │  │ id (PK)           │
             │ organization_id    │    │ organization_id     │  │ organization_id   │
             │ deal_id (FK)       │    │ deal_id (FK)        │  │ table_name        │
             │ company_id (FK)    │    │ company_id (FK)     │  │ record_id         │
             │ contact_id (FK)    │    │ assigned_to (FK)    │  │ action            │
             │ type               │    │ title               │  │ old_values        │
             │ title              │    │ due_date            │  │ new_values        │
             │ description        │    │ completed           │  │ changed_fields    │
             │ activity_date      │    │ priority            │  │ user_id (FK)      │
             │ email_* fields     │    │ send_notification   │  │ ip_address        │
             │ outcome            │    └─────────────────────┘  └───────────────────┘
             │ attachments        │
             │ created_by (FK)    │
             └────────────────────┘


┌─────────────────────┐
│  email_templates    │
│─────────────────────│
│ id (PK)             │
│ organization_id (FK)│  ← Can be NULL for global templates
│ name                │
│ subject             │
│ body                │
│ category            │
│ is_global           │
│ variables[]         │
│ usage_count         │
└─────────────────────┘
```

## Table Relationships

### Core Relationships

1. **organizations → memberships** (1:N)
   - One organization has many memberships
   - CASCADE delete: Deleting organization removes all memberships

2. **users → memberships** (1:N)
   - One user can have memberships in multiple organizations
   - CASCADE delete: Deleting user removes all memberships

3. **organizations → companies** (1:N)
   - One organization tracks many companies
   - CASCADE delete: Deleting organization removes all companies

4. **companies → contacts** (1:N)
   - One company has many contacts
   - CASCADE delete: Deleting company removes all contacts

5. **companies → deals** (1:N)
   - One company can have multiple deals
   - CASCADE delete: Deleting company removes all deals

6. **users → deals** (1:N) as owner
   - One user (owner) can manage multiple deals
   - SET NULL on delete: Deal owner becomes null if user deleted

### Activity Tracking Relationships

7. **deals → activities** (1:N)
   - One deal has many activities
   - CASCADE delete: Deleting deal removes all activities

8. **companies → activities** (1:N)
   - One company can have activities not linked to deals
   - CASCADE delete: Deleting company removes all activities

9. **contacts → activities** (1:N)
   - Activities can be linked to specific contacts
   - SET NULL on delete: Activity remains but contact reference is cleared

10. **users → activities** (1:N) as creator
    - User creates activities
    - SET NULL on delete: Activity remains but creator is unknown

### Reminder Relationships

11. **deals → reminders** (1:N)
    - One deal can have multiple reminders
    - CASCADE delete: Deleting deal removes all reminders

12. **companies → reminders** (1:N)
    - Reminders can exist at company level
    - CASCADE delete: Deleting company removes reminders

13. **users → reminders** (1:N) as assignee
    - Reminders are assigned to users
    - CASCADE delete: Deleting user removes their reminders

### Template Relationships

14. **organizations → email_templates** (1:N)
    - Organization-specific templates
    - CASCADE delete: Deleting organization removes templates
    - Global templates (organization_id = NULL) available to all

### Audit Relationships

15. **organizations → audit_logs** (1:N)
    - All changes in organization are logged
    - CASCADE delete: Deleting organization removes audit logs

16. **users → audit_logs** (1:N)
    - User actions are tracked
    - SET NULL on delete: Audit log remains but user is unknown

## Key Constraints

### Primary Keys
All tables use UUID primary keys generated with `gen_random_uuid()`

### Unique Constraints
- `users.email` - Email must be unique across all users
- `users.auth_id` - Links to Supabase Auth user
- `memberships(user_id, organization_id)` - User can only be member once per org

### Check Constraints
- `organizations.name` - Minimum 2 characters
- `users.email` - Valid email format (regex)
- `companies.name` - Minimum 2 characters
- `contacts.first_name` & `last_name` - Minimum 1 character each
- `deals.amount` - Must be >= 0 if specified
- `deals.probability` - 0 to 100 range
- `companies.relationship_score` - 0 to 100 range
- `deals.priority` - Must be low/medium/high/critical
- `reminders.priority` - Must be low/medium/high/critical
- `activities.outcome` - Must be successful/voicemail/no_answer/rescheduled

### Foreign Key Constraints with Actions

```sql
-- CASCADE deletes (parent deletion removes children)
ON DELETE CASCADE:
- memberships → organizations
- memberships → users
- companies → organizations
- contacts → companies
- deals → companies
- activities → deals
- reminders → deals

-- SET NULL (parent deletion keeps children, nullifies reference)
ON DELETE SET NULL:
- deals.owner_id → users
- activities.contact_id → contacts
- activities.created_by → users
- reminders.completed_by → users
- companies.created_by → users
- companies.updated_by → users
```

## Indexes

### Primary Indexes (Automatic)
- All `id` columns have unique B-tree indexes

### Foreign Key Indexes
```sql
-- Multi-tenancy (most important)
organizations(type)
organizations(subscription_status)
memberships(organization_id)
companies(organization_id)
contacts(organization_id)
deals(organization_id)
activities(organization_id)
reminders(organization_id)
email_templates(organization_id)

-- Relationships
memberships(user_id)
companies(company_id)
contacts(company_id)
deals(company_id)
deals(owner_id)
activities(deal_id, company_id, contact_id, created_by)
reminders(deal_id, company_id, assigned_to)

-- User lookups
users(email)
users(auth_id)
```

### Performance Indexes
```sql
-- Deal pipeline queries
deals(stage)
deals(expected_close_date)
deals(priority)
deals(stage, expected_close_date) -- Composite for Kanban view

-- Activity timeline
activities(type)
activities(activity_date DESC)

-- Reminder queries
reminders(due_date)
reminders(completed) WHERE completed = false
reminders(priority)

-- Company tracking
companies(industry)
companies(last_contact_date)

-- Contact lookups
contacts(email)
contacts(is_primary) WHERE is_primary = true
```

### GIN Indexes (Array/JSONB)
```sql
companies(tags) -- For tag-based filtering
deals(tags) -- For tag-based filtering
```

### Soft Delete Indexes
```sql
-- Optimize queries excluding deleted records
WHERE deleted_at IS NULL:
organizations(deleted_at)
users(deleted_at)
companies(deleted_at)
contacts(deleted_at)
deals(deleted_at)
email_templates(deleted_at)
```

## Data Flow

### Deal Lifecycle
```
1. Company created
   ↓
2. Contacts added to company
   ↓
3. Deal created (stage: identified)
   ↓
4. Activities logged (emails, calls, meetings)
   ↓
5. Reminders set for follow-ups
   ↓
6. Deal progresses through stages
   - identified → contacted → meeting → negotiation → committed
   ↓
7. Deal closes
   - Success: stage = paid, actual_close_date set
   - Failure: stage = lost, lost_reason recorded
   ↓
8. Audit trail maintained throughout
```

### Stage Change Flow
```
1. User updates deal.stage
   ↓
2. TRIGGER: track_deal_stage_change()
   ↓
3. stage_history JSONB array updated
   {
     from_stage: 'contacted',
     to_stage: 'meeting',
     changed_at: '2025-01-15T10:30:00Z',
     changed_by: 'user-uuid'
   }
   ↓
4. Automatic activity created
   type: 'stage_change'
   title: 'Deal stage changed'
   description: 'Stage changed from contacted to meeting'
```

### Activity Creation Flow
```
1. Activity inserted (email/call/meeting)
   ↓
2. TRIGGER: update_company_last_contact()
   ↓
3. company.last_contact_date updated to CURRENT_DATE
   ↓
4. Company relationship tracking updated
```

## Multi-Tenancy Architecture

### Data Isolation
```
Every query automatically filtered by organization:

SELECT * FROM deals
WHERE organization_id IN (
  SELECT organization_id
  FROM memberships
  WHERE user_id = current_user_id
)
```

### RLS Policy Pattern
```sql
-- Example policy structure
CREATE POLICY "org_isolation"
  ON table_name
  FOR SELECT
  USING (
    organization_id IN (
      SELECT get_user_organization_ids(auth.uid())
    )
  );
```

### Access Levels
1. **Owner** - Full control, can manage org settings
2. **Admin** - Can manage members and all data
3. **Member** - Can view and edit data, cannot manage members

## JSONB Field Structures

### deal.stage_history
```json
[
  {
    "from_stage": "identified",
    "to_stage": "contacted",
    "changed_at": "2025-01-10T14:30:00Z",
    "changed_by": "user-uuid"
  },
  {
    "from_stage": "contacted",
    "to_stage": "meeting",
    "changed_at": "2025-01-15T10:00:00Z",
    "changed_by": "user-uuid"
  }
]
```

### activity.attachments
```json
[
  {
    "id": "attach-uuid",
    "name": "proposal.pdf",
    "url": "https://storage.../proposal.pdf",
    "size": 1024000,
    "type": "application/pdf"
  }
]
```

### company.custom_fields / deal.custom_fields
```json
{
  "industry_sector": "Technology",
  "previous_sponsor": true,
  "sponsorship_budget": "10000-50000",
  "decision_timeline": "Q2 2025"
}
```

### membership.permissions
```json
{
  "can_delete_deals": false,
  "can_export_data": true,
  "can_manage_templates": true,
  "restricted_companies": []
}
```

### organization.settings
```json
{
  "currency": "EUR",
  "fiscal_year_start": "01-01",
  "pipeline_stages_custom": false,
  "notification_preferences": {
    "email_digest": "daily",
    "reminder_notifications": true
  },
  "branding": {
    "primary_color": "#3B82F6",
    "logo_url": "https://..."
  }
}
```

## Performance Considerations

### Query Optimization
1. **Always include organization_id** in WHERE clause
2. **Use indexed columns** for filtering
3. **Limit JOIN depth** to 2-3 levels
4. **Use CTEs** for complex aggregations
5. **Leverage JSONB indexes** for custom_fields queries

### Scalability Notes
- **Partitioning**: Consider partitioning activities and audit_logs by date
- **Archiving**: Archive old deals (>2 years) to separate table
- **Caching**: Cache pipeline metrics and statistics
- **Read replicas**: Use for analytics queries
- **Connection pooling**: Use PgBouncer for high concurrency

### Monitoring Queries
```sql
-- Check table sizes
SELECT
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Check index usage
SELECT
  schemaname,
  tablename,
  indexname,
  idx_scan,
  idx_tup_read,
  idx_tup_fetch
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
ORDER BY idx_scan ASC;

-- Check slow queries (if pg_stat_statements enabled)
SELECT
  query,
  calls,
  total_time,
  mean_time,
  max_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 20;
```

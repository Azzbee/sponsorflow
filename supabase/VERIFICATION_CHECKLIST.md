# Database Migration Verification Checklist

Use this checklist to verify your SponsorFlow database migration was successful.

## Pre-Migration Checks

- [ ] Supabase project created
- [ ] Database credentials obtained
- [ ] Backup of existing data (if applicable)
- [ ] Migration files reviewed
- [ ] Team notified of migration

## Migration Execution

- [ ] Migration file uploaded/executed
- [ ] No errors in SQL execution log
- [ ] All statements completed successfully
- [ ] Seed data loaded (optional)
- [ ] Migration time recorded: ________

## Post-Migration Verification

### 1. Tables Created
Run this query and verify all 10 tables exist:
```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;
```

Expected tables:
- [ ] activities
- [ ] audit_logs
- [ ] companies
- [ ] contacts
- [ ] deals
- [ ] email_templates
- [ ] memberships
- [ ] organizations
- [ ] reminders
- [ ] users

### 2. Enums Created
```sql
SELECT typname FROM pg_type WHERE typtype = 'e' ORDER BY typname;
```

Expected enums:
- [ ] activity_type
- [ ] deal_stage
- [ ] organization_type
- [ ] subscription_status
- [ ] user_role

### 3. Row Level Security Enabled
```sql
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
```

All tables should have `rowsecurity = true`:
- [ ] All 10 tables have RLS enabled

### 4. Policies Created
```sql
SELECT COUNT(*) as policy_count
FROM pg_policies
WHERE schemaname = 'public';
```

- [ ] At least 20 policies created

### 5. Triggers Created
```sql
SELECT trigger_name, event_object_table
FROM information_schema.triggers
WHERE trigger_schema = 'public'
ORDER BY event_object_table;
```

Expected triggers on each table:
- [ ] update_organizations_updated_at
- [ ] update_users_updated_at
- [ ] update_memberships_updated_at
- [ ] update_companies_updated_at
- [ ] update_contacts_updated_at
- [ ] update_deals_updated_at (+ track_deal_stage_change)
- [ ] update_activities_updated_at (+ update_company_last_contact)
- [ ] update_reminders_updated_at (+ complete_reminder)
- [ ] update_email_templates_updated_at

### 6. Functions Created
```sql
SELECT routine_name
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_type = 'FUNCTION'
ORDER BY routine_name;
```

Expected functions:
- [ ] complete_reminder
- [ ] get_deal_timeline
- [ ] get_pipeline_metrics
- [ ] get_upcoming_reminders
- [ ] get_user_organization_ids
- [ ] track_deal_stage_change
- [ ] update_company_last_contact
- [ ] update_updated_at_column

### 7. Indexes Created
```sql
SELECT COUNT(*) as index_count
FROM pg_indexes
WHERE schemaname = 'public'
  AND indexname NOT LIKE '%_pkey';
```

- [ ] At least 40 indexes created (excluding primary keys)

### 8. Foreign Keys Created
```sql
SELECT COUNT(*) as fk_count
FROM information_schema.table_constraints
WHERE constraint_schema = 'public'
  AND constraint_type = 'FOREIGN KEY';
```

- [ ] At least 20 foreign key constraints created

### 9. Seed Data Loaded (if applicable)
```sql
SELECT COUNT(*) as template_count
FROM email_templates
WHERE is_global = true;
```

- [ ] 10 global email templates exist

## Functional Testing

### 10. Create Test Organization
```sql
INSERT INTO organizations (name, type, subscription_status, trial_ends_at)
VALUES ('Test Organization', 'bde', 'trial', NOW() + INTERVAL '30 days')
RETURNING *;
```

- [ ] Organization created successfully
- [ ] UUID generated automatically
- [ ] Timestamps set correctly
- [ ] Trial end date calculated

### 11. Test Updated_at Trigger
```sql
-- Update the test organization
UPDATE organizations
SET name = 'Updated Test Organization'
WHERE name = 'Test Organization';

-- Verify updated_at changed
SELECT name, created_at, updated_at
FROM organizations
WHERE name = 'Updated Test Organization';
```

- [ ] updated_at timestamp changed
- [ ] updated_at > created_at

### 12. Test RLS Policies
```sql
-- This should work (no RLS context needed for direct SQL)
SELECT COUNT(*) FROM organizations;

-- Test with auth context (should be empty without valid user)
SET request.jwt.claims.sub = '00000000-0000-0000-0000-000000000000';
SELECT COUNT(*) FROM organizations;
```

- [ ] RLS policies are active
- [ ] Unauthorized access blocked

### 13. Test Helper Functions
```sql
-- Get pipeline metrics for test org
SELECT * FROM get_pipeline_metrics('<test-org-id>');
```

- [ ] Function returns expected structure
- [ ] No errors thrown

### 14. Test Foreign Keys
```sql
-- Try to create a company without organization
INSERT INTO companies (organization_id, name)
VALUES ('00000000-0000-0000-0000-000000000000', 'Test Company');
```

- [ ] Foreign key constraint prevents invalid insert

### 15. Test Cascade Deletes
```sql
-- Create org → membership chain
INSERT INTO organizations (name, type) VALUES ('Delete Test', 'bde') RETURNING id;
-- Note the ID
INSERT INTO users (email, full_name) VALUES ('test@example.com', 'Test User') RETURNING id;
-- Note the ID
INSERT INTO memberships (user_id, organization_id, role)
VALUES ('<user-id>', '<org-id>', 'member');

-- Delete organization
DELETE FROM organizations WHERE name = 'Delete Test';

-- Check membership was also deleted
SELECT COUNT(*) FROM memberships WHERE organization_id = '<org-id>';
```

- [ ] Cascade delete works correctly
- [ ] Membership removed when organization deleted

## Performance Testing

### 16. Index Usage Verification
```sql
EXPLAIN ANALYZE
SELECT *
FROM deals
WHERE organization_id = '<test-org-id>'
  AND stage = 'contacted'
  AND deleted_at IS NULL;
```

- [ ] Query uses indexes
- [ ] Execution time < 100ms
- [ ] No sequential scans on large tables

### 17. Pipeline Query Performance
```sql
EXPLAIN ANALYZE
SELECT
  d.*,
  c.name as company_name,
  u.full_name as owner_name
FROM deals d
JOIN companies c ON c.id = d.company_id
LEFT JOIN users u ON u.id = d.owner_id
WHERE d.organization_id = '<test-org-id>'
  AND d.deleted_at IS NULL
LIMIT 50;
```

- [ ] Query plan looks efficient
- [ ] Joins use indexes
- [ ] Execution time acceptable

## Security Verification

### 18. Verify Email Validation
```sql
-- This should fail
INSERT INTO users (email, full_name)
VALUES ('invalid-email', 'Test User');
```

- [ ] Invalid email rejected by constraint

### 19. Verify Check Constraints
```sql
-- This should fail (probability > 100)
INSERT INTO deals (organization_id, company_id, title, probability)
VALUES ('<org-id>', '<company-id>', 'Test Deal', 150);
```

- [ ] Check constraint prevents invalid data

### 20. Verify Soft Deletes
```sql
UPDATE companies
SET deleted_at = NOW()
WHERE id = '<test-company-id>';

-- Should not appear in normal queries
SELECT COUNT(*)
FROM companies
WHERE id = '<test-company-id>'
  AND deleted_at IS NULL;
```

- [ ] Soft delete works
- [ ] Record still exists in table
- [ ] Excluded from normal queries

## Integration Testing

### 21. Test Deal Stage Tracking
```sql
-- Create a deal
INSERT INTO deals (organization_id, company_id, title, stage)
VALUES ('<org-id>', '<company-id>', 'Stage Test Deal', 'identified')
RETURNING *;

-- Update stage
UPDATE deals
SET stage = 'contacted'
WHERE title = 'Stage Test Deal';

-- Check stage_history
SELECT stage_history FROM deals WHERE title = 'Stage Test Deal';
```

- [ ] stage_history array contains change
- [ ] Automatic activity created
- [ ] Timestamps recorded

### 22. Test Company Last Contact Update
```sql
-- Create activity
INSERT INTO activities (
  organization_id,
  company_id,
  type,
  title,
  activity_date
) VALUES (
  '<org-id>',
  '<company-id>',
  'email_sent',
  'Test Email',
  NOW()
);

-- Check company last_contact_date
SELECT last_contact_date
FROM companies
WHERE id = '<company-id>';
```

- [ ] last_contact_date updated to today
- [ ] Trigger fired successfully

## Cleanup

### 23. Remove Test Data
```sql
-- Delete test records
DELETE FROM organizations WHERE name LIKE '%Test%';
DELETE FROM users WHERE email LIKE '%test@%';
```

- [ ] Test data removed
- [ ] Database clean for production

## Documentation Verification

- [ ] README.md reviewed
- [ ] QUERIES.md examples tested
- [ ] SCHEMA_DIAGRAM.md matches actual schema
- [ ] MIGRATION_GUIDE.md steps followed
- [ ] DATABASE_OVERVIEW.md accurate

## Environment Configuration

- [ ] .env.local updated with Supabase credentials
- [ ] NEXT_PUBLIC_SUPABASE_URL set
- [ ] NEXT_PUBLIC_SUPABASE_ANON_KEY set
- [ ] SUPABASE_SERVICE_ROLE_KEY set (for server)

## Storage Configuration (if applicable)

- [ ] organization-logos bucket created
- [ ] company-logos bucket created
- [ ] user-avatars bucket created
- [ ] attachments bucket created
- [ ] Storage policies configured

## TypeScript Integration

- [ ] types.ts file reviewed
- [ ] Supabase client configured with types
- [ ] Type checking works in IDE
- [ ] No TypeScript errors

## Monitoring Setup

- [ ] Supabase dashboard accessible
- [ ] Query logs visible
- [ ] Real-time working
- [ ] API keys secured

## Final Sign-Off

Migration completed by: ________________
Date: ________________
Time: ________________

Issues encountered:
_________________________________________________
_________________________________________________
_________________________________________________

Resolved: [ ] Yes  [ ] No

Production ready: [ ] Yes  [ ] No

Notes:
_________________________________________________
_________________________________________________
_________________________________________________

---

## Quick Verification Script

Run this single query to check all major components:

```sql
SELECT
  'Tables' as component,
  COUNT(*)::text as count,
  '10 expected' as expected
FROM information_schema.tables
WHERE table_schema = 'public' AND table_type = 'BASE TABLE'

UNION ALL

SELECT
  'Enums',
  COUNT(*)::text,
  '5 expected'
FROM pg_type WHERE typtype = 'e'

UNION ALL

SELECT
  'RLS Policies',
  COUNT(*)::text,
  '20+ expected'
FROM pg_policies WHERE schemaname = 'public'

UNION ALL

SELECT
  'Triggers',
  COUNT(DISTINCT trigger_name)::text,
  '10+ expected'
FROM information_schema.triggers WHERE trigger_schema = 'public'

UNION ALL

SELECT
  'Functions',
  COUNT(*)::text,
  '8 expected'
FROM information_schema.routines
WHERE routine_schema = 'public' AND routine_type = 'FUNCTION'

UNION ALL

SELECT
  'Indexes',
  COUNT(*)::text,
  '50+ expected'
FROM pg_indexes WHERE schemaname = 'public'

UNION ALL

SELECT
  'Email Templates',
  COUNT(*)::text,
  '10 expected'
FROM email_templates WHERE is_global = true;
```

Expected output:
```
component       | count | expected
----------------|-------|-------------
Tables          | 10    | 10 expected
Enums           | 5     | 5 expected
RLS Policies    | 20+   | 20+ expected
Triggers        | 10+   | 10+ expected
Functions       | 8     | 8 expected
Indexes         | 50+   | 50+ expected
Email Templates | 10    | 10 expected
```

If all counts match expectations, your migration is successful! ✓

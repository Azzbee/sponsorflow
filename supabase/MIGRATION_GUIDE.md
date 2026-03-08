# SponsorFlow Database Migration Guide

Step-by-step guide to set up the SponsorFlow database schema in Supabase.

## Prerequisites

- [ ] Supabase account created
- [ ] Supabase project created
- [ ] Supabase CLI installed (`npm install -g supabase`)
- [ ] Project connected to Supabase (`supabase login` and `supabase link`)

## Migration Steps

### 1. Initial Setup

#### Option A: Using Supabase Dashboard (Recommended for first-time setup)

1. **Open Supabase Dashboard**
   - Navigate to https://app.supabase.com
   - Select your project

2. **Run Initial Schema Migration**
   - Go to "SQL Editor" in the left sidebar
   - Click "New Query"
   - Copy the entire contents of `supabase/migrations/001_initial_schema.sql`
   - Paste into the SQL editor
   - Click "Run" (or press Cmd/Ctrl + Enter)
   - Wait for completion (should take 5-10 seconds)

3. **Verify Tables Created**
   - Go to "Table Editor" in the left sidebar
   - You should see all 10 tables:
     - organizations
     - users
     - memberships
     - companies
     - contacts
     - deals
     - activities
     - reminders
     - email_templates
     - audit_logs

4. **Run Seed Data (Optional)**
   - Return to "SQL Editor"
   - Click "New Query"
   - Copy the entire contents of `supabase/seed.sql`
   - Paste and run
   - This will create 10 default French email templates

#### Option B: Using Supabase CLI (Recommended for development)

1. **Initialize Supabase locally**
   ```bash
   cd /Users/adamzer/Desktop/SponsorFlow
   supabase init
   ```

2. **Start local Supabase**
   ```bash
   supabase start
   ```
   This will start a local PostgreSQL database, Supabase API, and Studio.

3. **Apply migrations**
   ```bash
   # Apply the initial schema
   supabase db reset
   ```

4. **Run seed data**
   ```bash
   psql postgresql://postgres:postgres@localhost:54322/postgres -f supabase/seed.sql
   ```

5. **Push to remote Supabase**
   ```bash
   # Link to your remote project
   supabase link --project-ref <your-project-ref>

   # Push migrations
   supabase db push
   ```

### 2. Verify Installation

Run these verification queries in the SQL Editor:

```sql
-- Check all tables exist
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;
-- Expected: 10 tables

-- Check all enums exist
SELECT typname
FROM pg_type
WHERE typtype = 'e'
ORDER BY typname;
-- Expected: 5 enums

-- Check RLS is enabled
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
-- All should have rowsecurity = true

-- Check triggers exist
SELECT trigger_name, event_object_table
FROM information_schema.triggers
WHERE trigger_schema = 'public'
ORDER BY event_object_table, trigger_name;
-- Should see multiple triggers

-- Check functions exist
SELECT routine_name
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_type = 'FUNCTION'
ORDER BY routine_name;
-- Should see helper functions

-- Check email templates seeded
SELECT COUNT(*) as template_count
FROM email_templates
WHERE is_global = true;
-- Expected: 10 templates
```

### 3. Configure Authentication

1. **Enable Email Authentication**
   - Go to "Authentication" > "Providers"
   - Ensure "Email" is enabled
   - Configure email templates if needed

2. **Configure Email Settings** (Optional)
   - Set up SMTP for production emails
   - Customize auth email templates

3. **Set up OAuth Providers** (Optional)
   - Google, GitHub, etc.
   - Configure redirect URLs

### 4. Set Up Storage (for logos and attachments)

1. **Create Storage Buckets**
   - Go to "Storage" in the dashboard
   - Create the following buckets:

   ```sql
   -- Run in SQL Editor to create buckets via SQL
   INSERT INTO storage.buckets (id, name, public)
   VALUES
     ('organization-logos', 'organization-logos', true),
     ('company-logos', 'company-logos', true),
     ('user-avatars', 'user-avatars', true),
     ('attachments', 'attachments', false);
   ```

2. **Set Storage Policies**
   ```sql
   -- Organization logos - public read, authenticated write
   CREATE POLICY "Public can view organization logos"
     ON storage.objects FOR SELECT
     USING (bucket_id = 'organization-logos');

   CREATE POLICY "Authenticated users can upload organization logos"
     ON storage.objects FOR INSERT
     WITH CHECK (bucket_id = 'organization-logos' AND auth.role() = 'authenticated');

   -- Company logos - public read, authenticated write
   CREATE POLICY "Public can view company logos"
     ON storage.objects FOR SELECT
     USING (bucket_id = 'company-logos');

   CREATE POLICY "Authenticated users can upload company logos"
     ON storage.objects FOR INSERT
     WITH CHECK (bucket_id = 'company-logos' AND auth.role() = 'authenticated');

   -- User avatars - public read, owner write
   CREATE POLICY "Public can view avatars"
     ON storage.objects FOR SELECT
     USING (bucket_id = 'user-avatars');

   CREATE POLICY "Users can upload their own avatar"
     ON storage.objects FOR INSERT
     WITH CHECK (
       bucket_id = 'user-avatars'
       AND auth.uid()::text = (storage.foldername(name))[1]
     );

   -- Attachments - organization members only
   CREATE POLICY "Organization members can view attachments"
     ON storage.objects FOR SELECT
     USING (
       bucket_id = 'attachments'
       AND (storage.foldername(name))[1] IN (
         SELECT organization_id::text
         FROM memberships m
         JOIN users u ON u.id = m.user_id
         WHERE u.auth_id = auth.uid()
       )
     );

   CREATE POLICY "Organization members can upload attachments"
     ON storage.objects FOR INSERT
     WITH CHECK (
       bucket_id = 'attachments'
       AND (storage.foldername(name))[1] IN (
         SELECT organization_id::text
         FROM memberships m
         JOIN users u ON u.id = m.user_id
         WHERE u.auth_id = auth.uid()
       )
     );
   ```

### 5. Generate TypeScript Types

```bash
# Install Supabase CLI if not already installed
npm install -g supabase

# Generate types
supabase gen types typescript --project-id <your-project-id> > lib/supabase/types.ts

# Or use the provided types file (already created)
# The types are already defined in lib/supabase/types.ts
```

### 6. Update Environment Variables

Create or update `.env.local`:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Get these values from:
- Dashboard > Settings > API

### 7. Test the Setup

1. **Create a test organization**
   ```sql
   INSERT INTO organizations (name, type, subscription_status, trial_ends_at)
   VALUES ('Test BDE', 'bde', 'trial', NOW() + INTERVAL '30 days')
   RETURNING *;
   ```

2. **Create a test user**
   - Sign up through your application
   - Or create directly in Supabase Auth

3. **Create a membership**
   ```sql
   -- Get the user_id and org_id from above
   INSERT INTO memberships (user_id, organization_id, role)
   VALUES ('<user-id>', '<org-id>', 'owner');
   ```

4. **Test RLS policies**
   - Log in as the test user
   - Try to query data
   - Verify you only see data from your organization

### 8. Performance Optimization

#### Add Additional Indexes (if needed)

```sql
-- Add covering indexes for common queries
CREATE INDEX idx_deals_org_stage_date
  ON deals(organization_id, stage, expected_close_date)
  WHERE deleted_at IS NULL;

CREATE INDEX idx_activities_org_date
  ON activities(organization_id, activity_date DESC);

CREATE INDEX idx_companies_org_updated
  ON companies(organization_id, updated_at DESC)
  WHERE deleted_at IS NULL;
```

#### Enable pg_stat_statements

```sql
-- Enable query performance tracking
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
```

### 9. Set Up Monitoring

1. **Enable Database Logs**
   - Dashboard > Settings > Logs
   - Enable query logging

2. **Set Up Alerts** (Production only)
   - Supabase Dashboard > Settings > Alerts
   - Configure alerts for:
     - High CPU usage
     - Connection pool exhaustion
     - Query performance issues

3. **Monitor Key Metrics**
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
     idx_scan
   FROM pg_stat_user_indexes
   WHERE schemaname = 'public'
   ORDER BY idx_scan ASC;
   ```

### 10. Backup Strategy

1. **Enable Point-in-Time Recovery** (PITR)
   - Available on Pro plan and above
   - Dashboard > Settings > Database > Point-in-Time Recovery

2. **Set Up Automated Backups**
   - Supabase automatically creates daily backups
   - Verify in Dashboard > Settings > Database > Backups

3. **Export Schema** (for version control)
   ```bash
   # Export schema regularly
   pg_dump \
     --schema-only \
     --no-owner \
     --no-privileges \
     postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres \
     > schema_backup_$(date +%Y%m%d).sql
   ```

## Common Issues and Solutions

### Issue 1: RLS Policies Not Working

**Symptom**: Users can see data from other organizations

**Solution**:
```sql
-- Verify RLS is enabled
SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';

-- Check policy definition
SELECT * FROM pg_policies WHERE schemaname = 'public';

-- Test as specific user
SET request.jwt.claims.sub = '<user-auth-id>';
SELECT * FROM deals;
```

### Issue 2: Slow Queries

**Symptom**: Queries taking >1 second

**Solution**:
```sql
-- Analyze query performance
EXPLAIN ANALYZE
SELECT * FROM deals
WHERE organization_id = '<org-id>'
  AND stage = 'contacted';

-- Add missing indexes if needed
-- Check index usage above
```

### Issue 3: Foreign Key Constraint Violations

**Symptom**: Cannot insert data due to FK errors

**Solution**:
- Verify parent records exist first
- Check cascade delete rules
- Ensure organization_id is set correctly

### Issue 4: Type Mismatches in TypeScript

**Symptom**: TypeScript errors when using Supabase client

**Solution**:
```bash
# Regenerate types
supabase gen types typescript --project-id <your-project-id> > lib/supabase/types.ts

# Or update manually in lib/supabase/types.ts
```

## Rollback Procedure

If you need to rollback the migration:

```sql
-- Drop all tables (WARNING: This deletes all data!)
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS email_templates CASCADE;
DROP TABLE IF EXISTS reminders CASCADE;
DROP TABLE IF EXISTS activities CASCADE;
DROP TABLE IF EXISTS deals CASCADE;
DROP TABLE IF EXISTS contacts CASCADE;
DROP TABLE IF EXISTS companies CASCADE;
DROP TABLE IF EXISTS memberships CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS organizations CASCADE;

-- Drop all types
DROP TYPE IF EXISTS subscription_status CASCADE;
DROP TYPE IF EXISTS activity_type CASCADE;
DROP TYPE IF EXISTS deal_stage CASCADE;
DROP TYPE IF EXISTS user_role CASCADE;
DROP TYPE IF EXISTS organization_type CASCADE;

-- Drop all functions
DROP FUNCTION IF EXISTS get_deal_timeline CASCADE;
DROP FUNCTION IF EXISTS get_upcoming_reminders CASCADE;
DROP FUNCTION IF EXISTS get_pipeline_metrics CASCADE;
DROP FUNCTION IF EXISTS get_user_organization_ids CASCADE;
DROP FUNCTION IF EXISTS complete_reminder CASCADE;
DROP FUNCTION IF EXISTS update_company_last_contact CASCADE;
DROP FUNCTION IF EXISTS track_deal_stage_change CASCADE;
DROP FUNCTION IF EXISTS update_updated_at_column CASCADE;
```

## Next Steps

After successful migration:

1. **Set up your first organization**
2. **Import existing data** (if migrating from another system)
3. **Configure email templates** for your organization
4. **Invite team members**
5. **Start tracking companies and deals**

## Support

For issues:
1. Check the logs: Dashboard > Logs
2. Review documentation: `supabase/README.md`
3. Check query examples: `supabase/QUERIES.md`
4. Review schema diagram: `supabase/SCHEMA_DIAGRAM.md`

## Maintenance Schedule

Recommended maintenance tasks:

- **Daily**: Monitor query performance
- **Weekly**: Review slow queries and optimize
- **Monthly**: Archive old audit logs (>90 days)
- **Quarterly**: Review and optimize indexes
- **Annually**: Review data retention policies

## Version History

- **v1.0.0** (2025-12-21): Initial schema migration
  - 10 core tables
  - 5 enums
  - RLS policies for all tables
  - Helper functions and triggers
  - 10 default French email templates

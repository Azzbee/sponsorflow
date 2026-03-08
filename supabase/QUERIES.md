# Common Database Queries

Quick reference guide for frequently used database queries in SponsorFlow.

## Table of Contents
- [Organization Queries](#organization-queries)
- [User & Membership Queries](#user--membership-queries)
- [Company Queries](#company-queries)
- [Deal Queries](#deal-queries)
- [Activity Queries](#activity-queries)
- [Reminder Queries](#reminder-queries)
- [Analytics & Reporting](#analytics--reporting)

## Organization Queries

### Get organization with subscription info
```sql
SELECT
  o.*,
  COUNT(DISTINCT m.user_id) as member_count,
  COUNT(DISTINCT d.id) as deal_count,
  SUM(d.amount) FILTER (WHERE d.stage = 'paid') as total_revenue
FROM organizations o
LEFT JOIN memberships m ON m.organization_id = o.id
LEFT JOIN deals d ON d.organization_id = o.id AND d.deleted_at IS NULL
WHERE o.id = '<org-id>'
GROUP BY o.id;
```

### Get organizations with expiring trials
```sql
SELECT *
FROM organizations
WHERE subscription_status = 'trial'
  AND trial_ends_at <= NOW() + INTERVAL '7 days'
  AND trial_ends_at > NOW()
ORDER BY trial_ends_at ASC;
```

## User & Membership Queries

### Get user with all organizations
```sql
SELECT
  u.*,
  json_agg(json_build_object(
    'organization_id', o.id,
    'organization_name', o.name,
    'role', m.role,
    'joined_at', m.created_at
  )) as organizations
FROM users u
JOIN memberships m ON m.user_id = u.id
JOIN organizations o ON o.id = m.organization_id
WHERE u.auth_id = '<auth-id>'
GROUP BY u.id;
```

### Get organization members with roles
```sql
SELECT
  u.id,
  u.full_name,
  u.email,
  u.avatar_url,
  m.role,
  m.created_at as joined_at,
  COUNT(DISTINCT d.id) as owned_deals,
  u.last_login_at
FROM memberships m
JOIN users u ON u.id = m.user_id
LEFT JOIN deals d ON d.owner_id = u.id AND d.deleted_at IS NULL
WHERE m.organization_id = '<org-id>'
GROUP BY u.id, m.role, m.created_at
ORDER BY m.role, u.full_name;
```

### Check user permissions
```sql
SELECT
  m.role,
  m.permissions,
  o.name as organization_name
FROM memberships m
JOIN users u ON u.id = m.user_id
JOIN organizations o ON o.id = m.organization_id
WHERE u.auth_id = '<auth-id>'
  AND m.organization_id = '<org-id>';
```

## Company Queries

### Get companies with deal statistics
```sql
SELECT
  c.*,
  COUNT(d.id) as total_deals,
  COUNT(d.id) FILTER (WHERE d.stage IN ('committed', 'paid')) as won_deals,
  SUM(d.amount) FILTER (WHERE d.stage = 'paid') as total_revenue,
  MAX(d.created_at) as last_deal_date,
  COUNT(DISTINCT con.id) as contact_count
FROM companies c
LEFT JOIN deals d ON d.company_id = c.id AND d.deleted_at IS NULL
LEFT JOIN contacts con ON con.company_id = c.id AND con.deleted_at IS NULL
WHERE c.organization_id = '<org-id>'
  AND c.deleted_at IS NULL
GROUP BY c.id
ORDER BY total_revenue DESC NULLS LAST;
```

### Get companies needing follow-up
```sql
SELECT
  c.id,
  c.name,
  c.last_contact_date,
  NOW()::DATE - c.last_contact_date as days_since_contact,
  COUNT(d.id) as active_deals
FROM companies c
LEFT JOIN deals d ON d.company_id = c.id
  AND d.stage NOT IN ('paid', 'lost')
  AND d.deleted_at IS NULL
WHERE c.organization_id = '<org-id>'
  AND c.deleted_at IS NULL
  AND (
    c.last_contact_date < NOW() - INTERVAL '30 days'
    OR c.last_contact_date IS NULL
  )
GROUP BY c.id, c.name, c.last_contact_date
ORDER BY c.last_contact_date ASC NULLS FIRST;
```

### Search companies by name or tag
```sql
SELECT *
FROM companies
WHERE organization_id = '<org-id>'
  AND deleted_at IS NULL
  AND (
    name ILIKE '%<search-term>%'
    OR '<search-tag>' = ANY(tags)
    OR industry ILIKE '%<search-term>%'
  )
ORDER BY last_contact_date DESC NULLS LAST;
```

### Get top companies by relationship score
```sql
SELECT
  c.name,
  c.industry,
  c.relationship_score,
  c.last_contact_date,
  COUNT(d.id) as total_deals,
  SUM(d.amount) FILTER (WHERE d.stage = 'paid') as lifetime_value
FROM companies c
LEFT JOIN deals d ON d.company_id = c.id AND d.deleted_at IS NULL
WHERE c.organization_id = '<org-id>'
  AND c.deleted_at IS NULL
  AND c.relationship_score IS NOT NULL
GROUP BY c.id
ORDER BY c.relationship_score DESC, lifetime_value DESC NULLS LAST
LIMIT 10;
```

## Deal Queries

### Get deals in pipeline with company info
```sql
SELECT
  d.*,
  c.name as company_name,
  c.logo_url as company_logo,
  u.full_name as owner_name,
  COUNT(a.id) as activity_count,
  MAX(a.activity_date) as last_activity_date
FROM deals d
JOIN companies c ON c.id = d.company_id
LEFT JOIN users u ON u.id = d.owner_id
LEFT JOIN activities a ON a.deal_id = d.id
WHERE d.organization_id = '<org-id>'
  AND d.deleted_at IS NULL
  AND d.stage NOT IN ('paid', 'lost')
GROUP BY d.id, c.name, c.logo_url, u.full_name
ORDER BY d.expected_close_date ASC NULLS LAST;
```

### Get deals by stage (Kanban view)
```sql
SELECT
  d.stage,
  json_agg(json_build_object(
    'id', d.id,
    'title', d.title,
    'amount', d.amount,
    'probability', d.probability,
    'priority', d.priority,
    'company_name', c.name,
    'owner_name', u.full_name,
    'expected_close_date', d.expected_close_date
  ) ORDER BY d.expected_close_date ASC NULLS LAST) as deals
FROM deals d
JOIN companies c ON c.id = d.company_id
LEFT JOIN users u ON u.id = d.owner_id
WHERE d.organization_id = '<org-id>'
  AND d.deleted_at IS NULL
GROUP BY d.stage
ORDER BY
  CASE d.stage
    WHEN 'identified' THEN 1
    WHEN 'contacted' THEN 2
    WHEN 'meeting' THEN 3
    WHEN 'negotiation' THEN 4
    WHEN 'committed' THEN 5
    WHEN 'paid' THEN 6
    WHEN 'lost' THEN 7
  END;
```

### Get deals closing this month
```sql
SELECT
  d.*,
  c.name as company_name,
  u.full_name as owner_name,
  d.amount * d.probability / 100 as weighted_value
FROM deals d
JOIN companies c ON c.id = d.company_id
LEFT JOIN users u ON u.id = d.owner_id
WHERE d.organization_id = '<org-id>'
  AND d.deleted_at IS NULL
  AND d.stage NOT IN ('paid', 'lost')
  AND d.expected_close_date >= DATE_TRUNC('month', CURRENT_DATE)
  AND d.expected_close_date < DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month'
ORDER BY d.expected_close_date ASC, d.amount DESC;
```

### Get won deals (revenue tracking)
```sql
SELECT
  d.*,
  c.name as company_name,
  u.full_name as owner_name,
  DATE_TRUNC('month', d.actual_close_date) as close_month
FROM deals d
JOIN companies c ON c.id = d.company_id
LEFT JOIN users u ON u.id = d.owner_id
WHERE d.organization_id = '<org-id>'
  AND d.stage = 'paid'
  AND d.actual_close_date >= '<start-date>'
  AND d.actual_close_date <= '<end-date>'
ORDER BY d.actual_close_date DESC;
```

### Get lost deals with reasons
```sql
SELECT
  d.id,
  d.title,
  c.name as company_name,
  d.amount,
  d.lost_reason,
  d.lost_date,
  d.stage_history
FROM deals d
JOIN companies c ON c.id = d.company_id
WHERE d.organization_id = '<org-id>'
  AND d.stage = 'lost'
  AND d.lost_date >= NOW() - INTERVAL '90 days'
ORDER BY d.lost_date DESC;
```

## Activity Queries

### Get recent activities across all deals
```sql
SELECT
  a.*,
  d.title as deal_title,
  c.name as company_name,
  u.full_name as created_by_name
FROM activities a
LEFT JOIN deals d ON d.id = a.deal_id
LEFT JOIN companies c ON c.id = a.company_id
LEFT JOIN users u ON u.id = a.created_by
WHERE a.organization_id = '<org-id>'
ORDER BY a.activity_date DESC
LIMIT 50;
```

### Get activity timeline for a deal
```sql
SELECT
  a.*,
  u.full_name as created_by_name,
  con.first_name || ' ' || con.last_name as contact_name
FROM activities a
LEFT JOIN users u ON u.id = a.created_by
LEFT JOIN contacts con ON con.id = a.contact_id
WHERE a.deal_id = '<deal-id>'
ORDER BY a.activity_date DESC;
```

### Get email history for a company
```sql
SELECT
  a.id,
  a.email_subject,
  a.email_from,
  a.email_to,
  a.activity_date,
  a.type,
  d.title as deal_title,
  u.full_name as sent_by
FROM activities a
LEFT JOIN deals d ON d.id = a.deal_id
LEFT JOIN users u ON u.id = a.created_by
WHERE a.company_id = '<company-id>'
  AND a.type IN ('email_sent', 'email_received')
ORDER BY a.activity_date DESC;
```

### Get call statistics by user
```sql
SELECT
  u.full_name,
  COUNT(*) as total_calls,
  COUNT(*) FILTER (WHERE a.outcome = 'successful') as successful_calls,
  COUNT(*) FILTER (WHERE a.outcome = 'voicemail') as voicemails,
  COUNT(*) FILTER (WHERE a.outcome = 'no_answer') as no_answers,
  AVG(a.duration_minutes) FILTER (WHERE a.outcome = 'successful') as avg_call_duration
FROM activities a
JOIN users u ON u.id = a.created_by
WHERE a.organization_id = '<org-id>'
  AND a.type = 'call'
  AND a.activity_date >= NOW() - INTERVAL '30 days'
GROUP BY u.id, u.full_name
ORDER BY total_calls DESC;
```

## Reminder Queries

### Get upcoming reminders for a user
```sql
SELECT
  r.*,
  d.title as deal_title,
  c.name as company_name,
  u.full_name as assigned_to_name
FROM reminders r
LEFT JOIN deals d ON d.id = r.deal_id
LEFT JOIN companies c ON c.id = r.company_id
JOIN users u ON u.id = r.assigned_to
WHERE r.organization_id = '<org-id>'
  AND r.assigned_to = '<user-id>'
  AND r.completed = false
  AND r.due_date >= NOW()
  AND r.due_date <= NOW() + INTERVAL '7 days'
ORDER BY r.due_date ASC, r.priority DESC;
```

### Get overdue reminders
```sql
SELECT
  r.*,
  d.title as deal_title,
  c.name as company_name,
  u.full_name as assigned_to_name,
  NOW()::DATE - r.due_date::DATE as days_overdue
FROM reminders r
LEFT JOIN deals d ON d.id = r.deal_id
LEFT JOIN companies c ON c.id = r.company_id
JOIN users u ON u.id = r.assigned_to
WHERE r.organization_id = '<org-id>'
  AND r.completed = false
  AND r.due_date < NOW()
ORDER BY r.due_date ASC;
```

### Get reminder completion statistics
```sql
SELECT
  u.full_name,
  COUNT(*) as total_reminders,
  COUNT(*) FILTER (WHERE r.completed = true) as completed_reminders,
  COUNT(*) FILTER (WHERE r.completed = true AND r.completed_at <= r.due_date) as on_time_completions,
  COUNT(*) FILTER (WHERE r.completed = false AND r.due_date < NOW()) as overdue_reminders,
  ROUND(
    COUNT(*) FILTER (WHERE r.completed = true AND r.completed_at <= r.due_date)::NUMERIC /
    NULLIF(COUNT(*) FILTER (WHERE r.completed = true), 0) * 100,
    2
  ) as on_time_percentage
FROM reminders r
JOIN users u ON u.id = r.assigned_to
WHERE r.organization_id = '<org-id>'
  AND r.created_at >= NOW() - INTERVAL '90 days'
GROUP BY u.id, u.full_name
ORDER BY total_reminders DESC;
```

## Analytics & Reporting

### Pipeline metrics by stage
```sql
SELECT * FROM get_pipeline_metrics('<org-id>');
```

### Monthly revenue trend
```sql
SELECT
  DATE_TRUNC('month', d.actual_close_date) as month,
  COUNT(*) as deals_won,
  SUM(d.amount) as revenue,
  AVG(d.amount) as avg_deal_size
FROM deals d
WHERE d.organization_id = '<org-id>'
  AND d.stage = 'paid'
  AND d.actual_close_date >= NOW() - INTERVAL '12 months'
GROUP BY DATE_TRUNC('month', d.actual_close_date)
ORDER BY month DESC;
```

### Win rate by stage
```sql
WITH stage_transitions AS (
  SELECT
    d.id,
    sh->>'to_stage' as reached_stage,
    CASE
      WHEN d.stage = 'paid' THEN true
      WHEN d.stage = 'lost' THEN false
      ELSE NULL
    END as is_won
  FROM deals d,
  LATERAL jsonb_array_elements(d.stage_history) sh
  WHERE d.organization_id = '<org-id>'
    AND d.stage IN ('paid', 'lost')
)
SELECT
  reached_stage,
  COUNT(*) as total_deals,
  COUNT(*) FILTER (WHERE is_won = true) as won_deals,
  ROUND(
    COUNT(*) FILTER (WHERE is_won = true)::NUMERIC / COUNT(*) * 100,
    2
  ) as win_rate_percentage
FROM stage_transitions
WHERE is_won IS NOT NULL
GROUP BY reached_stage
ORDER BY
  CASE reached_stage
    WHEN 'identified' THEN 1
    WHEN 'contacted' THEN 2
    WHEN 'meeting' THEN 3
    WHEN 'negotiation' THEN 4
    WHEN 'committed' THEN 5
  END;
```

### Average time in each stage
```sql
WITH stage_durations AS (
  SELECT
    d.id,
    sh->>'from_stage' as from_stage,
    sh->>'to_stage' as to_stage,
    (sh->>'changed_at')::TIMESTAMPTZ as changed_at,
    LEAD((sh->>'changed_at')::TIMESTAMPTZ) OVER (PARTITION BY d.id ORDER BY (sh->>'changed_at')::TIMESTAMPTZ) - (sh->>'changed_at')::TIMESTAMPTZ as duration
  FROM deals d,
  LATERAL jsonb_array_elements(d.stage_history) sh
  WHERE d.organization_id = '<org-id>'
)
SELECT
  from_stage as stage,
  COUNT(*) as stage_entries,
  AVG(EXTRACT(EPOCH FROM duration) / 86400)::INTEGER as avg_days_in_stage,
  MIN(EXTRACT(EPOCH FROM duration) / 86400)::INTEGER as min_days,
  MAX(EXTRACT(EPOCH FROM duration) / 86400)::INTEGER as max_days
FROM stage_durations
WHERE duration IS NOT NULL
GROUP BY from_stage
ORDER BY
  CASE from_stage
    WHEN 'identified' THEN 1
    WHEN 'contacted' THEN 2
    WHEN 'meeting' THEN 3
    WHEN 'negotiation' THEN 4
    WHEN 'committed' THEN 5
  END;
```

### Top performing users
```sql
SELECT
  u.full_name,
  COUNT(DISTINCT d.id) as total_deals,
  COUNT(DISTINCT d.id) FILTER (WHERE d.stage = 'paid') as won_deals,
  SUM(d.amount) FILTER (WHERE d.stage = 'paid') as total_revenue,
  AVG(d.amount) FILTER (WHERE d.stage = 'paid') as avg_deal_size,
  ROUND(
    COUNT(DISTINCT d.id) FILTER (WHERE d.stage = 'paid')::NUMERIC /
    NULLIF(COUNT(DISTINCT d.id) FILTER (WHERE d.stage IN ('paid', 'lost')), 0) * 100,
    2
  ) as win_rate_percentage
FROM users u
LEFT JOIN deals d ON d.owner_id = u.id AND d.deleted_at IS NULL
JOIN memberships m ON m.user_id = u.id
WHERE m.organization_id = '<org-id>'
GROUP BY u.id, u.full_name
HAVING COUNT(DISTINCT d.id) > 0
ORDER BY total_revenue DESC NULLS LAST;
```

### Activity summary by month
```sql
SELECT
  DATE_TRUNC('month', a.activity_date) as month,
  a.type,
  COUNT(*) as activity_count,
  COUNT(DISTINCT a.deal_id) as deals_touched,
  COUNT(DISTINCT a.company_id) as companies_contacted
FROM activities a
WHERE a.organization_id = '<org-id>'
  AND a.activity_date >= NOW() - INTERVAL '12 months'
GROUP BY DATE_TRUNC('month', a.activity_date), a.type
ORDER BY month DESC, activity_count DESC;
```

### Dashboard summary
```sql
SELECT
  -- Overall metrics
  COUNT(DISTINCT c.id) FILTER (WHERE c.deleted_at IS NULL) as total_companies,
  COUNT(DISTINCT con.id) FILTER (WHERE con.deleted_at IS NULL) as total_contacts,
  COUNT(DISTINCT d.id) FILTER (WHERE d.deleted_at IS NULL) as total_deals,
  COUNT(DISTINCT m.user_id) as total_members,

  -- Pipeline metrics
  SUM(d.amount) FILTER (WHERE d.stage NOT IN ('paid', 'lost') AND d.deleted_at IS NULL) as pipeline_value,
  SUM(d.amount * d.probability / 100) FILTER (WHERE d.stage NOT IN ('paid', 'lost') AND d.deleted_at IS NULL) as weighted_pipeline_value,

  -- Revenue metrics
  SUM(d.amount) FILTER (WHERE d.stage = 'paid') as total_revenue,
  SUM(d.amount) FILTER (WHERE d.stage = 'paid' AND d.actual_close_date >= DATE_TRUNC('year', CURRENT_DATE)) as ytd_revenue,
  SUM(d.amount) FILTER (WHERE d.stage = 'paid' AND d.actual_close_date >= DATE_TRUNC('month', CURRENT_DATE)) as mtd_revenue,

  -- Activity metrics
  COUNT(DISTINCT a.id) FILTER (WHERE a.activity_date >= NOW() - INTERVAL '30 days') as activities_last_30_days,
  COUNT(DISTINCT a.id) FILTER (WHERE a.activity_date >= NOW() - INTERVAL '7 days') as activities_last_7_days

FROM organizations o
LEFT JOIN companies c ON c.organization_id = o.id
LEFT JOIN contacts con ON con.organization_id = o.id
LEFT JOIN deals d ON d.organization_id = o.id
LEFT JOIN activities a ON a.organization_id = o.id
LEFT JOIN memberships m ON m.organization_id = o.id
WHERE o.id = '<org-id>';
```

## Performance Tips

1. **Always filter by organization_id first** - This leverages the multi-tenant indexes
2. **Use `deleted_at IS NULL`** - Filter out soft-deleted records
3. **Limit large result sets** - Use LIMIT/OFFSET for pagination
4. **Use CTEs for complex queries** - Improves readability and sometimes performance
5. **Leverage indexes** - All foreign keys and common filter fields are indexed
6. **Use EXPLAIN ANALYZE** - Check query performance before deploying

## Example Usage in Application

```typescript
// TypeScript example using Supabase client
import { createClient } from '@supabase/supabase-js';
import type { Database } from './lib/supabase/types';

const supabase = createClient<Database>(url, key);

// Get deals in pipeline
const { data: deals } = await supabase
  .from('deals')
  .select(`
    *,
    company:companies(*),
    owner:users(*)
  `)
  .eq('organization_id', orgId)
  .is('deleted_at', null)
  .not('stage', 'in', '(paid,lost)')
  .order('expected_close_date', { ascending: true });

// Get pipeline metrics using function
const { data: metrics } = await supabase
  .rpc('get_pipeline_metrics', { org_id: orgId });
```

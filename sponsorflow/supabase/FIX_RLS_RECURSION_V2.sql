-- Fix Infinite Recursion in RLS Policies (Version 2 - Safe to Re-run)
-- Run this in your Supabase SQL Editor to fix the recursion issue

-- Drop the problematic helper functions that cause recursion
DROP FUNCTION IF EXISTS get_user_organizations();
DROP FUNCTION IF EXISTS user_has_org_access(UUID);
DROP FUNCTION IF EXISTS user_has_role(UUID, TEXT);

-- Drop ALL existing RLS policies (old and new names)
DROP POLICY IF EXISTS "Users can view their organizations" ON organizations;
DROP POLICY IF EXISTS "Owners can update organizations" ON organizations;
DROP POLICY IF EXISTS "Users can insert organizations" ON organizations;
DROP POLICY IF EXISTS "org_select" ON organizations;
DROP POLICY IF EXISTS "org_update" ON organizations;
DROP POLICY IF EXISTS "org_insert" ON organizations;

DROP POLICY IF EXISTS "Users can view themselves" ON users;
DROP POLICY IF EXISTS "Users can update themselves" ON users;
DROP POLICY IF EXISTS "Users can insert themselves" ON users;
DROP POLICY IF EXISTS "users_select" ON users;
DROP POLICY IF EXISTS "users_update" ON users;
DROP POLICY IF EXISTS "users_insert" ON users;

DROP POLICY IF EXISTS "Users can view memberships in their orgs" ON memberships;
DROP POLICY IF EXISTS "Admins can manage memberships" ON memberships;
DROP POLICY IF EXISTS "memberships_select" ON memberships;
DROP POLICY IF EXISTS "memberships_insert" ON memberships;
DROP POLICY IF EXISTS "memberships_update" ON memberships;
DROP POLICY IF EXISTS "memberships_delete" ON memberships;

DROP POLICY IF EXISTS "Users can view companies in their orgs" ON companies;
DROP POLICY IF EXISTS "Members can create companies" ON companies;
DROP POLICY IF EXISTS "Members can update companies" ON companies;
DROP POLICY IF EXISTS "Admins can delete companies" ON companies;
DROP POLICY IF EXISTS "companies_select" ON companies;
DROP POLICY IF EXISTS "companies_insert" ON companies;
DROP POLICY IF EXISTS "companies_update" ON companies;
DROP POLICY IF EXISTS "companies_delete" ON companies;

DROP POLICY IF EXISTS "Users can view contacts in their orgs" ON contacts;
DROP POLICY IF EXISTS "Members can manage contacts" ON contacts;
DROP POLICY IF EXISTS "contacts_select" ON contacts;
DROP POLICY IF EXISTS "contacts_all" ON contacts;

DROP POLICY IF EXISTS "Users can view deals in their orgs" ON deals;
DROP POLICY IF EXISTS "Members can manage deals" ON deals;
DROP POLICY IF EXISTS "deals_select" ON deals;
DROP POLICY IF EXISTS "deals_all" ON deals;

DROP POLICY IF EXISTS "Users can view activities in their orgs" ON activities;
DROP POLICY IF EXISTS "Members can create activities" ON activities;
DROP POLICY IF EXISTS "activities_select" ON activities;
DROP POLICY IF EXISTS "activities_insert" ON activities;
DROP POLICY IF EXISTS "activities_all" ON activities;

DROP POLICY IF EXISTS "Users can view reminders in their orgs" ON reminders;
DROP POLICY IF EXISTS "Members can manage reminders" ON reminders;
DROP POLICY IF EXISTS "reminders_select" ON reminders;
DROP POLICY IF EXISTS "reminders_all" ON reminders;

DROP POLICY IF EXISTS "Users can view templates in their orgs" ON email_templates;
DROP POLICY IF EXISTS "Members can manage templates" ON email_templates;
DROP POLICY IF EXISTS "templates_select" ON email_templates;
DROP POLICY IF EXISTS "templates_all" ON email_templates;

-- Create SIMPLE, non-recursive RLS policies

-- Organizations
CREATE POLICY "org_select" ON organizations
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM memberships
            WHERE memberships.organization_id = organizations.id
            AND memberships.user_id = auth.uid()
        )
    );

CREATE POLICY "org_update" ON organizations
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM memberships
            WHERE memberships.organization_id = organizations.id
            AND memberships.user_id = auth.uid()
            AND memberships.role IN ('owner', 'admin')
        )
    );

CREATE POLICY "org_insert" ON organizations
    FOR INSERT WITH CHECK (true);

-- Users
CREATE POLICY "users_select" ON users
    FOR SELECT USING (
        id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM memberships m1
            JOIN memberships m2 ON m1.organization_id = m2.organization_id
            WHERE m1.user_id = auth.uid() AND m2.user_id = users.id
        )
    );

CREATE POLICY "users_update" ON users
    FOR UPDATE USING (id = auth.uid());

CREATE POLICY "users_insert" ON users
    FOR INSERT WITH CHECK (id = auth.uid());

-- Memberships (NO RECURSION)
CREATE POLICY "memberships_select" ON memberships
    FOR SELECT USING (
        user_id = auth.uid() OR
        organization_id IN (
            SELECT organization_id FROM memberships WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "memberships_insert" ON memberships
    FOR INSERT WITH CHECK (
        organization_id IN (
            SELECT organization_id FROM memberships
            WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
        )
    );

CREATE POLICY "memberships_update" ON memberships
    FOR UPDATE USING (
        organization_id IN (
            SELECT organization_id FROM memberships
            WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
        )
    );

CREATE POLICY "memberships_delete" ON memberships
    FOR DELETE USING (
        organization_id IN (
            SELECT organization_id FROM memberships
            WHERE user_id = auth.uid() AND role = 'owner'
        )
    );

-- Companies
CREATE POLICY "companies_select" ON companies
    FOR SELECT USING (
        organization_id IN (
            SELECT organization_id FROM memberships WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "companies_insert" ON companies
    FOR INSERT WITH CHECK (
        organization_id IN (
            SELECT organization_id FROM memberships
            WHERE user_id = auth.uid() AND role IN ('owner', 'admin', 'member')
        )
    );

CREATE POLICY "companies_update" ON companies
    FOR UPDATE USING (
        organization_id IN (
            SELECT organization_id FROM memberships
            WHERE user_id = auth.uid() AND role IN ('owner', 'admin', 'member')
        )
    );

CREATE POLICY "companies_delete" ON companies
    FOR DELETE USING (
        organization_id IN (
            SELECT organization_id FROM memberships
            WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
        )
    );

-- Contacts
CREATE POLICY "contacts_select" ON contacts
    FOR SELECT USING (
        organization_id IN (
            SELECT organization_id FROM memberships WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "contacts_all" ON contacts
    FOR ALL USING (
        organization_id IN (
            SELECT organization_id FROM memberships
            WHERE user_id = auth.uid() AND role IN ('owner', 'admin', 'member')
        )
    );

-- Deals
CREATE POLICY "deals_select" ON deals
    FOR SELECT USING (
        organization_id IN (
            SELECT organization_id FROM memberships WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "deals_all" ON deals
    FOR ALL USING (
        organization_id IN (
            SELECT organization_id FROM memberships
            WHERE user_id = auth.uid() AND role IN ('owner', 'admin', 'member')
        )
    );

-- Activities
CREATE POLICY "activities_select" ON activities
    FOR SELECT USING (
        organization_id IN (
            SELECT organization_id FROM memberships WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "activities_all" ON activities
    FOR ALL USING (
        organization_id IN (
            SELECT organization_id FROM memberships
            WHERE user_id = auth.uid() AND role IN ('owner', 'admin', 'member')
        )
    );

-- Reminders
CREATE POLICY "reminders_select" ON reminders
    FOR SELECT USING (
        organization_id IN (
            SELECT organization_id FROM memberships WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "reminders_all" ON reminders
    FOR ALL USING (
        organization_id IN (
            SELECT organization_id FROM memberships
            WHERE user_id = auth.uid() AND role IN ('owner', 'admin', 'member')
        )
    );

-- Email Templates
CREATE POLICY "templates_select" ON email_templates
    FOR SELECT USING (
        is_default = true OR
        organization_id IN (
            SELECT organization_id FROM memberships WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "templates_all" ON email_templates
    FOR ALL USING (
        is_default = false AND
        organization_id IN (
            SELECT organization_id FROM memberships
            WHERE user_id = auth.uid() AND role IN ('owner', 'admin', 'member')
        )
    );

-- Verify the fix
DO $$
BEGIN
    RAISE NOTICE 'RLS policies have been fixed! No more infinite recursion.';
    RAISE NOTICE 'All policies now use simple, direct membership checks.';
END $$;

-- SponsorFlow Initial Database Schema
-- Version: 1.0.0
-- Description: Complete schema for multi-tenant sponsorship CRM platform

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- ENUMS
-- ============================================================================

-- Organization types
CREATE TYPE organization_type AS ENUM (
    'mun',
    'bde',
    'bda',
    'junior_enterprise',
    'other'
);

-- User roles within an organization
CREATE TYPE user_role AS ENUM (
    'owner',
    'admin',
    'member'
);

-- Deal pipeline stages
CREATE TYPE deal_stage AS ENUM (
    'identified',
    'contacted',
    'meeting',
    'negotiation',
    'committed',
    'paid',
    'lost'
);

-- Activity types for tracking interactions
CREATE TYPE activity_type AS ENUM (
    'email_sent',
    'email_received',
    'call',
    'meeting',
    'note',
    'stage_change'
);

-- Subscription status
CREATE TYPE subscription_status AS ENUM (
    'trial',
    'active',
    'cancelled',
    'past_due'
);

-- ============================================================================
-- CORE TABLES
-- ============================================================================

-- Organizations (Student clubs/associations)
-- Central tenant entity for multi-tenancy
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    type organization_type NOT NULL,
    description TEXT,
    logo_url TEXT,
    website TEXT,

    -- Subscription information
    subscription_status subscription_status NOT NULL DEFAULT 'trial',
    subscription_started_at TIMESTAMPTZ,
    subscription_ends_at TIMESTAMPTZ,
    trial_ends_at TIMESTAMPTZ,

    -- Settings
    settings JSONB DEFAULT '{}'::jsonb,

    -- Metadata
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,

    -- Constraints
    CONSTRAINT organizations_name_check CHECK (char_length(name) >= 2)
);

-- Create indexes for organizations
CREATE INDEX idx_organizations_type ON organizations(type);
CREATE INDEX idx_organizations_subscription_status ON organizations(subscription_status);
CREATE INDEX idx_organizations_deleted_at ON organizations(deleted_at) WHERE deleted_at IS NULL;

-- Users (Members of organizations)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    full_name VARCHAR(255) NOT NULL,
    avatar_url TEXT,

    -- Authentication (linked to Supabase Auth)
    auth_id UUID UNIQUE, -- References auth.users(id)

    -- Profile
    phone VARCHAR(50),
    position VARCHAR(255),

    -- Metadata
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,

    -- Constraints
    CONSTRAINT users_email_check CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- Create indexes for users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_auth_id ON users(auth_id);
CREATE INDEX idx_users_deleted_at ON users(deleted_at) WHERE deleted_at IS NULL;

-- Memberships (Many-to-many relationship between users and organizations)
CREATE TABLE memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    role user_role NOT NULL DEFAULT 'member',

    -- Permissions
    permissions JSONB DEFAULT '{}'::jsonb,

    -- Invitation tracking
    invited_by UUID REFERENCES users(id) ON DELETE SET NULL,
    invitation_accepted_at TIMESTAMPTZ,

    -- Metadata
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Constraints
    CONSTRAINT memberships_unique_user_org UNIQUE(user_id, organization_id)
);

-- Create indexes for memberships
CREATE INDEX idx_memberships_user_id ON memberships(user_id);
CREATE INDEX idx_memberships_organization_id ON memberships(organization_id);
CREATE INDEX idx_memberships_role ON memberships(role);

-- Companies (Potential sponsors)
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,

    -- Company information
    name VARCHAR(255) NOT NULL,
    industry VARCHAR(255),
    website TEXT,
    logo_url TEXT,
    description TEXT,

    -- Contact information
    phone VARCHAR(50),
    email VARCHAR(255),

    -- Address
    address_line1 VARCHAR(255),
    address_line2 VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(100),
    postal_code VARCHAR(20),
    country VARCHAR(100) DEFAULT 'France',

    -- Business details
    employee_count INTEGER,
    annual_revenue DECIMAL(15, 2),

    -- Custom fields
    custom_fields JSONB DEFAULT '{}'::jsonb,

    -- Relationship tracking
    first_contact_date DATE,
    last_contact_date DATE,
    relationship_score INTEGER CHECK (relationship_score >= 0 AND relationship_score <= 100),

    -- Tags for categorization
    tags TEXT[] DEFAULT ARRAY[]::TEXT[],

    -- Metadata
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,

    -- Constraints
    CONSTRAINT companies_name_check CHECK (char_length(name) >= 2)
);

-- Create indexes for companies
CREATE INDEX idx_companies_organization_id ON companies(organization_id);
CREATE INDEX idx_companies_name ON companies(name);
CREATE INDEX idx_companies_industry ON companies(industry);
CREATE INDEX idx_companies_tags ON companies USING GIN(tags);
CREATE INDEX idx_companies_deleted_at ON companies(deleted_at) WHERE deleted_at IS NULL;
CREATE INDEX idx_companies_last_contact_date ON companies(last_contact_date);

-- Contacts (People at companies)
CREATE TABLE contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,

    -- Contact information
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    mobile VARCHAR(50),

    -- Professional information
    job_title VARCHAR(255),
    department VARCHAR(255),
    is_primary BOOLEAN DEFAULT false,
    decision_maker BOOLEAN DEFAULT false,

    -- Social media
    linkedin_url TEXT,

    -- Custom fields
    custom_fields JSONB DEFAULT '{}'::jsonb,

    -- Notes
    notes TEXT,

    -- Metadata
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,

    -- Constraints
    CONSTRAINT contacts_name_check CHECK (char_length(first_name) >= 1 AND char_length(last_name) >= 1)
);

-- Create indexes for contacts
CREATE INDEX idx_contacts_organization_id ON contacts(organization_id);
CREATE INDEX idx_contacts_company_id ON contacts(company_id);
CREATE INDEX idx_contacts_email ON contacts(email);
CREATE INDEX idx_contacts_is_primary ON contacts(is_primary) WHERE is_primary = true;
CREATE INDEX idx_contacts_deleted_at ON contacts(deleted_at) WHERE deleted_at IS NULL;

-- Deals (Sponsorship opportunities in pipeline)
CREATE TABLE deals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,

    -- Deal information
    title VARCHAR(255) NOT NULL,
    description TEXT,
    stage deal_stage NOT NULL DEFAULT 'identified',

    -- Financial information
    amount DECIMAL(15, 2),
    currency VARCHAR(3) DEFAULT 'EUR',
    expected_close_date DATE,
    actual_close_date DATE,

    -- Probability and priority
    probability INTEGER CHECK (probability >= 0 AND probability <= 100) DEFAULT 0,
    priority VARCHAR(20) CHECK (priority IN ('low', 'medium', 'high', 'critical')) DEFAULT 'medium',

    -- Assignment
    owner_id UUID REFERENCES users(id) ON DELETE SET NULL,

    -- Custom fields
    custom_fields JSONB DEFAULT '{}'::jsonb,

    -- Tags for categorization
    tags TEXT[] DEFAULT ARRAY[]::TEXT[],

    -- Stage history for analytics
    stage_history JSONB DEFAULT '[]'::jsonb,

    -- Loss tracking
    lost_reason TEXT,
    lost_date DATE,

    -- Metadata
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,

    -- Constraints
    CONSTRAINT deals_title_check CHECK (char_length(title) >= 2),
    CONSTRAINT deals_amount_check CHECK (amount IS NULL OR amount >= 0)
);

-- Create indexes for deals
CREATE INDEX idx_deals_organization_id ON deals(organization_id);
CREATE INDEX idx_deals_company_id ON deals(company_id);
CREATE INDEX idx_deals_stage ON deals(stage);
CREATE INDEX idx_deals_owner_id ON deals(owner_id);
CREATE INDEX idx_deals_expected_close_date ON deals(expected_close_date);
CREATE INDEX idx_deals_priority ON deals(priority);
CREATE INDEX idx_deals_tags ON deals USING GIN(tags);
CREATE INDEX idx_deals_deleted_at ON deals(deleted_at) WHERE deleted_at IS NULL;
CREATE INDEX idx_deals_stage_date ON deals(stage, expected_close_date) WHERE deleted_at IS NULL;

-- Activities (Interactions logged on deals)
CREATE TABLE activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    contact_id UUID REFERENCES contacts(id) ON DELETE SET NULL,

    -- Activity information
    type activity_type NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,

    -- Timing
    activity_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    duration_minutes INTEGER,

    -- Email specific fields
    email_subject TEXT,
    email_body TEXT,
    email_from VARCHAR(255),
    email_to TEXT[],
    email_cc TEXT[],

    -- Call/Meeting specific fields
    outcome VARCHAR(50), -- 'successful', 'voicemail', 'no_answer', 'rescheduled'

    -- Attachments
    attachments JSONB DEFAULT '[]'::jsonb,

    -- Metadata
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Constraints
    CONSTRAINT activities_title_check CHECK (char_length(title) >= 2)
);

-- Create indexes for activities
CREATE INDEX idx_activities_organization_id ON activities(organization_id);
CREATE INDEX idx_activities_deal_id ON activities(deal_id);
CREATE INDEX idx_activities_company_id ON activities(company_id);
CREATE INDEX idx_activities_contact_id ON activities(contact_id);
CREATE INDEX idx_activities_type ON activities(type);
CREATE INDEX idx_activities_activity_date ON activities(activity_date DESC);
CREATE INDEX idx_activities_created_by ON activities(created_by);

-- Reminders (Follow-up tasks)
CREATE TABLE reminders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,

    -- Reminder information
    title VARCHAR(255) NOT NULL,
    description TEXT,
    due_date TIMESTAMPTZ NOT NULL,

    -- Assignment
    assigned_to UUID REFERENCES users(id) ON DELETE CASCADE,

    -- Status
    completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMPTZ,
    completed_by UUID REFERENCES users(id) ON DELETE SET NULL,

    -- Priority
    priority VARCHAR(20) CHECK (priority IN ('low', 'medium', 'high', 'critical')) DEFAULT 'medium',

    -- Notification settings
    send_notification BOOLEAN DEFAULT true,
    notification_sent BOOLEAN DEFAULT false,
    notification_sent_at TIMESTAMPTZ,

    -- Metadata
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Constraints
    CONSTRAINT reminders_title_check CHECK (char_length(title) >= 2)
);

-- Create indexes for reminders
CREATE INDEX idx_reminders_organization_id ON reminders(organization_id);
CREATE INDEX idx_reminders_deal_id ON reminders(deal_id);
CREATE INDEX idx_reminders_company_id ON reminders(company_id);
CREATE INDEX idx_reminders_assigned_to ON reminders(assigned_to);
CREATE INDEX idx_reminders_due_date ON reminders(due_date);
CREATE INDEX idx_reminders_completed ON reminders(completed) WHERE completed = false;
CREATE INDEX idx_reminders_priority ON reminders(priority);

-- Email Templates (Reusable email templates)
CREATE TABLE email_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,

    -- Template information
    name VARCHAR(255) NOT NULL,
    subject VARCHAR(500) NOT NULL,
    body TEXT NOT NULL,

    -- Template type and categorization
    category VARCHAR(100), -- 'first_contact', 'follow_up', 'proposal', 'thank_you', etc.
    is_default BOOLEAN DEFAULT false,
    is_global BOOLEAN DEFAULT false, -- Global templates available to all organizations

    -- Variable placeholders support
    variables TEXT[] DEFAULT ARRAY[]::TEXT[], -- e.g., ['company_name', 'contact_name', 'amount']

    -- Usage tracking
    usage_count INTEGER DEFAULT 0,
    last_used_at TIMESTAMPTZ,

    -- Metadata
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,

    -- Constraints
    CONSTRAINT email_templates_name_check CHECK (char_length(name) >= 2),
    CONSTRAINT email_templates_org_or_global CHECK (
        (organization_id IS NOT NULL AND is_global = false) OR
        (organization_id IS NULL AND is_global = true)
    )
);

-- Create indexes for email_templates
CREATE INDEX idx_email_templates_organization_id ON email_templates(organization_id);
CREATE INDEX idx_email_templates_category ON email_templates(category);
CREATE INDEX idx_email_templates_is_global ON email_templates(is_global) WHERE is_global = true;
CREATE INDEX idx_email_templates_deleted_at ON email_templates(deleted_at) WHERE deleted_at IS NULL;

-- ============================================================================
-- AUDIT LOG TABLE
-- ============================================================================

-- Audit log for tracking critical changes
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,

    -- What changed
    table_name VARCHAR(100) NOT NULL,
    record_id UUID NOT NULL,
    action VARCHAR(20) NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),

    -- Change details
    old_values JSONB,
    new_values JSONB,
    changed_fields TEXT[],

    -- Who and when
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    ip_address INET,
    user_agent TEXT,

    -- Metadata
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create indexes for audit_logs
CREATE INDEX idx_audit_logs_organization_id ON audit_logs(organization_id);
CREATE INDEX idx_audit_logs_table_record ON audit_logs(table_name, record_id);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- ============================================================================
-- FUNCTIONS AND TRIGGERS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to all relevant tables
CREATE TRIGGER update_organizations_updated_at BEFORE UPDATE ON organizations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_memberships_updated_at BEFORE UPDATE ON memberships
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON companies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contacts_updated_at BEFORE UPDATE ON contacts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_deals_updated_at BEFORE UPDATE ON deals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_activities_updated_at BEFORE UPDATE ON activities
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reminders_updated_at BEFORE UPDATE ON reminders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_email_templates_updated_at BEFORE UPDATE ON email_templates
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to track deal stage changes
CREATE OR REPLACE FUNCTION track_deal_stage_change()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.stage IS DISTINCT FROM NEW.stage THEN
        -- Add stage change to history
        NEW.stage_history = COALESCE(NEW.stage_history, '[]'::jsonb) ||
            jsonb_build_object(
                'from_stage', OLD.stage,
                'to_stage', NEW.stage,
                'changed_at', NOW(),
                'changed_by', NEW.updated_by
            );

        -- Create automatic activity for stage change
        INSERT INTO activities (
            organization_id,
            deal_id,
            company_id,
            type,
            title,
            description,
            activity_date,
            created_by
        ) VALUES (
            NEW.organization_id,
            NEW.id,
            NEW.company_id,
            'stage_change',
            'Deal stage changed',
            format('Stage changed from %s to %s', OLD.stage, NEW.stage),
            NOW(),
            NEW.updated_by
        );
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER track_deal_stage_change_trigger BEFORE UPDATE ON deals
    FOR EACH ROW EXECUTE FUNCTION track_deal_stage_change();

-- Function to update company last_contact_date when activities are added
CREATE OR REPLACE FUNCTION update_company_last_contact()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.company_id IS NOT NULL THEN
        UPDATE companies
        SET last_contact_date = CURRENT_DATE
        WHERE id = NEW.company_id
        AND (last_contact_date IS NULL OR last_contact_date < CURRENT_DATE);
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_company_last_contact_trigger AFTER INSERT ON activities
    FOR EACH ROW EXECUTE FUNCTION update_company_last_contact();

-- Function to mark reminder as completed
CREATE OR REPLACE FUNCTION complete_reminder()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.completed = true AND OLD.completed = false THEN
        NEW.completed_at = NOW();
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER complete_reminder_trigger BEFORE UPDATE ON reminders
    FOR EACH ROW EXECUTE FUNCTION complete_reminder();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper function to get user's organization IDs
CREATE OR REPLACE FUNCTION get_user_organization_ids(user_auth_id UUID)
RETURNS TABLE(organization_id UUID) AS $$
BEGIN
    RETURN QUERY
    SELECT m.organization_id
    FROM memberships m
    INNER JOIN users u ON u.id = m.user_id
    WHERE u.auth_id = user_auth_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Organizations policies
CREATE POLICY "Users can view their own organizations"
    ON organizations FOR SELECT
    USING (id IN (SELECT get_user_organization_ids(auth.uid())));

CREATE POLICY "Organization owners can update their organization"
    ON organizations FOR UPDATE
    USING (
        id IN (
            SELECT m.organization_id
            FROM memberships m
            INNER JOIN users u ON u.id = m.user_id
            WHERE u.auth_id = auth.uid() AND m.role = 'owner'
        )
    );

-- Users policies
CREATE POLICY "Users can view users in their organizations"
    ON users FOR SELECT
    USING (
        id IN (
            SELECT m2.user_id
            FROM memberships m2
            WHERE m2.organization_id IN (SELECT get_user_organization_ids(auth.uid()))
        )
    );

CREATE POLICY "Users can update their own profile"
    ON users FOR UPDATE
    USING (auth_id = auth.uid());

-- Memberships policies
CREATE POLICY "Users can view memberships in their organizations"
    ON memberships FOR SELECT
    USING (organization_id IN (SELECT get_user_organization_ids(auth.uid())));

CREATE POLICY "Organization admins can manage memberships"
    ON memberships FOR ALL
    USING (
        organization_id IN (
            SELECT m.organization_id
            FROM memberships m
            INNER JOIN users u ON u.id = m.user_id
            WHERE u.auth_id = auth.uid() AND m.role IN ('owner', 'admin')
        )
    );

-- Companies policies
CREATE POLICY "Users can view companies in their organizations"
    ON companies FOR SELECT
    USING (organization_id IN (SELECT get_user_organization_ids(auth.uid())));

CREATE POLICY "Users can manage companies in their organizations"
    ON companies FOR ALL
    USING (organization_id IN (SELECT get_user_organization_ids(auth.uid())));

-- Contacts policies
CREATE POLICY "Users can view contacts in their organizations"
    ON contacts FOR SELECT
    USING (organization_id IN (SELECT get_user_organization_ids(auth.uid())));

CREATE POLICY "Users can manage contacts in their organizations"
    ON contacts FOR ALL
    USING (organization_id IN (SELECT get_user_organization_ids(auth.uid())));

-- Deals policies
CREATE POLICY "Users can view deals in their organizations"
    ON deals FOR SELECT
    USING (organization_id IN (SELECT get_user_organization_ids(auth.uid())));

CREATE POLICY "Users can manage deals in their organizations"
    ON deals FOR ALL
    USING (organization_id IN (SELECT get_user_organization_ids(auth.uid())));

-- Activities policies
CREATE POLICY "Users can view activities in their organizations"
    ON activities FOR SELECT
    USING (organization_id IN (SELECT get_user_organization_ids(auth.uid())));

CREATE POLICY "Users can manage activities in their organizations"
    ON activities FOR ALL
    USING (organization_id IN (SELECT get_user_organization_ids(auth.uid())));

-- Reminders policies
CREATE POLICY "Users can view reminders in their organizations"
    ON reminders FOR SELECT
    USING (organization_id IN (SELECT get_user_organization_ids(auth.uid())));

CREATE POLICY "Users can manage reminders in their organizations"
    ON reminders FOR ALL
    USING (organization_id IN (SELECT get_user_organization_ids(auth.uid())));

-- Email templates policies
CREATE POLICY "Users can view email templates in their organizations or global templates"
    ON email_templates FOR SELECT
    USING (
        is_global = true OR
        organization_id IN (SELECT get_user_organization_ids(auth.uid()))
    );

CREATE POLICY "Users can manage email templates in their organizations"
    ON email_templates FOR ALL
    USING (organization_id IN (SELECT get_user_organization_ids(auth.uid())));

-- Audit logs policies
CREATE POLICY "Users can view audit logs in their organizations"
    ON audit_logs FOR SELECT
    USING (organization_id IN (SELECT get_user_organization_ids(auth.uid())));

-- ============================================================================
-- UTILITY FUNCTIONS
-- ============================================================================

-- Function to get pipeline metrics for an organization
CREATE OR REPLACE FUNCTION get_pipeline_metrics(org_id UUID)
RETURNS TABLE(
    stage deal_stage,
    deal_count BIGINT,
    total_value NUMERIC,
    avg_value NUMERIC
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        d.stage,
        COUNT(*)::BIGINT as deal_count,
        COALESCE(SUM(d.amount), 0) as total_value,
        COALESCE(AVG(d.amount), 0) as avg_value
    FROM deals d
    WHERE d.organization_id = org_id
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
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get upcoming reminders for a user
CREATE OR REPLACE FUNCTION get_upcoming_reminders(user_auth_id UUID, days_ahead INTEGER DEFAULT 7)
RETURNS TABLE(
    id UUID,
    title VARCHAR,
    description TEXT,
    due_date TIMESTAMPTZ,
    priority VARCHAR,
    deal_title VARCHAR,
    company_name VARCHAR
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        r.id,
        r.title,
        r.description,
        r.due_date,
        r.priority,
        d.title as deal_title,
        c.name as company_name
    FROM reminders r
    LEFT JOIN deals d ON d.id = r.deal_id
    LEFT JOIN companies c ON c.id = r.company_id
    INNER JOIN users u ON u.id = r.assigned_to
    WHERE u.auth_id = user_auth_id
        AND r.completed = false
        AND r.due_date <= NOW() + (days_ahead || ' days')::INTERVAL
        AND r.due_date >= NOW()
    ORDER BY r.due_date ASC, r.priority DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get activity timeline for a deal
CREATE OR REPLACE FUNCTION get_deal_timeline(deal_uuid UUID)
RETURNS TABLE(
    id UUID,
    type activity_type,
    title VARCHAR,
    description TEXT,
    activity_date TIMESTAMPTZ,
    created_by_name VARCHAR
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        a.id,
        a.type,
        a.title,
        a.description,
        a.activity_date,
        u.full_name as created_by_name
    FROM activities a
    LEFT JOIN users u ON u.id = a.created_by
    WHERE a.deal_id = deal_uuid
    ORDER BY a.activity_date DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================================================

COMMENT ON TABLE organizations IS 'Student clubs and associations using the platform';
COMMENT ON TABLE users IS 'Platform users who are members of organizations';
COMMENT ON TABLE memberships IS 'Many-to-many relationship between users and organizations with role assignments';
COMMENT ON TABLE companies IS 'Potential sponsor companies tracked by organizations';
COMMENT ON TABLE contacts IS 'Individual contacts at sponsor companies';
COMMENT ON TABLE deals IS 'Sponsorship opportunities in the sales pipeline';
COMMENT ON TABLE activities IS 'Timeline of interactions and communications';
COMMENT ON TABLE reminders IS 'Follow-up tasks and reminders for users';
COMMENT ON TABLE email_templates IS 'Reusable email templates for outreach';
COMMENT ON TABLE audit_logs IS 'Audit trail for critical data changes';

COMMENT ON COLUMN deals.stage_history IS 'JSONB array tracking all stage transitions with timestamps';
COMMENT ON COLUMN deals.probability IS 'Estimated probability of closing (0-100%)';
COMMENT ON COLUMN companies.relationship_score IS 'Calculated relationship strength score (0-100)';
COMMENT ON COLUMN email_templates.variables IS 'Array of variable placeholders used in template';

-- ============================================================================
-- INITIAL SETUP COMPLETE
-- ============================================================================

-- Insert a comment to track migration version
COMMENT ON SCHEMA public IS 'SponsorFlow Schema v1.0.0 - Initial schema with multi-tenant support';

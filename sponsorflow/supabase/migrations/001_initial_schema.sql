-- =============================================
-- SponsorFlow Database Schema
-- Initial Migration - Core Tables & Multi-Tenancy
-- =============================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================
-- CUSTOM TYPES
-- =============================================

CREATE TYPE organization_type AS ENUM (
    'club',
    'fraternity',
    'sorority',
    'association',
    'society',
    'team',
    'other'
);

CREATE TYPE subscription_status AS ENUM (
    'trial',
    'active',
    'past_due',
    'canceled',
    'inactive'
);

CREATE TYPE deal_stage AS ENUM (
    'identified',
    'contacted',
    'meeting',
    'negotiation',
    'committed',
    'paid',
    'lost'
);

CREATE TYPE activity_type AS ENUM (
    'email_sent',
    'email_received',
    'call',
    'meeting',
    'note',
    'stage_change',
    'task_completed'
);

CREATE TYPE user_role AS ENUM (
    'owner',
    'admin',
    'member',
    'viewer'
);

-- =============================================
-- CORE TABLES
-- =============================================

-- Organizations Table (Tenants)
-- Each organization represents a student club/association
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    type organization_type NOT NULL DEFAULT 'club',
    school VARCHAR(255),
    description TEXT,
    logo_url TEXT,
    website_url TEXT,

    -- Billing & Subscription
    stripe_customer_id VARCHAR(255) UNIQUE,
    subscription_status subscription_status NOT NULL DEFAULT 'trial',
    subscription_tier VARCHAR(50) DEFAULT 'free',
    trial_ends_at TIMESTAMPTZ,
    subscription_current_period_end TIMESTAMPTZ,

    -- Settings
    settings JSONB DEFAULT '{}',

    -- Metadata
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Constraints
    CONSTRAINT slug_format CHECK (slug ~ '^[a-z0-9-]+$'),
    CONSTRAINT name_not_empty CHECK (LENGTH(TRIM(name)) > 0)
);

-- Users Table (Members)
-- Linked to Supabase Auth users
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL UNIQUE,
    full_name VARCHAR(255),
    avatar_url TEXT,

    -- User preferences
    preferences JSONB DEFAULT '{}',

    -- Metadata
    last_seen_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Constraints
    CONSTRAINT email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- Memberships Table (Many-to-Many: Users <-> Organizations)
-- Defines user access to organizations with roles
CREATE TABLE memberships (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    role user_role NOT NULL DEFAULT 'member',

    -- Status
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    invited_by UUID REFERENCES users(id) ON DELETE SET NULL,
    invited_at TIMESTAMPTZ,
    joined_at TIMESTAMPTZ DEFAULT NOW(),

    -- Metadata
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Constraints
    UNIQUE(user_id, organization_id)
);

-- Companies Table (Potential Sponsors)
-- Organizations being targeted for sponsorship
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,

    -- Company Information
    name VARCHAR(255) NOT NULL,
    domain VARCHAR(255),
    industry VARCHAR(100),
    size VARCHAR(50), -- e.g., '1-10', '11-50', '51-200', '201-500', '501+'

    -- Location
    headquarters_city VARCHAR(100),
    headquarters_state VARCHAR(100),
    headquarters_country VARCHAR(100) DEFAULT 'USA',

    -- Contact Information
    website_url TEXT,
    linkedin_url TEXT,
    phone VARCHAR(50),

    -- Enrichment Data
    description TEXT,
    logo_url TEXT,
    annual_revenue DECIMAL(15, 2),
    employee_count INTEGER,

    -- Sponsorship Context
    notes TEXT,
    tags TEXT[], -- Array of tags for categorization

    -- Status
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,

    -- Metadata
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Constraints
    CONSTRAINT name_not_empty CHECK (LENGTH(TRIM(name)) > 0)
);

-- Contacts Table (People at Companies)
-- Individual contacts at potential sponsor companies
CREATE TABLE contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,

    -- Contact Information
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),

    -- Professional Information
    job_title VARCHAR(150),
    department VARCHAR(100),
    seniority_level VARCHAR(50), -- e.g., 'Entry', 'Mid', 'Senior', 'Executive', 'C-Level'

    -- Social Links
    linkedin_url TEXT,
    twitter_url TEXT,

    -- Context
    notes TEXT,
    tags TEXT[],

    -- Status
    is_primary BOOLEAN NOT NULL DEFAULT FALSE, -- Primary contact for the company
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,

    -- Metadata
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Constraints
    CONSTRAINT name_not_empty CHECK (
        LENGTH(TRIM(first_name)) > 0 AND LENGTH(TRIM(last_name)) > 0
    ),
    CONSTRAINT email_format CHECK (
        email IS NULL OR email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
    )
);

-- Deals Table (Sponsorship Opportunities Pipeline)
-- Tracks sponsorship deals through various stages
CREATE TABLE deals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,

    -- Deal Information
    title VARCHAR(255) NOT NULL,
    description TEXT,
    stage deal_stage NOT NULL DEFAULT 'identified',

    -- Financial
    amount DECIMAL(12, 2),
    currency VARCHAR(3) DEFAULT 'USD',
    expected_close_date DATE,
    actual_close_date DATE,

    -- Assignment
    owner_id UUID REFERENCES users(id) ON DELETE SET NULL,

    -- Probability & Priority
    probability INTEGER CHECK (probability >= 0 AND probability <= 100), -- 0-100
    priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high, urgent

    -- Status
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,
    lost_reason TEXT,

    -- Custom Fields
    custom_fields JSONB DEFAULT '{}',

    -- Metadata
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    stage_changed_at TIMESTAMPTZ DEFAULT NOW(),

    -- Constraints
    CONSTRAINT title_not_empty CHECK (LENGTH(TRIM(title)) > 0),
    CONSTRAINT amount_positive CHECK (amount IS NULL OR amount >= 0),
    CONSTRAINT valid_close_dates CHECK (
        actual_close_date IS NULL OR
        expected_close_date IS NULL OR
        actual_close_date >= expected_close_date - INTERVAL '365 days'
    )
);

-- Activities Table (Interaction History)
-- Logs all interactions and activities on deals
CREATE TABLE activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    deal_id UUID NOT NULL REFERENCES deals(id) ON DELETE CASCADE,

    -- Activity Details
    type activity_type NOT NULL,
    subject VARCHAR(255),
    description TEXT,

    -- Timing
    activity_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    duration_minutes INTEGER, -- Duration for calls/meetings

    -- Associations
    contact_id UUID REFERENCES contacts(id) ON DELETE SET NULL,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,

    -- Stage Change Tracking
    old_stage deal_stage,
    new_stage deal_stage,

    -- Email Tracking
    email_message_id VARCHAR(255), -- For email threading
    email_thread_id VARCHAR(255),

    -- Additional Context
    metadata JSONB DEFAULT '{}', -- Additional flexible data

    -- Metadata
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Constraints
    CONSTRAINT stage_change_requires_stages CHECK (
        (type != 'stage_change') OR (old_stage IS NOT NULL AND new_stage IS NOT NULL)
    ),
    CONSTRAINT duration_positive CHECK (duration_minutes IS NULL OR duration_minutes > 0)
);

-- Reminders Table (Follow-up Tasks)
-- Task management and follow-up reminders
CREATE TABLE reminders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,

    -- Reminder Details
    title VARCHAR(255) NOT NULL,
    description TEXT,
    due_date TIMESTAMPTZ NOT NULL,

    -- Associations
    deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
    contact_id UUID REFERENCES contacts(id) ON DELETE SET NULL,
    company_id UUID REFERENCES companies(id) ON DELETE SET NULL,

    -- Assignment
    assigned_to UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    -- Status
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at TIMESTAMPTZ,
    completed_by UUID REFERENCES users(id) ON DELETE SET NULL,

    -- Priority
    priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high, urgent

    -- Notifications
    reminder_sent BOOLEAN NOT NULL DEFAULT FALSE,
    reminder_sent_at TIMESTAMPTZ,

    -- Metadata
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Constraints
    CONSTRAINT title_not_empty CHECK (LENGTH(TRIM(title)) > 0),
    CONSTRAINT completed_consistency CHECK (
        (is_completed = FALSE AND completed_at IS NULL) OR
        (is_completed = TRUE AND completed_at IS NOT NULL)
    )
);

-- Email Templates Table
-- Reusable email templates with merge field support
CREATE TABLE email_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,

    -- Template Details
    name VARCHAR(255) NOT NULL,
    subject VARCHAR(500) NOT NULL,
    body TEXT NOT NULL,

    -- Categorization
    category VARCHAR(100), -- e.g., 'initial_outreach', 'follow_up', 'thank_you'
    tags TEXT[],

    -- Usage
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    usage_count INTEGER NOT NULL DEFAULT 0,

    -- Status
    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    -- Metadata
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_used_at TIMESTAMPTZ,

    -- Constraints
    CONSTRAINT name_not_empty CHECK (LENGTH(TRIM(name)) > 0),
    CONSTRAINT subject_not_empty CHECK (LENGTH(TRIM(subject)) > 0),
    CONSTRAINT body_not_empty CHECK (LENGTH(TRIM(body)) > 0)
);

-- =============================================
-- INDEXES FOR PERFORMANCE
-- =============================================

-- Organizations indexes
CREATE INDEX idx_organizations_slug ON organizations(slug);
CREATE INDEX idx_organizations_subscription_status ON organizations(subscription_status);
CREATE INDEX idx_organizations_trial_ends_at ON organizations(trial_ends_at) WHERE trial_ends_at IS NOT NULL;

-- Users indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at);

-- Memberships indexes
CREATE INDEX idx_memberships_user_id ON memberships(user_id);
CREATE INDEX idx_memberships_organization_id ON memberships(organization_id);
CREATE INDEX idx_memberships_user_org ON memberships(user_id, organization_id);
CREATE INDEX idx_memberships_active ON memberships(organization_id, is_active) WHERE is_active = TRUE;

-- Companies indexes
CREATE INDEX idx_companies_organization_id ON companies(organization_id);
CREATE INDEX idx_companies_name ON companies(name);
CREATE INDEX idx_companies_domain ON companies(domain) WHERE domain IS NOT NULL;
CREATE INDEX idx_companies_industry ON companies(industry) WHERE industry IS NOT NULL;
CREATE INDEX idx_companies_archived ON companies(organization_id, is_archived);
CREATE INDEX idx_companies_tags ON companies USING GIN(tags);
CREATE INDEX idx_companies_created_at ON companies(organization_id, created_at);

-- Contacts indexes
CREATE INDEX idx_contacts_organization_id ON contacts(organization_id);
CREATE INDEX idx_contacts_company_id ON contacts(company_id);
CREATE INDEX idx_contacts_email ON contacts(email) WHERE email IS NOT NULL;
CREATE INDEX idx_contacts_name ON contacts(last_name, first_name);
CREATE INDEX idx_contacts_primary ON contacts(company_id, is_primary) WHERE is_primary = TRUE;
CREATE INDEX idx_contacts_archived ON contacts(organization_id, is_archived);
CREATE INDEX idx_contacts_tags ON contacts USING GIN(tags);

-- Deals indexes
CREATE INDEX idx_deals_organization_id ON deals(organization_id);
CREATE INDEX idx_deals_company_id ON deals(company_id);
CREATE INDEX idx_deals_owner_id ON deals(owner_id);
CREATE INDEX idx_deals_stage ON deals(organization_id, stage);
CREATE INDEX idx_deals_archived ON deals(organization_id, is_archived);
CREATE INDEX idx_deals_expected_close_date ON deals(organization_id, expected_close_date) WHERE expected_close_date IS NOT NULL;
CREATE INDEX idx_deals_stage_changed_at ON deals(organization_id, stage_changed_at);
CREATE INDEX idx_deals_amount ON deals(organization_id, amount) WHERE amount IS NOT NULL;
CREATE INDEX idx_deals_priority ON deals(organization_id, priority);
CREATE INDEX idx_deals_created_at ON deals(organization_id, created_at);

-- Activities indexes
CREATE INDEX idx_activities_organization_id ON activities(organization_id);
CREATE INDEX idx_activities_deal_id ON activities(deal_id);
CREATE INDEX idx_activities_contact_id ON activities(contact_id) WHERE contact_id IS NOT NULL;
CREATE INDEX idx_activities_company_id ON activities(company_id);
CREATE INDEX idx_activities_type ON activities(organization_id, type);
CREATE INDEX idx_activities_activity_date ON activities(organization_id, activity_date DESC);
CREATE INDEX idx_activities_created_by ON activities(created_by);
CREATE INDEX idx_activities_email_thread ON activities(email_thread_id) WHERE email_thread_id IS NOT NULL;

-- Reminders indexes
CREATE INDEX idx_reminders_organization_id ON reminders(organization_id);
CREATE INDEX idx_reminders_assigned_to ON reminders(assigned_to);
CREATE INDEX idx_reminders_deal_id ON reminders(deal_id) WHERE deal_id IS NOT NULL;
CREATE INDEX idx_reminders_contact_id ON reminders(contact_id) WHERE contact_id IS NOT NULL;
CREATE INDEX idx_reminders_due_date ON reminders(organization_id, due_date);
CREATE INDEX idx_reminders_completed ON reminders(organization_id, is_completed);
CREATE INDEX idx_reminders_pending ON reminders(assigned_to, due_date) WHERE is_completed = FALSE;
CREATE INDEX idx_reminders_priority ON reminders(organization_id, priority, due_date);

-- Email Templates indexes
CREATE INDEX idx_email_templates_organization_id ON email_templates(organization_id);
CREATE INDEX idx_email_templates_category ON email_templates(organization_id, category) WHERE category IS NOT NULL;
CREATE INDEX idx_email_templates_active ON email_templates(organization_id, is_active) WHERE is_active = TRUE;
CREATE INDEX idx_email_templates_tags ON email_templates USING GIN(tags);
CREATE INDEX idx_email_templates_usage ON email_templates(organization_id, usage_count DESC);

-- =============================================
-- TRIGGERS FOR AUTOMATIC TIMESTAMPS
-- =============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers to all relevant tables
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

-- Function to update stage_changed_at when deal stage changes
CREATE OR REPLACE FUNCTION update_deal_stage_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.stage IS DISTINCT FROM OLD.stage THEN
        NEW.stage_changed_at = NOW();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_deals_stage_changed_at BEFORE UPDATE ON deals
    FOR EACH ROW EXECUTE FUNCTION update_deal_stage_timestamp();

-- =============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================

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

-- Helper function to get user's organizations
CREATE OR REPLACE FUNCTION get_user_organizations(user_uuid UUID)
RETURNS SETOF UUID AS $$
BEGIN
    RETURN QUERY
    SELECT organization_id
    FROM memberships
    WHERE user_id = user_uuid AND is_active = TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Helper function to check if user belongs to organization
CREATE OR REPLACE FUNCTION user_has_org_access(user_uuid UUID, org_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1
        FROM memberships
        WHERE user_id = user_uuid
        AND organization_id = org_uuid
        AND is_active = TRUE
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Helper function to check user role in organization
CREATE OR REPLACE FUNCTION user_has_role(user_uuid UUID, org_uuid UUID, required_role user_role)
RETURNS BOOLEAN AS $$
DECLARE
    user_role_value user_role;
BEGIN
    SELECT role INTO user_role_value
    FROM memberships
    WHERE user_id = user_uuid
    AND organization_id = org_uuid
    AND is_active = TRUE;

    IF user_role_value IS NULL THEN
        RETURN FALSE;
    END IF;

    -- Role hierarchy: owner > admin > member > viewer
    CASE required_role
        WHEN 'viewer' THEN
            RETURN user_role_value IN ('viewer', 'member', 'admin', 'owner');
        WHEN 'member' THEN
            RETURN user_role_value IN ('member', 'admin', 'owner');
        WHEN 'admin' THEN
            RETURN user_role_value IN ('admin', 'owner');
        WHEN 'owner' THEN
            RETURN user_role_value = 'owner';
        ELSE
            RETURN FALSE;
    END CASE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- =============================================
-- RLS POLICIES: ORGANIZATIONS
-- =============================================

-- Users can view organizations they belong to
CREATE POLICY "Users can view their organizations"
    ON organizations FOR SELECT
    USING (id IN (SELECT get_user_organizations(auth.uid())));

-- Only owners can update organizations
CREATE POLICY "Owners can update their organizations"
    ON organizations FOR UPDATE
    USING (user_has_role(auth.uid(), id, 'owner'))
    WITH CHECK (user_has_role(auth.uid(), id, 'owner'));

-- Only owners can delete organizations
CREATE POLICY "Owners can delete their organizations"
    ON organizations FOR DELETE
    USING (user_has_role(auth.uid(), id, 'owner'));

-- Authenticated users can create organizations
CREATE POLICY "Authenticated users can create organizations"
    ON organizations FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL);

-- =============================================
-- RLS POLICIES: USERS
-- =============================================

-- Users can view their own profile
CREATE POLICY "Users can view their own profile"
    ON users FOR SELECT
    USING (id = auth.uid());

-- Users can view other users in their organizations
CREATE POLICY "Users can view org members"
    ON users FOR SELECT
    USING (
        id IN (
            SELECT DISTINCT m2.user_id
            FROM memberships m1
            JOIN memberships m2 ON m1.organization_id = m2.organization_id
            WHERE m1.user_id = auth.uid() AND m1.is_active = TRUE
        )
    );

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
    ON users FOR UPDATE
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid());

-- New users can insert their profile
CREATE POLICY "Users can create own profile"
    ON users FOR INSERT
    WITH CHECK (id = auth.uid());

-- =============================================
-- RLS POLICIES: MEMBERSHIPS
-- =============================================

-- Users can view memberships in their organizations
CREATE POLICY "Users can view org memberships"
    ON memberships FOR SELECT
    USING (organization_id IN (SELECT get_user_organizations(auth.uid())));

-- Admins and owners can create memberships (invite users)
CREATE POLICY "Admins can create memberships"
    ON memberships FOR INSERT
    WITH CHECK (user_has_role(auth.uid(), organization_id, 'admin'));

-- Admins and owners can update memberships
CREATE POLICY "Admins can update memberships"
    ON memberships FOR UPDATE
    USING (user_has_role(auth.uid(), organization_id, 'admin'))
    WITH CHECK (user_has_role(auth.uid(), organization_id, 'admin'));

-- Admins and owners can delete memberships (remove users)
CREATE POLICY "Admins can delete memberships"
    ON memberships FOR DELETE
    USING (user_has_role(auth.uid(), organization_id, 'admin'));

-- =============================================
-- RLS POLICIES: COMPANIES
-- =============================================

-- Members can view companies in their organization
CREATE POLICY "Members can view org companies"
    ON companies FOR SELECT
    USING (user_has_org_access(auth.uid(), organization_id));

-- Members can create companies
CREATE POLICY "Members can create companies"
    ON companies FOR INSERT
    WITH CHECK (
        user_has_org_access(auth.uid(), organization_id) AND
        user_has_role(auth.uid(), organization_id, 'member')
    );

-- Members can update companies
CREATE POLICY "Members can update companies"
    ON companies FOR UPDATE
    USING (
        user_has_org_access(auth.uid(), organization_id) AND
        user_has_role(auth.uid(), organization_id, 'member')
    )
    WITH CHECK (
        user_has_org_access(auth.uid(), organization_id) AND
        user_has_role(auth.uid(), organization_id, 'member')
    );

-- Admins can delete companies
CREATE POLICY "Admins can delete companies"
    ON companies FOR DELETE
    USING (user_has_role(auth.uid(), organization_id, 'admin'));

-- =============================================
-- RLS POLICIES: CONTACTS
-- =============================================

-- Members can view contacts in their organization
CREATE POLICY "Members can view org contacts"
    ON contacts FOR SELECT
    USING (user_has_org_access(auth.uid(), organization_id));

-- Members can create contacts
CREATE POLICY "Members can create contacts"
    ON contacts FOR INSERT
    WITH CHECK (
        user_has_org_access(auth.uid(), organization_id) AND
        user_has_role(auth.uid(), organization_id, 'member')
    );

-- Members can update contacts
CREATE POLICY "Members can update contacts"
    ON contacts FOR UPDATE
    USING (
        user_has_org_access(auth.uid(), organization_id) AND
        user_has_role(auth.uid(), organization_id, 'member')
    )
    WITH CHECK (
        user_has_org_access(auth.uid(), organization_id) AND
        user_has_role(auth.uid(), organization_id, 'member')
    );

-- Admins can delete contacts
CREATE POLICY "Admins can delete contacts"
    ON contacts FOR DELETE
    USING (user_has_role(auth.uid(), organization_id, 'admin'));

-- =============================================
-- RLS POLICIES: DEALS
-- =============================================

-- Members can view deals in their organization
CREATE POLICY "Members can view org deals"
    ON deals FOR SELECT
    USING (user_has_org_access(auth.uid(), organization_id));

-- Members can create deals
CREATE POLICY "Members can create deals"
    ON deals FOR INSERT
    WITH CHECK (
        user_has_org_access(auth.uid(), organization_id) AND
        user_has_role(auth.uid(), organization_id, 'member')
    );

-- Members can update deals
CREATE POLICY "Members can update deals"
    ON deals FOR UPDATE
    USING (
        user_has_org_access(auth.uid(), organization_id) AND
        user_has_role(auth.uid(), organization_id, 'member')
    )
    WITH CHECK (
        user_has_org_access(auth.uid(), organization_id) AND
        user_has_role(auth.uid(), organization_id, 'member')
    );

-- Admins can delete deals
CREATE POLICY "Admins can delete deals"
    ON deals FOR DELETE
    USING (user_has_role(auth.uid(), organization_id, 'admin'));

-- =============================================
-- RLS POLICIES: ACTIVITIES
-- =============================================

-- Members can view activities in their organization
CREATE POLICY "Members can view org activities"
    ON activities FOR SELECT
    USING (user_has_org_access(auth.uid(), organization_id));

-- Members can create activities
CREATE POLICY "Members can create activities"
    ON activities FOR INSERT
    WITH CHECK (
        user_has_org_access(auth.uid(), organization_id) AND
        user_has_role(auth.uid(), organization_id, 'member')
    );

-- Members can update their own activities
CREATE POLICY "Members can update own activities"
    ON activities FOR UPDATE
    USING (
        user_has_org_access(auth.uid(), organization_id) AND
        created_by = auth.uid()
    )
    WITH CHECK (
        user_has_org_access(auth.uid(), organization_id) AND
        created_by = auth.uid()
    );

-- Admins can delete activities
CREATE POLICY "Admins can delete activities"
    ON activities FOR DELETE
    USING (user_has_role(auth.uid(), organization_id, 'admin'));

-- =============================================
-- RLS POLICIES: REMINDERS
-- =============================================

-- Users can view reminders assigned to them or in their organization
CREATE POLICY "Users can view relevant reminders"
    ON reminders FOR SELECT
    USING (
        assigned_to = auth.uid() OR
        user_has_org_access(auth.uid(), organization_id)
    );

-- Members can create reminders
CREATE POLICY "Members can create reminders"
    ON reminders FOR INSERT
    WITH CHECK (
        user_has_org_access(auth.uid(), organization_id) AND
        user_has_role(auth.uid(), organization_id, 'member')
    );

-- Users can update reminders they created or are assigned to
CREATE POLICY "Users can update relevant reminders"
    ON reminders FOR UPDATE
    USING (
        assigned_to = auth.uid() OR
        created_by = auth.uid() OR
        user_has_role(auth.uid(), organization_id, 'admin')
    )
    WITH CHECK (
        assigned_to = auth.uid() OR
        created_by = auth.uid() OR
        user_has_role(auth.uid(), organization_id, 'admin')
    );

-- Users can delete reminders they created, admins can delete all
CREATE POLICY "Users can delete own reminders"
    ON reminders FOR DELETE
    USING (
        created_by = auth.uid() OR
        user_has_role(auth.uid(), organization_id, 'admin')
    );

-- =============================================
-- RLS POLICIES: EMAIL TEMPLATES
-- =============================================

-- Members can view email templates in their organization
CREATE POLICY "Members can view org templates"
    ON email_templates FOR SELECT
    USING (user_has_org_access(auth.uid(), organization_id));

-- Members can create email templates
CREATE POLICY "Members can create templates"
    ON email_templates FOR INSERT
    WITH CHECK (
        user_has_org_access(auth.uid(), organization_id) AND
        user_has_role(auth.uid(), organization_id, 'member')
    );

-- Members can update email templates
CREATE POLICY "Members can update templates"
    ON email_templates FOR UPDATE
    USING (
        user_has_org_access(auth.uid(), organization_id) AND
        user_has_role(auth.uid(), organization_id, 'member')
    )
    WITH CHECK (
        user_has_org_access(auth.uid(), organization_id) AND
        user_has_role(auth.uid(), organization_id, 'member')
    );

-- Admins can delete email templates
CREATE POLICY "Admins can delete templates"
    ON email_templates FOR DELETE
    USING (user_has_role(auth.uid(), organization_id, 'admin'));

-- =============================================
-- UTILITY FUNCTIONS
-- =============================================

-- Function to automatically create user profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, full_name, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        NEW.raw_user_meta_data->>'full_name',
        NEW.raw_user_meta_data->>'avatar_url'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create user profile on auth.users insert
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Function to track email template usage
CREATE OR REPLACE FUNCTION increment_template_usage()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE email_templates
    SET usage_count = usage_count + 1,
        last_used_at = NOW()
    WHERE id = NEW.id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to log stage changes as activities
CREATE OR REPLACE FUNCTION log_deal_stage_change()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.stage IS DISTINCT FROM OLD.stage THEN
        INSERT INTO activities (
            organization_id,
            deal_id,
            company_id,
            type,
            subject,
            description,
            old_stage,
            new_stage,
            created_by
        ) VALUES (
            NEW.organization_id,
            NEW.id,
            NEW.company_id,
            'stage_change',
            'Deal stage updated',
            'Stage changed from ' || OLD.stage || ' to ' || NEW.stage,
            OLD.stage,
            NEW.stage,
            NEW.updated_by
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER log_deal_stage_change_trigger
    AFTER UPDATE ON deals
    FOR EACH ROW
    WHEN (OLD.stage IS DISTINCT FROM NEW.stage)
    EXECUTE FUNCTION log_deal_stage_change();

-- =============================================
-- VIEWS FOR COMMON QUERIES
-- =============================================

-- View for active deals with company information
CREATE VIEW active_deals_with_companies AS
SELECT
    d.id,
    d.organization_id,
    d.title,
    d.stage,
    d.amount,
    d.currency,
    d.expected_close_date,
    d.probability,
    d.priority,
    d.owner_id,
    d.created_at,
    d.stage_changed_at,
    c.id AS company_id,
    c.name AS company_name,
    c.domain AS company_domain,
    c.industry AS company_industry,
    c.logo_url AS company_logo_url,
    u.full_name AS owner_name,
    u.email AS owner_email
FROM deals d
JOIN companies c ON d.company_id = c.id
LEFT JOIN users u ON d.owner_id = u.id
WHERE d.is_archived = FALSE;

-- View for upcoming reminders
CREATE VIEW upcoming_reminders AS
SELECT
    r.id,
    r.organization_id,
    r.title,
    r.description,
    r.due_date,
    r.priority,
    r.assigned_to,
    r.deal_id,
    r.contact_id,
    r.company_id,
    u.full_name AS assigned_to_name,
    u.email AS assigned_to_email,
    d.title AS deal_title,
    c.name AS company_name,
    con.first_name || ' ' || con.last_name AS contact_name
FROM reminders r
JOIN users u ON r.assigned_to = u.id
LEFT JOIN deals d ON r.deal_id = d.id
LEFT JOIN companies c ON r.company_id = c.id
LEFT JOIN contacts con ON r.contact_id = con.id
WHERE r.is_completed = FALSE
ORDER BY r.due_date ASC;

-- View for deal activity timeline
CREATE VIEW deal_activity_timeline AS
SELECT
    a.id,
    a.organization_id,
    a.deal_id,
    a.type,
    a.subject,
    a.description,
    a.activity_date,
    a.duration_minutes,
    a.old_stage,
    a.new_stage,
    a.created_by,
    a.created_at,
    u.full_name AS created_by_name,
    u.email AS created_by_email,
    c.first_name || ' ' || c.last_name AS contact_name,
    c.email AS contact_email,
    comp.name AS company_name
FROM activities a
LEFT JOIN users u ON a.created_by = u.id
LEFT JOIN contacts c ON a.contact_id = c.id
LEFT JOIN companies comp ON a.company_id = comp.id
ORDER BY a.activity_date DESC;

-- =============================================
-- GRANT PERMISSIONS
-- =============================================

-- Grant usage on custom types
GRANT USAGE ON TYPE organization_type TO authenticated;
GRANT USAGE ON TYPE subscription_status TO authenticated;
GRANT USAGE ON TYPE deal_stage TO authenticated;
GRANT USAGE ON TYPE activity_type TO authenticated;
GRANT USAGE ON TYPE user_role TO authenticated;

-- Grant permissions on tables
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Grant permissions on views
GRANT SELECT ON active_deals_with_companies TO authenticated;
GRANT SELECT ON upcoming_reminders TO authenticated;
GRANT SELECT ON deal_activity_timeline TO authenticated;

-- Grant execute on functions
GRANT EXECUTE ON FUNCTION get_user_organizations TO authenticated;
GRANT EXECUTE ON FUNCTION user_has_org_access TO authenticated;
GRANT EXECUTE ON FUNCTION user_has_role TO authenticated;

-- =============================================
-- COMMENTS FOR DOCUMENTATION
-- =============================================

COMMENT ON TABLE organizations IS 'Student clubs and associations using SponsorFlow';
COMMENT ON TABLE users IS 'User profiles linked to Supabase Auth';
COMMENT ON TABLE memberships IS 'Many-to-many relationship between users and organizations with roles';
COMMENT ON TABLE companies IS 'Potential sponsor companies being targeted';
COMMENT ON TABLE contacts IS 'Individual contacts at sponsor companies';
COMMENT ON TABLE deals IS 'Sponsorship opportunities tracked through pipeline stages';
COMMENT ON TABLE activities IS 'Interaction history and timeline for deals';
COMMENT ON TABLE reminders IS 'Follow-up tasks and reminders for users';
COMMENT ON TABLE email_templates IS 'Reusable email templates with merge field support';

COMMENT ON COLUMN deals.stage IS 'Pipeline stage: identified → contacted → meeting → negotiation → committed → paid → lost';
COMMENT ON COLUMN deals.probability IS 'Likelihood of closing (0-100)';
COMMENT ON COLUMN activities.type IS 'Activity type: email_sent, email_received, call, meeting, note, stage_change, task_completed';
COMMENT ON COLUMN memberships.role IS 'User role with hierarchy: owner > admin > member > viewer';

-- =============================================
-- INITIAL SEED DATA (Optional)
-- =============================================

-- Insert default email templates
-- These will be organization-specific, so they should be created during org setup
-- Example structure for reference:

/*
INSERT INTO email_templates (organization_id, name, subject, body, category, is_default) VALUES
(
    'org-id-here',
    'Initial Outreach',
    'Partnership Opportunity with {{organization_name}}',
    'Hi {{contact_first_name}},

I hope this email finds you well. My name is {{sender_name}} and I''m reaching out on behalf of {{organization_name}}, {{organization_description}}.

We''re exploring partnership opportunities with companies like {{company_name}} that align with our values and mission. We have {{member_count}} members who would be excited to engage with your brand.

Would you be available for a brief call next week to discuss potential collaboration opportunities?

Best regards,
{{sender_name}}
{{sender_title}}
{{organization_name}}',
    'initial_outreach',
    TRUE
);
*/

-- =============================================
-- END OF MIGRATION
-- =============================================

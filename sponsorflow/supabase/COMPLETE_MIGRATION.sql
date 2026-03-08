-- SponsorFlow Complete Database Migration
-- Run this entire file in your Supabase SQL Editor
-- This creates all tables, indexes, RLS policies, and helper functions

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Drop existing tables if they exist (for fresh install)
DROP TABLE IF EXISTS activities CASCADE;
DROP TABLE IF EXISTS reminders CASCADE;
DROP TABLE IF EXISTS email_templates CASCADE;
DROP TABLE IF EXISTS deals CASCADE;
DROP TABLE IF EXISTS contacts CASCADE;
DROP TABLE IF EXISTS companies CASCADE;
DROP TABLE IF EXISTS memberships CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS organizations CASCADE;

-- Organizations (the student clubs/associations)
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    type TEXT, -- 'mun', 'bde', 'bda', 'junior_enterprise', 'other'
    school TEXT,
    logo_url TEXT,
    stripe_customer_id TEXT,
    stripe_subscription_id TEXT,
    stripe_price_id TEXT,
    subscription_status TEXT DEFAULT 'trial', -- 'trial', 'active', 'cancelled', 'past_due'
    trial_ends_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '14 days'),
    billing_email TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Users (members of organizations)
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Organization memberships (many-to-many)
CREATE TABLE memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    role TEXT DEFAULT 'member', -- 'owner', 'admin', 'member', 'viewer'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, organization_id)
);

-- Companies (potential sponsors)
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    website TEXT,
    industry TEXT,
    size TEXT, -- 'startup', 'sme', 'enterprise'
    notes TEXT,
    tags TEXT[] DEFAULT '{}',
    is_archived BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Contacts (people at companies)
CREATE TABLE contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    job_title TEXT,
    linkedin_url TEXT,
    is_primary BOOLEAN DEFAULT false,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Deals (sponsorship opportunities in the pipeline)
CREATE TABLE deals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    contact_id UUID REFERENCES contacts(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    stage TEXT DEFAULT 'identified', -- 'identified', 'contacted', 'meeting', 'negotiation', 'committed', 'paid', 'lost'
    amount_asked DECIMAL(10,2),
    amount_committed DECIMAL(10,2),
    currency TEXT DEFAULT 'EUR',
    probability INTEGER DEFAULT 0 CHECK (probability >= 0 AND probability <= 100),
    expected_close_date DATE,
    lost_reason TEXT,
    assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
    stage_changed_at TIMESTAMPTZ DEFAULT NOW(),
    custom_fields JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Activities (interactions logged on deals)
CREATE TABLE activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    type TEXT NOT NULL, -- 'email_sent', 'email_received', 'call', 'meeting', 'note', 'stage_change'
    subject TEXT,
    body TEXT,
    duration_minutes INTEGER,
    metadata JSONB DEFAULT '{}', -- flexible storage for email IDs, calendar links, etc.
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reminders (follow-up tasks)
CREATE TABLE reminders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    assigned_to UUID REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT DEFAULT 'medium', -- 'low', 'medium', 'high', 'urgent'
    due_at TIMESTAMPTZ NOT NULL,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Email templates
CREATE TABLE email_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    subject TEXT NOT NULL,
    body TEXT NOT NULL, -- supports merge fields: {{company_name}}, {{contact_name}}, etc.
    category TEXT, -- 'initial_outreach', 'follow_up', 'meeting_request', 'thank_you', 'custom'
    is_default BOOLEAN DEFAULT false, -- system templates
    usage_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_organizations_slug ON organizations(slug);
CREATE INDEX idx_organizations_status ON organizations(subscription_status);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_memberships_user ON memberships(user_id);
CREATE INDEX idx_memberships_org ON memberships(organization_id);
CREATE INDEX idx_companies_org ON companies(organization_id);
CREATE INDEX idx_companies_name ON companies(organization_id, LOWER(name));
CREATE INDEX idx_companies_tags ON companies USING GIN(tags);
CREATE INDEX idx_contacts_company ON contacts(company_id);
CREATE INDEX idx_contacts_org ON contacts(organization_id);
CREATE INDEX idx_contacts_email ON contacts(LOWER(email));
CREATE INDEX idx_deals_org ON deals(organization_id);
CREATE INDEX idx_deals_stage ON deals(organization_id, stage);
CREATE INDEX idx_deals_assigned ON deals(assigned_to) WHERE assigned_to IS NOT NULL;
CREATE INDEX idx_activities_deal ON activities(deal_id);
CREATE INDEX idx_activities_org_date ON activities(organization_id, created_at DESC);
CREATE INDEX idx_reminders_user ON reminders(assigned_to, due_at) WHERE completed_at IS NULL;
CREATE INDEX idx_reminders_org ON reminders(organization_id, due_at) WHERE completed_at IS NULL;
CREATE INDEX idx_templates_org ON email_templates(organization_id);

-- Helper functions for RLS
CREATE OR REPLACE FUNCTION get_user_organizations()
RETURNS TABLE(organization_id UUID, role TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT m.organization_id, m.role
    FROM memberships m
    WHERE m.user_id = auth.uid();
END;
$$;

CREATE OR REPLACE FUNCTION user_has_org_access(org_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1
        FROM memberships m
        WHERE m.user_id = auth.uid()
        AND m.organization_id = org_id
    );
END;
$$;

CREATE OR REPLACE FUNCTION user_has_role(org_id UUID, required_role TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_role TEXT;
BEGIN
    SELECT role INTO user_role
    FROM memberships
    WHERE user_id = auth.uid()
    AND organization_id = org_id;

    IF user_role IS NULL THEN
        RETURN FALSE;
    END IF;

    -- Role hierarchy: owner > admin > member > viewer
    CASE required_role
        WHEN 'viewer' THEN
            RETURN TRUE; -- Everyone can view
        WHEN 'member' THEN
            RETURN user_role IN ('owner', 'admin', 'member');
        WHEN 'admin' THEN
            RETURN user_role IN ('owner', 'admin');
        WHEN 'owner' THEN
            RETURN user_role = 'owner';
        ELSE
            RETURN FALSE;
    END CASE;
END;
$$;

-- Enable Row Level Security
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_templates ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Organizations
CREATE POLICY "Users can view their organizations" ON organizations
    FOR SELECT USING (
        id IN (SELECT organization_id FROM get_user_organizations())
    );

CREATE POLICY "Owners can update organizations" ON organizations
    FOR UPDATE USING (
        user_has_role(id, 'owner')
    );

CREATE POLICY "Users can insert organizations" ON organizations
    FOR INSERT WITH CHECK (true);

-- RLS Policies for Users
CREATE POLICY "Users can view themselves" ON users
    FOR SELECT USING (
        id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM memberships m1
            JOIN memberships m2 ON m1.organization_id = m2.organization_id
            WHERE m1.user_id = auth.uid() AND m2.user_id = id
        )
    );

CREATE POLICY "Users can update themselves" ON users
    FOR UPDATE USING (id = auth.uid());

CREATE POLICY "Users can insert themselves" ON users
    FOR INSERT WITH CHECK (id = auth.uid());

-- RLS Policies for Memberships
CREATE POLICY "Users can view memberships in their orgs" ON memberships
    FOR SELECT USING (
        user_has_org_access(organization_id)
    );

CREATE POLICY "Admins can manage memberships" ON memberships
    FOR ALL USING (
        user_has_role(organization_id, 'admin')
    );

-- RLS Policies for Companies
CREATE POLICY "Users can view companies in their orgs" ON companies
    FOR SELECT USING (
        user_has_org_access(organization_id)
    );

CREATE POLICY "Members can create companies" ON companies
    FOR INSERT WITH CHECK (
        user_has_role(organization_id, 'member')
    );

CREATE POLICY "Members can update companies" ON companies
    FOR UPDATE USING (
        user_has_role(organization_id, 'member')
    );

CREATE POLICY "Admins can delete companies" ON companies
    FOR DELETE USING (
        user_has_role(organization_id, 'admin')
    );

-- RLS Policies for Contacts
CREATE POLICY "Users can view contacts in their orgs" ON contacts
    FOR SELECT USING (
        user_has_org_access(organization_id)
    );

CREATE POLICY "Members can manage contacts" ON contacts
    FOR ALL USING (
        user_has_role(organization_id, 'member')
    );

-- RLS Policies for Deals
CREATE POLICY "Users can view deals in their orgs" ON deals
    FOR SELECT USING (
        user_has_org_access(organization_id)
    );

CREATE POLICY "Members can manage deals" ON deals
    FOR ALL USING (
        user_has_role(organization_id, 'member')
    );

-- RLS Policies for Activities
CREATE POLICY "Users can view activities in their orgs" ON activities
    FOR SELECT USING (
        user_has_org_access(organization_id)
    );

CREATE POLICY "Members can create activities" ON activities
    FOR INSERT WITH CHECK (
        user_has_role(organization_id, 'member')
    );

-- RLS Policies for Reminders
CREATE POLICY "Users can view reminders in their orgs" ON reminders
    FOR SELECT USING (
        user_has_org_access(organization_id)
    );

CREATE POLICY "Members can manage reminders" ON reminders
    FOR ALL USING (
        user_has_role(organization_id, 'member')
    );

-- RLS Policies for Email Templates
CREATE POLICY "Users can view templates in their orgs" ON email_templates
    FOR SELECT USING (
        user_has_org_access(organization_id) OR is_default = true
    );

CREATE POLICY "Members can manage templates" ON email_templates
    FOR ALL USING (
        user_has_role(organization_id, 'member') AND is_default = false
    );

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_organizations_updated_at BEFORE UPDATE ON organizations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON companies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_contacts_updated_at BEFORE UPDATE ON contacts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_deals_updated_at BEFORE UPDATE ON deals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_email_templates_updated_at BEFORE UPDATE ON email_templates
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Trigger for stage_changed_at
CREATE OR REPLACE FUNCTION update_stage_changed_at()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.stage IS DISTINCT FROM OLD.stage THEN
        NEW.stage_changed_at = NOW();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_deals_stage_changed_at BEFORE UPDATE ON deals
    FOR EACH ROW EXECUTE FUNCTION update_stage_changed_at();

-- Trigger to create user profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, full_name)
    VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name')
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Function to log stage changes as activities
CREATE OR REPLACE FUNCTION log_stage_change()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.stage IS DISTINCT FROM OLD.stage THEN
        INSERT INTO activities (deal_id, organization_id, user_id, type, subject, body)
        VALUES (
            NEW.id,
            NEW.organization_id,
            auth.uid(),
            'stage_change',
            'Stage changed',
            'Stage changed from ' || OLD.stage || ' to ' || NEW.stage
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER log_deal_stage_changes
    AFTER UPDATE ON deals
    FOR EACH ROW EXECUTE FUNCTION log_stage_change();

-- Insert default email templates
INSERT INTO email_templates (organization_id, name, subject, body, category, is_default) VALUES
(NULL, 'Initial Outreach', 'Partenariat {{organization_name}} x {{company_name}}',
'Bonjour {{contact_name}},

Je suis {{sender_name}}, {{sender_role}} de {{organization_name}}, {{organization_description}}.

Nous organisons {{event_name}} et recherchons des partenaires engagés pour nous accompagner dans ce projet.

J''aimerais vous présenter nos différentes formules de partenariat et explorer comment {{company_name}} pourrait bénéficier d''une visibilité auprès de {{audience_description}}.

Seriez-vous disponible pour un court échange de 15 minutes cette semaine ou la semaine prochaine ?

Bien cordialement,
{{sender_name}}', 'initial_outreach', true),

(NULL, 'Follow-up #1', 'Re: Partenariat {{organization_name}} x {{company_name}}',
'Bonjour {{contact_name}},

Je me permets de revenir vers vous concernant ma proposition de partenariat.

Je comprends que vous ayez un emploi du temps chargé. Si le timing n''est pas idéal, n''hésitez pas à me le faire savoir — je serai ravi de reprendre contact à un moment plus opportun.

Bien cordialement,
{{sender_name}}', 'follow_up', true),

(NULL, 'Follow-up #2', 'Dernière relance — Partenariat {{organization_name}}',
'Bonjour {{contact_name}},

Je me permets une dernière relance concernant notre proposition de partenariat pour {{event_name}}.

Notre date limite pour finaliser les partenariats approche ({{deadline}}). Si vous êtes intéressé mais avez besoin de plus d''informations, je reste disponible.

Dans le cas contraire, je vous remercie pour votre considération et vous souhaite une excellente continuation.

Bien cordialement,
{{sender_name}}', 'follow_up', true),

(NULL, 'Meeting Request', 'Proposition de rendez-vous — {{organization_name}}',
'Bonjour {{contact_name}},

Suite à notre échange, je vous propose de convenir d''un créneau pour discuter plus en détail de notre partenariat.

Voici quelques disponibilités de mon côté :
- [Date 1]
- [Date 2]
- [Date 3]

N''hésitez pas à me proposer un autre créneau si ceux-ci ne vous conviennent pas.

Bien cordialement,
{{sender_name}}', 'meeting_request', true),

(NULL, 'Thank You', 'Confirmation de partenariat — {{organization_name}} x {{company_name}}',
'Bonjour {{contact_name}},

Je tenais à vous remercier chaleureusement pour la confiance que {{company_name}} accorde à {{organization_name}} en devenant notre partenaire {{partnership_tier}}.

Voici les prochaines étapes :
1. Vous recevrez la convention de partenariat sous 48h
2. Nous vous contacterons pour récupérer vos éléments de communication (logo, description)
3. Nous vous tiendrons informé de l''avancement de l''événement

N''hésitez pas à me contacter pour toute question.

Bien cordialement,
{{sender_name}}', 'thank_you', true);

-- Create views for common queries
CREATE OR REPLACE VIEW active_deals_with_companies AS
SELECT
    d.*,
    c.name as company_name,
    c.website as company_website,
    c.industry as company_industry,
    co.full_name as contact_name,
    co.email as contact_email,
    u.full_name as assignee_name
FROM deals d
LEFT JOIN companies c ON d.company_id = c.id
LEFT JOIN contacts co ON d.contact_id = co.id
LEFT JOIN users u ON d.assigned_to = u.id
WHERE d.stage NOT IN ('paid', 'lost');

CREATE OR REPLACE VIEW upcoming_reminders AS
SELECT
    r.*,
    d.title as deal_title,
    u.full_name as assignee_name
FROM reminders r
LEFT JOIN deals d ON r.deal_id = d.id
LEFT JOIN users u ON r.assigned_to = u.id
WHERE r.completed_at IS NULL
ORDER BY r.due_at;

-- Grant permissions to authenticated users
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO authenticated;

-- Success message
DO $$
BEGIN
    RAISE NOTICE 'SponsorFlow database migration completed successfully!';
    RAISE NOTICE 'All tables, indexes, and RLS policies have been created.';
    RAISE NOTICE 'Default email templates have been inserted.';
END $$;
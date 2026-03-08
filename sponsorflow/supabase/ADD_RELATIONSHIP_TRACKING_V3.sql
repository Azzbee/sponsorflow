-- Add Relationship Tracking to Companies and Deals (Version 3 - Fixed user_id issue)
-- Run this in your Supabase SQL Editor after the main migration

-- Drop existing views if they exist
DROP VIEW IF EXISTS company_team_involvement CASCADE;
DROP VIEW IF EXISTS company_relationships CASCADE;

-- Drop existing function if it exists
DROP FUNCTION IF EXISTS update_company_last_contact() CASCADE;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS update_company_last_contact_trigger ON activities;

-- Drop existing table if it exists
DROP TABLE IF EXISTS activity_participants CASCADE;

-- Add relationship tracking fields to companies (safe to re-run)
DO $$
BEGIN
    -- Add assigned_to column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                   WHERE table_name = 'companies' AND column_name = 'assigned_to') THEN
        ALTER TABLE companies ADD COLUMN assigned_to UUID REFERENCES users(id) ON DELETE SET NULL;
    END IF;

    -- Add last_contact_at column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                   WHERE table_name = 'companies' AND column_name = 'last_contact_at') THEN
        ALTER TABLE companies ADD COLUMN last_contact_at TIMESTAMPTZ;
    END IF;

    -- Add last_contact_by column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                   WHERE table_name = 'companies' AND column_name = 'last_contact_by') THEN
        ALTER TABLE companies ADD COLUMN last_contact_by UUID REFERENCES users(id) ON DELETE SET NULL;
    END IF;
END $$;

-- Add index for performance
CREATE INDEX IF NOT EXISTS idx_companies_assigned ON companies(assigned_to) WHERE assigned_to IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_companies_last_contact ON companies(organization_id, last_contact_at DESC);

-- Add comments to document the fields
COMMENT ON COLUMN companies.assigned_to IS 'User responsible for nurturing this company relationship';
COMMENT ON COLUMN companies.last_contact_at IS 'Timestamp of the last contact/activity with this company';
COMMENT ON COLUMN companies.last_contact_by IS 'User who made the last contact';

-- Create a view to show company relationships with user names
CREATE OR REPLACE VIEW company_relationships AS
SELECT
    c.id,
    c.organization_id,
    c.name as company_name,
    c.website,
    c.industry,
    c.assigned_to,
    u1.full_name as assigned_to_name,
    u1.email as assigned_to_email,
    c.last_contact_at,
    c.last_contact_by,
    u2.full_name as last_contact_by_name,
    u2.email as last_contact_by_email,
    COUNT(DISTINCT d.id) as deal_count,
    COUNT(DISTINCT a.id) as activity_count,
    MAX(a.created_at) as latest_activity_at
FROM companies c
LEFT JOIN users u1 ON c.assigned_to = u1.id
LEFT JOIN users u2 ON c.last_contact_by = u2.id
LEFT JOIN deals d ON c.id = d.company_id
LEFT JOIN activities a ON d.id = a.deal_id
GROUP BY c.id, c.organization_id, c.name, c.website, c.industry,
         c.assigned_to, u1.full_name, u1.email,
         c.last_contact_at, c.last_contact_by, u2.full_name, u2.email;

-- Create function to automatically update last_contact fields when activity is created
CREATE OR REPLACE FUNCTION update_company_last_contact()
RETURNS TRIGGER AS $$
DECLARE
    v_company_id UUID;
BEGIN
    -- Get the company_id from the deal
    SELECT company_id INTO v_company_id
    FROM deals
    WHERE id = NEW.deal_id;

    -- Update the company's last contact info (only if user_id is present)
    IF v_company_id IS NOT NULL AND NEW.user_id IS NOT NULL THEN
        UPDATE companies
        SET
            last_contact_at = NEW.created_at,
            last_contact_by = NEW.user_id
        WHERE id = v_company_id;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update last contact when activities are created
CREATE TRIGGER update_company_last_contact_trigger
    AFTER INSERT ON activities
    FOR EACH ROW
    WHEN (NEW.type IN ('email_sent', 'email_received', 'call', 'meeting'))
    EXECUTE FUNCTION update_company_last_contact();

-- Add activity participants table to track multiple people involved in an activity
CREATE TABLE IF NOT EXISTS activity_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    activity_id UUID REFERENCES activities(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role TEXT, -- 'organizer', 'attendee', 'cc'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(activity_id, user_id)
);

-- Enable RLS on activity_participants
ALTER TABLE activity_participants ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "activity_participants_select" ON activity_participants;
DROP POLICY IF EXISTS "activity_participants_all" ON activity_participants;

-- RLS policy for activity_participants
CREATE POLICY "activity_participants_select" ON activity_participants
    FOR SELECT USING (
        activity_id IN (
            SELECT id FROM activities
            WHERE organization_id IN (
                SELECT organization_id FROM memberships WHERE user_id = auth.uid()
            )
        )
    );

CREATE POLICY "activity_participants_all" ON activity_participants
    FOR ALL USING (
        activity_id IN (
            SELECT id FROM activities
            WHERE organization_id IN (
                SELECT organization_id FROM memberships
                WHERE user_id = auth.uid() AND role IN ('owner', 'admin', 'member')
            )
        )
    );

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_activity_participants_activity ON activity_participants(activity_id);
CREATE INDEX IF NOT EXISTS idx_activity_participants_user ON activity_participants(user_id);

-- Create simplified view for team involvement (without the problematic join)
-- This version checks if user_id column exists in activities first
DO $$
BEGIN
    -- Only create the view if activities table has user_id column
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'activities'
        AND column_name = 'user_id'
    ) THEN
        EXECUTE '
        CREATE OR REPLACE VIEW company_team_involvement AS
        SELECT
            c.id as company_id,
            c.name as company_name,
            c.organization_id,
            u.id as user_id,
            u.full_name as user_name,
            u.email as user_email,
            COUNT(DISTINCT a.id) as activity_count,
            MAX(a.created_at) as last_activity_at,
            ARRAY_AGG(DISTINCT a.type) FILTER (WHERE a.type IS NOT NULL) as activity_types
        FROM companies c
        INNER JOIN deals d ON c.id = d.company_id
        INNER JOIN activities a ON d.id = a.deal_id AND a.user_id IS NOT NULL
        INNER JOIN users u ON a.user_id = u.id
        GROUP BY c.id, c.name, c.organization_id, u.id, u.full_name, u.email
        ORDER BY c.name, activity_count DESC
        ';

        RAISE NOTICE 'company_team_involvement view created successfully';
    ELSE
        RAISE NOTICE 'Skipping company_team_involvement view - activities.user_id column not found';
        RAISE NOTICE 'You may need to add user_id to activities table first';
    END IF;
END $$;

-- Success message
DO $$
BEGIN
    RAISE NOTICE 'Relationship tracking has been added successfully!';
    RAISE NOTICE 'New features:';
    RAISE NOTICE '  - Companies now track who is assigned (nurturing relationship)';
    RAISE NOTICE '  - Companies track last contact time and who made it';
    RAISE NOTICE '  - Activities can have multiple participants';
    RAISE NOTICE '  - New views: company_relationships and company_team_involvement (if applicable)';
END $$;

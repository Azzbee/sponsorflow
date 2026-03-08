-- SponsorFlow Authentication Setup
-- This migration sets up the core authentication and user management tables

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- ORGANIZATIONS TABLE
-- ============================================================================

CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('mun', 'bde', 'bda', 'junior_enterprise', 'other')),
  description TEXT,
  logo_url TEXT,
  website TEXT,
  subscription_status TEXT NOT NULL DEFAULT 'trial' CHECK (subscription_status IN ('trial', 'active', 'cancelled', 'past_due')),
  subscription_started_at TIMESTAMPTZ,
  subscription_ends_at TIMESTAMPTZ,
  trial_ends_at TIMESTAMPTZ,
  settings JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- Indexes for organizations
CREATE INDEX idx_organizations_type ON organizations(type);
CREATE INDEX idx_organizations_subscription_status ON organizations(subscription_status);
CREATE INDEX idx_organizations_deleted_at ON organizations(deleted_at) WHERE deleted_at IS NULL;

-- ============================================================================
-- USERS TABLE
-- ============================================================================

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  auth_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  phone TEXT,
  position TEXT,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- Indexes for users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_auth_id ON users(auth_id);
CREATE INDEX idx_users_deleted_at ON users(deleted_at) WHERE deleted_at IS NULL;

-- ============================================================================
-- MEMBERSHIPS TABLE
-- ============================================================================

CREATE TABLE memberships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'member')),
  permissions JSONB DEFAULT '{}'::jsonb,
  invited_by UUID REFERENCES users(id) ON DELETE SET NULL,
  invitation_accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, organization_id)
);

-- Indexes for memberships
CREATE INDEX idx_memberships_user_id ON memberships(user_id);
CREATE INDEX idx_memberships_organization_id ON memberships(organization_id);
CREATE INDEX idx_memberships_role ON memberships(role);

-- ============================================================================
-- INVITATIONS TABLE (for team member invites)
-- ============================================================================

CREATE TABLE invitations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  invited_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT NOW() + INTERVAL '7 days',
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(organization_id, email)
);

-- Indexes for invitations
CREATE INDEX idx_invitations_organization_id ON invitations(organization_id);
CREATE INDEX idx_invitations_email ON invitations(email);
CREATE INDEX idx_invitations_token ON invitations(token);
CREATE INDEX idx_invitations_expires_at ON invitations(expires_at);

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER update_organizations_updated_at
  BEFORE UPDATE ON organizations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_memberships_updated_at
  BEFORE UPDATE ON memberships
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- RLS POLICIES - USERS
-- ============================================================================

-- Users can view their own profile
CREATE POLICY "users_select_own"
  ON users FOR SELECT
  USING (auth.uid() = auth_id);

-- Users can update their own profile
CREATE POLICY "users_update_own"
  ON users FOR UPDATE
  USING (auth.uid() = auth_id)
  WITH CHECK (auth.uid() = auth_id);

-- Service role can insert users (for signup)
CREATE POLICY "users_insert_service_role"
  ON users FOR INSERT
  WITH CHECK (true);

-- ============================================================================
-- RLS POLICIES - ORGANIZATIONS
-- ============================================================================

-- Users can view organizations they are members of
CREATE POLICY "organizations_select_member"
  ON organizations FOR SELECT
  USING (
    id IN (
      SELECT m.organization_id
      FROM memberships m
      JOIN users u ON u.id = m.user_id
      WHERE u.auth_id = auth.uid()
    )
  );

-- Organization owners can update their organization
CREATE POLICY "organizations_update_owner"
  ON organizations FOR UPDATE
  USING (
    id IN (
      SELECT m.organization_id
      FROM memberships m
      JOIN users u ON u.id = m.user_id
      WHERE u.auth_id = auth.uid() AND m.role = 'owner'
    )
  );

-- Service role can insert organizations (for signup)
CREATE POLICY "organizations_insert_service_role"
  ON organizations FOR INSERT
  WITH CHECK (true);

-- ============================================================================
-- RLS POLICIES - MEMBERSHIPS
-- ============================================================================

-- Users can view memberships in their organizations
CREATE POLICY "memberships_select_member"
  ON memberships FOR SELECT
  USING (
    organization_id IN (
      SELECT m.organization_id
      FROM memberships m
      JOIN users u ON u.id = m.user_id
      WHERE u.auth_id = auth.uid()
    )
  );

-- Admins and owners can insert memberships
CREATE POLICY "memberships_insert_admin"
  ON memberships FOR INSERT
  WITH CHECK (
    organization_id IN (
      SELECT m.organization_id
      FROM memberships m
      JOIN users u ON u.id = m.user_id
      WHERE u.auth_id = auth.uid() AND m.role IN ('owner', 'admin')
    )
  );

-- Service role can insert memberships (for signup)
CREATE POLICY "memberships_insert_service_role"
  ON memberships FOR INSERT
  WITH CHECK (true);

-- Admins and owners can delete memberships (remove team members)
CREATE POLICY "memberships_delete_admin"
  ON memberships FOR DELETE
  USING (
    organization_id IN (
      SELECT m.organization_id
      FROM memberships m
      JOIN users u ON u.id = m.user_id
      WHERE u.auth_id = auth.uid() AND m.role IN ('owner', 'admin')
    )
  );

-- ============================================================================
-- RLS POLICIES - INVITATIONS
-- ============================================================================

-- Users can view invitations in their organizations
CREATE POLICY "invitations_select_member"
  ON invitations FOR SELECT
  USING (
    organization_id IN (
      SELECT m.organization_id
      FROM memberships m
      JOIN users u ON u.id = m.user_id
      WHERE u.auth_id = auth.uid()
    )
  );

-- Admins and owners can create invitations
CREATE POLICY "invitations_insert_admin"
  ON invitations FOR INSERT
  WITH CHECK (
    organization_id IN (
      SELECT m.organization_id
      FROM memberships m
      JOIN users u ON u.id = m.user_id
      WHERE u.auth_id = auth.uid() AND m.role IN ('owner', 'admin')
    )
  );

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Function to get user's organization IDs
CREATE OR REPLACE FUNCTION get_user_organization_ids(user_auth_id UUID)
RETURNS TABLE(organization_id UUID) AS $$
BEGIN
  RETURN QUERY
  SELECT m.organization_id
  FROM memberships m
  JOIN users u ON u.id = m.user_id
  WHERE u.auth_id = user_auth_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user has permission in organization
CREATE OR REPLACE FUNCTION user_has_permission(
  user_auth_id UUID,
  org_id UUID,
  required_role TEXT DEFAULT 'member'
)
RETURNS BOOLEAN AS $$
DECLARE
  user_role TEXT;
BEGIN
  SELECT m.role INTO user_role
  FROM memberships m
  JOIN users u ON u.id = m.user_id
  WHERE u.auth_id = user_auth_id
    AND m.organization_id = org_id;

  IF user_role IS NULL THEN
    RETURN FALSE;
  END IF;

  CASE required_role
    WHEN 'member' THEN
      RETURN user_role IN ('member', 'admin', 'owner');
    WHEN 'admin' THEN
      RETURN user_role IN ('admin', 'owner');
    WHEN 'owner' THEN
      RETURN user_role = 'owner';
    ELSE
      RETURN FALSE;
  END CASE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE organizations IS 'Organizations/teams that use SponsorFlow';
COMMENT ON TABLE users IS 'User profiles linked to Supabase auth users';
COMMENT ON TABLE memberships IS 'User memberships in organizations';
COMMENT ON TABLE invitations IS 'Pending team member invitations';

COMMENT ON FUNCTION get_user_organization_ids IS 'Get all organization IDs for a user';
COMMENT ON FUNCTION user_has_permission IS 'Check if user has required permission in organization';

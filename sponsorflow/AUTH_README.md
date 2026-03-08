# SponsorFlow Authentication System

Complete authentication system built with Supabase Auth for SponsorFlow.

## Features

- Email/password authentication
- Google OAuth integration
- Password reset flow
- Organization creation during signup
- Session management with cookies
- Protected routes via middleware
- Server-side and client-side authentication utilities

## Setup Instructions

### 1. Install Dependencies

Dependencies are already installed in the project:
- `@supabase/supabase-js` - Supabase JavaScript client
- `@supabase/ssr` - Server-side rendering support for Supabase

### 2. Configure Environment Variables

Copy `.env.local.example` to `.env.local` and fill in your Supabase credentials:

```bash
cp .env.local.example .env.local
```

Add your Supabase project credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 3. Set Up Database Schema

You need to create the following tables in your Supabase database:

#### Organizations Table
```sql
CREATE TABLE organizations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their organization"
  ON organizations FOR SELECT
  USING (
    owner_id = auth.uid() OR
    id IN (
      SELECT organization_id FROM organization_members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Only owners can update their organization"
  ON organizations FOR UPDATE
  USING (owner_id = auth.uid());

CREATE POLICY "Users can create organizations"
  ON organizations FOR INSERT
  WITH CHECK (owner_id = auth.uid());
```

#### Organization Members Table
```sql
CREATE TABLE organization_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'member', 'viewer')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(organization_id, user_id)
);

-- Enable Row Level Security
ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their memberships"
  ON organization_members FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Organization owners can manage members"
  ON organization_members FOR ALL
  USING (
    organization_id IN (
      SELECT id FROM organizations WHERE owner_id = auth.uid()
    )
  );
```

#### Profiles Table
```sql
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  email TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);
```

### 4. Configure Google OAuth (Optional)

To enable Google OAuth:

1. Go to your Supabase project dashboard
2. Navigate to Authentication > Providers
3. Enable Google provider
4. Add your Google OAuth credentials (Client ID and Client Secret)
5. Add authorized redirect URLs:
   - `https://your-project-id.supabase.co/auth/v1/callback`
   - `http://localhost:3000/api/auth/callback` (for development)

## Project Structure

```
/sponsorflow
├── lib/
│   ├── supabase/
│   │   ├── client.ts          # Browser client
│   │   ├── server.ts          # Server client
│   │   └── middleware.ts      # Middleware utilities
│   └── auth/
│       └── utils.ts           # Auth helper functions
├── components/
│   └── auth/
│       ├── login-form.tsx     # Login form component
│       ├── signup-form.tsx    # Signup form component
│       └── password-reset-form.tsx  # Password reset component
├── app/
│   ├── (auth)/
│   │   ├── layout.tsx         # Auth layout (centered card)
│   │   ├── login/
│   │   │   └── page.tsx       # Login page
│   │   ├── signup/
│   │   │   └── page.tsx       # Signup page
│   │   └── reset-password/
│   │       └── page.tsx       # Password reset page
│   ├── dashboard/
│   │   └── page.tsx           # Protected dashboard
│   └── api/
│       └── auth/
│           └── callback/
│               └── route.ts   # OAuth callback handler
├── middleware.ts              # Route protection middleware
└── .env.local.example         # Environment variables template
```

## Usage Examples

### Client-Side Authentication

```typescript
import { createClient } from '@/lib/supabase/client'

// Sign up
const supabase = createClient()
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password123',
})

// Sign in
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password123',
})

// Sign out
await supabase.auth.signOut()
```

### Server-Side Authentication

```typescript
import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth/utils'

// Get current user
const user = await getCurrentUser()

// Get user's organization
const organization = await getCurrentOrganization()

// Check permissions
const canManageCampaigns = await checkUserPermission('manage_campaigns')
```

### Protecting Routes

Routes are automatically protected by the middleware. Configure protected paths in `middleware.ts`:

```typescript
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

## Authentication Flow

### Sign Up Flow
1. User fills out signup form with email, password, full name, and organization name
2. User account is created in Supabase Auth
3. Organization is created in the database
4. User is added as owner to organization_members
5. User profile is created
6. User is redirected to dashboard

### Sign In Flow
1. User enters email and password
2. Credentials are validated by Supabase
3. Session is created and stored in cookies
4. User is redirected to dashboard
5. Middleware validates session on each request

### OAuth Flow
1. User clicks "Sign in with Google"
2. User is redirected to Google OAuth
3. After approval, Google redirects to `/api/auth/callback`
4. Callback handler exchanges code for session
5. User is redirected to dashboard

### Password Reset Flow
1. User clicks "Forgot password?" on login page
2. User enters email on reset password page
3. Reset email is sent by Supabase
4. User clicks link in email
5. User is redirected to reset password form
6. User enters new password and submits

## API Reference

### Auth Utilities (`lib/auth/utils.ts`)

#### `getCurrentUser()`
Returns the currently authenticated user or null.

```typescript
const user = await getCurrentUser()
if (user) {
  console.log(user.email)
}
```

#### `getCurrentUserProfile()`
Returns the user's profile information.

```typescript
const profile = await getCurrentUserProfile()
console.log(profile?.full_name)
```

#### `getCurrentOrganization()`
Returns the user's organization with their role.

```typescript
const org = await getCurrentOrganization()
console.log(org?.name, org?.userRole)
```

#### `checkUserPermission(permission: string)`
Checks if the user has a specific permission.

```typescript
const canManage = await checkUserPermission('manage_campaigns')
```

#### `requireAuth()`
Throws an error if the user is not authenticated.

```typescript
const user = await requireAuth() // Throws if not authenticated
```

#### `requireOrganization()`
Throws an error if the user doesn't belong to an organization.

```typescript
const org = await requireOrganization() // Throws if no organization
```

## Security Considerations

1. **Row Level Security (RLS)**: All database tables have RLS enabled to ensure users can only access their own data
2. **Server-side validation**: All auth operations are validated on the server
3. **Secure cookies**: Sessions are stored in HTTP-only cookies
4. **Environment variables**: Sensitive keys are stored in environment variables
5. **Service role key**: Never exposed to the browser, only used server-side

## Development

Start the development server:

```bash
npm run dev
```

Visit:
- Login: http://localhost:3000/login
- Signup: http://localhost:3000/signup
- Dashboard: http://localhost:3000/dashboard

## Troubleshooting

### "Invalid authentication credentials"
- Check that your environment variables are set correctly
- Ensure `.env.local` exists and contains valid Supabase credentials

### "User already exists"
- The email is already registered
- Try signing in instead or use password reset

### OAuth redirect not working
- Verify redirect URLs are configured in Supabase dashboard
- Check that `NEXT_PUBLIC_SITE_URL` is set correctly

### Session not persisting
- Clear browser cookies
- Check middleware configuration
- Verify Supabase client is using cookie storage

## Next Steps

1. Set up email templates in Supabase dashboard
2. Configure email provider (SMTP) for production
3. Add email verification requirement
4. Implement role-based access control (RBAC)
5. Add multi-factor authentication (MFA)
6. Set up audit logging
7. Add organization invitations
8. Implement team management features

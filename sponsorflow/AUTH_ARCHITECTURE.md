# SponsorFlow Authentication Architecture

Visual guide to understanding the authentication system architecture.

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT BROWSER                          │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │ Login Page   │  │ Signup Page  │  │ Reset Page   │        │
│  │ /login       │  │ /signup      │  │ /reset-pwd   │        │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘        │
│         │                 │                 │                  │
│         └─────────────────┴─────────────────┘                  │
│                           │                                     │
│                  ┌────────▼────────┐                           │
│                  │ Auth Components │                           │
│                  │  (Client Side)  │                           │
│                  └────────┬────────┘                           │
│                           │                                     │
│                  ┌────────▼────────┐                           │
│                  │ Supabase Client │                           │
│                  │ (Browser Client)│                           │
│                  └────────┬────────┘                           │
└───────────────────────────┼─────────────────────────────────────┘
                            │
                            │ HTTPS
                            │
┌───────────────────────────▼─────────────────────────────────────┐
│                      NEXT.JS SERVER                             │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │                      MIDDLEWARE                          │  │
│  │  • Validates sessions on every request                  │  │
│  │  • Refreshes expired tokens                             │  │
│  │  • Redirects unauthenticated users                      │  │
│  │  • Manages cookies                                       │  │
│  └─────────────────────────────────────────────────────────┘  │
│                            │                                    │
│  ┌─────────────────────────▼───────────────────────────────┐  │
│  │               SERVER COMPONENTS                          │  │
│  │  • Dashboard pages                                       │  │
│  │  • Protected routes                                      │  │
│  │  • Uses Supabase Server Client                          │  │
│  └─────────────────────────────────────────────────────────┘  │
│                            │                                    │
│  ┌─────────────────────────▼───────────────────────────────┐  │
│  │                  AUTH UTILITIES                          │  │
│  │  • getCurrentUser()                                      │  │
│  │  • getCurrentOrganization()                              │  │
│  │  • checkUserPermission()                                 │  │
│  └─────────────────────────────────────────────────────────┘  │
│                            │                                    │
└────────────────────────────┼────────────────────────────────────┘
                             │
                             │ Secure API Calls
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                      SUPABASE BACKEND                           │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │                   SUPABASE AUTH                          │  │
│  │  • User authentication                                   │  │
│  │  • Session management                                    │  │
│  │  • OAuth providers                                       │  │
│  │  • Password reset                                        │  │
│  └─────────────────────────────────────────────────────────┘  │
│                            │                                    │
│  ┌─────────────────────────▼───────────────────────────────┐  │
│  │              POSTGRESQL DATABASE                         │  │
│  │                                                           │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │  │
│  │  │  auth.users  │  │organizations │  │   profiles   │  │  │
│  │  │  (managed by │  │   (custom)   │  │   (custom)   │  │  │
│  │  │   Supabase)  │  └──────────────┘  └──────────────┘  │  │
│  │  └──────────────┘          │                            │  │
│  │                    ┌───────▼────────┐                   │  │
│  │                    │ org_members    │                   │  │
│  │                    │   (custom)     │                   │  │
│  │                    └────────────────┘                   │  │
│  │                                                           │  │
│  │  ┌─────────────────────────────────────────────────┐   │  │
│  │  │         ROW LEVEL SECURITY (RLS)                 │   │  │
│  │  │  • Users can only see their own data            │   │  │
│  │  │  • Owners can manage their organization         │   │  │
│  │  │  • Automatic policy enforcement                 │   │  │
│  │  └─────────────────────────────────────────────────┘   │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Authentication Flow Diagrams

### Sign Up Flow

```
User                Client              Server              Supabase
 │                    │                   │                    │
 ├──Fill form────────►│                   │                    │
 │                    │                   │                    │
 │                    ├──Submit──────────►│                    │
 │                    │                   │                    │
 │                    │                   ├──Create user──────►│
 │                    │                   │                    │
 │                    │                   │◄──User created─────┤
 │                    │                   │                    │
 │                    │                   ├──Create org───────►│
 │                    │                   │                    │
 │                    │                   │◄──Org created──────┤
 │                    │                   │                    │
 │                    │                   ├──Create member────►│
 │                    │                   │                    │
 │                    │                   │◄──Member created───┤
 │                    │                   │                    │
 │                    │                   ├──Create profile───►│
 │                    │                   │                    │
 │                    │                   │◄──Profile created──┤
 │                    │                   │                    │
 │                    │◄──Redirect────────┤                    │
 │                    │  (to dashboard)   │                    │
 │◄──Dashboard────────┤                   │                    │
 │                    │                   │                    │
```

### Sign In Flow

```
User                Client              Middleware          Supabase
 │                    │                   │                    │
 ├──Enter creds──────►│                   │                    │
 │                    │                   │                    │
 │                    ├──Sign in─────────────────────────────►│
 │                    │                   │                    │
 │                    │◄──Session────────────────────────────┤
 │                    │  (cookies set)    │                    │
 │                    │                   │                    │
 │◄──Redirect─────────┤                   │                    │
 │  (to dashboard)    │                   │                    │
 │                    │                   │                    │
 ├──Request page─────►│                   │                    │
 │                    │                   │                    │
 │                    ├──Request─────────►│                    │
 │                    │  (with cookies)   │                    │
 │                    │                   │                    │
 │                    │                   ├──Verify session───►│
 │                    │                   │                    │
 │                    │                   │◄──Valid───────────┤
 │                    │                   │                    │
 │                    │◄──Allow──────────┤                    │
 │                    │                   │                    │
 │◄──Page content─────┤                   │                    │
 │                    │                   │                    │
```

### OAuth Flow (Google)

```
User              Browser            Server           Supabase         Google
 │                  │                  │                 │               │
 ├──Click Google───►│                  │                 │               │
 │                  │                  │                 │               │
 │                  ├──Request OAuth──────────────────►│               │
 │                  │                  │                 │               │
 │                  │                  │                 ├──Redirect────►│
 │                  │                  │                 │               │
 │◄─────────────────┴──────────────────┴─────────────────┴───Authorize──┤
 │                  Google OAuth Screen                                  │
 ├──Grant access──────────────────────────────────────────────────────►│
 │                  │                  │                 │               │
 │                  │                  │◄────────────────┴───Callback───┤
 │                  │                  │  (with code)    │               │
 │                  │                  │                 │               │
 │                  │                  ├──Exchange code─►│               │
 │                  │                  │                 │               │
 │                  │                  │◄──Session───────┤               │
 │                  │                  │  (cookies set)  │               │
 │                  │                  │                 │               │
 │                  │◄──Redirect───────┤                 │               │
 │                  │  (to dashboard)  │                 │               │
 │◄──Dashboard──────┤                  │                 │               │
 │                  │                  │                 │               │
```

### Password Reset Flow

```
User                Client              Server              Supabase
 │                    │                   │                    │
 ├──Click forgot pwd►│                   │                    │
 │                    │                   │                    │
 ├──Enter email──────►│                   │                    │
 │                    │                   │                    │
 │                    ├──Request reset────────────────────────►│
 │                    │                   │                    │
 │                    │                   │                    ├──Send email
 │                    │                   │                    │  (to user)
 │                    │◄──Success─────────────────────────────┤
 │                    │                   │                    │
 │◄──Check email──────┤                   │                    │
 │                    │                   │                    │
 ├──Click link in────────────────────────────────────────────►│
 │  email             │                   │                    │
 │                    │                   │                    │
 │◄──Reset form───────────────────────────────────────────────┤
 │                    │                   │                    │
 ├──New password─────────────────────────────────────────────►│
 │                    │                   │                    │
 │◄──Success──────────────────────────────────────────────────┤
 │                    │                   │                    │
```

## Request Flow with Middleware

```
1. Browser Request
   │
   ├──► GET /dashboard
        │
        └──► cookies: { session-token }

2. Next.js Middleware (middleware.ts)
   │
   ├──► Extract session from cookies
   │
   ├──► Call Supabase: getUser()
   │
   ├──► If valid session:
   │    └──► Allow request to continue
   │
   └──► If invalid session:
        └──► Redirect to /login

3. Server Component
   │
   ├──► getCurrentUser()
   │    └──► Uses server Supabase client
   │         └──► Reads from cookies
   │
   ├──► getCurrentOrganization()
   │    └──► Queries database with RLS
   │
   └──► Render page with user data

4. Response
   │
   └──► HTML sent to browser
        └──► With updated cookies (if refreshed)
```

## Security Layers

```
┌─────────────────────────────────────────────────────────┐
│ Layer 7: Application Logic                             │
│  • Permission checks                                    │
│  • Business rules                                       │
└─────────────────────────────────────────────────────────┘
                         ▲
┌─────────────────────────────────────────────────────────┐
│ Layer 6: Next.js Middleware                             │
│  • Route protection                                     │
│  • Session validation                                   │
└─────────────────────────────────────────────────────────┘
                         ▲
┌─────────────────────────────────────────────────────────┐
│ Layer 5: Server Components                              │
│  • Server-side rendering                                │
│  • Protected data fetching                              │
└─────────────────────────────────────────────────────────┘
                         ▲
┌─────────────────────────────────────────────────────────┐
│ Layer 4: Supabase Client                                │
│  • API authentication                                   │
│  • Token management                                     │
└─────────────────────────────────────────────────────────┘
                         ▲
┌─────────────────────────────────────────────────────────┐
│ Layer 3: Supabase Auth                                  │
│  • User authentication                                  │
│  • Session management                                   │
└─────────────────────────────────────────────────────────┘
                         ▲
┌─────────────────────────────────────────────────────────┐
│ Layer 2: Row Level Security (RLS)                       │
│  • Database-level access control                        │
│  • Automatic policy enforcement                         │
└─────────────────────────────────────────────────────────┘
                         ▲
┌─────────────────────────────────────────────────────────┐
│ Layer 1: PostgreSQL                                     │
│  • Data storage                                         │
│  • Transaction integrity                                │
└─────────────────────────────────────────────────────────┘
```

## Data Flow

### User Creation

```
Signup Form
    │
    ├──► Create Auth User (Supabase Auth)
    │     └──► Returns: user_id
    │
    ├──► Create Organization
    │     ├──► Table: organizations
    │     ├──► Fields: { name, owner_id }
    │     └──► Returns: org_id
    │
    ├──► Create Membership
    │     ├──► Table: organization_members
    │     ├──► Fields: { org_id, user_id, role: 'owner' }
    │     └──► Returns: membership_id
    │
    └──► Create Profile
          ├──► Table: profiles
          ├──► Fields: { id, full_name, email }
          └──► Returns: profile

Success: User logged in with organization
```

### Session Management

```
Login Request
    │
    ├──► Supabase Auth: signInWithPassword()
    │     └──► Returns: { access_token, refresh_token }
    │
    ├──► Set Cookies
    │     ├──► HTTP-only
    │     ├──► Secure (in production)
    │     └──► SameSite: Lax
    │
    └──► Redirect to Dashboard

Subsequent Requests
    │
    ├──► Middleware extracts cookies
    │
    ├──► Supabase: getUser(access_token)
    │
    ├──► If expired:
    │     └──► Use refresh_token to get new access_token
    │
    └──► Update cookies with new tokens
```

## File Organization

```
/sponsorflow
│
├── Middleware Layer
│   └── middleware.ts
│       └── Intercepts all requests
│
├── Supabase Clients
│   ├── lib/supabase/client.ts (Browser)
│   ├── lib/supabase/server.ts (Server)
│   └── lib/supabase/middleware.ts (Edge)
│
├── Auth Utilities
│   └── lib/auth/utils.ts
│       ├── getCurrentUser()
│       ├── getCurrentOrganization()
│       └── checkUserPermission()
│
├── UI Components (Client-side)
│   ├── components/auth/login-form.tsx
│   ├── components/auth/signup-form.tsx
│   └── components/auth/password-reset-form.tsx
│
├── Pages (Server-side)
│   ├── app/(auth)/login/page.tsx
│   ├── app/(auth)/signup/page.tsx
│   └── app/(auth)/reset-password/page.tsx
│
├── Protected Routes
│   └── app/dashboard/page.tsx
│       └── Uses getCurrentUser()
│
└── API Routes
    └── app/api/auth/callback/route.ts
        └── Handles OAuth callbacks
```

## Key Concepts

### Server vs Client Components

```
Server Components (app/)
├── Can use server-only code
├── Access to server Supabase client
├── Can't use hooks or browser APIs
└── Rendered on server

Client Components (components/)
├── Use "use client" directive
├── Access to browser Supabase client
├── Can use hooks and state
└── Rendered on client
```

### Cookie Management

```
Browser                    Server                    Supabase
   │                         │                          │
   ├──Request with cookies──►│                          │
   │                         │                          │
   │                         ├──Extract session────────►│
   │                         │                          │
   │                         │◄──Validate session───────┤
   │                         │                          │
   │                         ├──Refresh if needed──────►│
   │                         │                          │
   │                         │◄──New tokens─────────────┤
   │                         │                          │
   │◄──Response with updated │                          │
   │   cookies               │                          │
```

### RLS Policy Example

```sql
-- Organization Members Policy
CREATE POLICY "Users can view their memberships"
  ON organization_members FOR SELECT
  USING (
    -- User can see their own membership
    user_id = auth.uid()
  );

-- This policy is automatically enforced for ALL queries
-- No way to bypass it from application code
```

## Development Workflow

```
1. Local Development
   ├── npm run dev
   ├── .env.local (local Supabase)
   └── Hot reload enabled

2. Testing
   ├── Manual testing in browser
   ├── Check cookies in DevTools
   └── Verify RLS in Supabase dashboard

3. Deployment
   ├── Set production env vars
   ├── Deploy to Vercel/etc
   └── Point to production Supabase
```

---

This architecture provides:
- **Security**: Multiple layers of protection
- **Scalability**: Designed for growth
- **Maintainability**: Clear separation of concerns
- **Developer Experience**: Type-safe and well-documented

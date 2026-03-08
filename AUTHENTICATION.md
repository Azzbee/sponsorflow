# Authentication System Documentation

Complete reference for the SponsorFlow authentication system.

## Architecture Overview

### Authentication Flow

```
User Action → Client Component → Supabase Client → Supabase Auth
                    ↓
              Auth Provider (Context)
                    ↓
              Protected Routes (Middleware)
                    ↓
              API Routes (Server)
                    ↓
              Database (RLS)
```

## Core Components

### 1. Supabase Clients

#### Browser Client (`lib/supabase/client.ts`)
- Used in client components
- Automatic session management
- Singleton pattern for performance

```typescript
import { supabase } from '@/lib/supabase/client'

// Get current user
const { data: { user } } = await supabase.auth.getUser()

// Sign in
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password',
})
```

#### Server Client (`lib/supabase/server.ts`)
- Used in server components, API routes, server actions
- Cookie-based session management
- Async initialization required

```typescript
import { createServerSupabaseClient } from '@/lib/supabase/server'

export async function ServerComponent() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  // ...
}
```

#### Admin Client (`lib/supabase/server.ts`)
- Service role access (bypasses RLS)
- Use with extreme caution
- Only for privileged operations

```typescript
import { createAdminClient } from '@/lib/supabase/server'

const supabase = await createAdminClient()
// Can perform any operation
```

### 2. Authentication Providers

#### Auth Provider (`app/providers/auth-provider.tsx`)

Manages global authentication state.

```typescript
'use client'

import { useAuth } from '@/hooks/useAuth'

function MyComponent() {
  const { user, authUser, loading, signOut, refreshUser } = useAuth()

  if (loading) return <div>Loading...</div>
  if (!user) return <div>Not authenticated</div>

  return (
    <div>
      <p>Welcome, {user.full_name}</p>
      <button onClick={signOut}>Sign Out</button>
    </div>
  )
}
```

#### Organization Provider (`app/providers/organization-provider.tsx`)

Manages current organization context.

```typescript
'use client'

import { useOrganization } from '@/hooks/useOrganization'

function MyComponent() {
  const {
    currentOrganization,
    organizations,
    switchOrganization,
  } = useOrganization()

  return (
    <select
      value={currentOrganization?.id}
      onChange={(e) => switchOrganization(e.target.value)}
    >
      {organizations.map((org) => (
        <option key={org.organization.id} value={org.organization.id}>
          {org.organization.name}
        </option>
      ))}
    </select>
  )
}
```

### 3. Route Protection

#### Middleware (`middleware.ts`)

Protects routes at the edge.

```typescript
// Automatically protects these routes:
// - /dashboard/*
// - /settings/*
// - Any route not in publicRoutes array

// Automatically redirects authenticated users:
// - /auth/login → /dashboard
// - /auth/signup → /dashboard
```

#### Auth Guard Component (`components/auth/auth-guard.tsx`)

Client-side route protection.

```typescript
import { AuthGuard } from '@/components/auth/auth-guard'

function ProtectedPage() {
  return (
    <AuthGuard>
      <div>This content is protected</div>
    </AuthGuard>
  )
}
```

## Authentication Methods

### Email/Password

#### Sign Up

```typescript
import { signUp } from '@/lib/supabase/auth-helpers'

const result = await signUp({
  email: 'user@example.com',
  password: 'SecurePassword123!',
  fullName: 'John Doe',
  organizationName: 'Acme Corp',
  organizationType: 'bde',
})

if (result.success) {
  // Redirect to verification page
} else {
  console.error(result.error)
}
```

#### Sign In

```typescript
import { signIn } from '@/lib/supabase/auth-helpers'

const result = await signIn({
  email: 'user@example.com',
  password: 'SecurePassword123!',
})

if (result.success) {
  // Redirect to dashboard
} else {
  console.error(result.error)
}
```

#### Sign Out

```typescript
import { signOut } from '@/lib/supabase/auth-helpers'

const result = await signOut()
// User is signed out and redirected
```

### OAuth (Google)

```typescript
import { signInWithGoogle } from '@/lib/supabase/auth-helpers'

const result = await signInWithGoogle()
// User is redirected to Google consent screen
// After approval, redirected to /auth/callback
// Then to /dashboard or /onboarding
```

### Password Reset

#### Request Reset

```typescript
import { requestPasswordReset } from '@/lib/supabase/auth-helpers'

const result = await requestPasswordReset('user@example.com')

if (result.success) {
  // Email sent with reset link
} else {
  console.error(result.error)
}
```

#### Update Password

```typescript
import { updatePassword } from '@/lib/supabase/auth-helpers'

const result = await updatePassword('NewSecurePassword123!')

if (result.success) {
  // Password updated
} else {
  console.error(result.error)
}
```

## Session Management

### Auto Refresh

Sessions are automatically refreshed by:
1. Middleware on every request
2. Auth provider on auth state changes
3. `useSession` hook when expiring soon

### Manual Refresh

```typescript
import { useSession } from '@/hooks/useSession'

function MyComponent() {
  const { session, refreshSession } = useSession()

  const handleRefresh = async () => {
    const success = await refreshSession()
    if (success) {
      console.log('Session refreshed')
    }
  }

  return <button onClick={handleRefresh}>Refresh Session</button>
}
```

### Session Expiry

```typescript
import { useSession } from '@/hooks/useSession'

function SessionMonitor() {
  const { expiresAt, timeUntilExpiry, isExpiringSoon } = useSession()

  if (isExpiringSoon) {
    return <div>Session expiring soon! Please save your work.</div>
  }

  return <div>Session expires at: {expiresAt?.toLocaleString()}</div>
}
```

## User Management

### Get Current User (Server)

```typescript
import { getCurrentUser } from '@/lib/supabase/auth-helpers'

export async function ServerComponent() {
  const user = await getCurrentUser()

  if (!user) {
    // Not authenticated
    return null
  }

  return <div>Welcome, {user.full_name}</div>
}
```

### Get Current User (Client)

```typescript
import { useUser } from '@/hooks/useUser'

function ClientComponent() {
  const { user, isAuthenticated, isLoading } = useUser()

  if (isLoading) return <div>Loading...</div>
  if (!isAuthenticated) return <div>Please sign in</div>

  return <div>Welcome, {user.full_name}</div>
}
```

### Update User Profile

```typescript
import { updateUserProfile } from '@/lib/supabase/auth-helpers'

const result = await updateUserProfile(userId, {
  full_name: 'Jane Doe',
  phone: '+1234567890',
  position: 'Marketing Manager',
})

if (result.success) {
  // Profile updated
} else {
  console.error(result.error)
}
```

## API Routes

### Protected API Route

```typescript
// app/api/protected/route.ts
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const supabase = await createServerSupabaseClient()

  // Check authentication
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Get user profile
  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('auth_id', user.id)
    .single()

  return NextResponse.json({ user: profile })
}
```

### Public API Route

```typescript
// app/api/public/route.ts
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  // No authentication required
  return NextResponse.json({ message: 'Public data' })
}
```

## Database Access

### With RLS (Recommended)

```typescript
import { createServerSupabaseClient } from '@/lib/supabase/server'

export async function getMyOrganizations() {
  const supabase = await createServerSupabaseClient()

  // RLS automatically filters to user's organizations
  const { data, error } = await supabase
    .from('organizations')
    .select('*')

  return data
}
```

### Without RLS (Admin)

```typescript
import { createAdminClient } from '@/lib/supabase/server'

export async function getAllUsers() {
  const supabase = await createAdminClient()

  // Bypasses RLS - use carefully!
  const { data, error } = await supabase
    .from('users')
    .select('*')

  return data
}
```

## Security Best Practices

### 1. Never Expose Service Role Key

```typescript
// ❌ BAD - Never do this
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY // Exposed to client!
)

// ✅ GOOD - Use server client
const supabase = await createServerSupabaseClient()
```

### 2. Validate Input

```typescript
import { z } from 'zod'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})

const result = schema.safeParse(input)
if (!result.success) {
  return { error: 'Invalid input' }
}
```

### 3. Use RLS Policies

```sql
-- Users can only see their own data
CREATE POLICY "users_select_own"
  ON users FOR SELECT
  USING (auth.uid() = auth_id);
```

### 4. Sanitize User Input

```typescript
// Use parameterized queries (Supabase does this automatically)
const { data } = await supabase
  .from('users')
  .select('*')
  .eq('email', userInput) // Safe - parameterized
```

### 5. Rate Limit Sensitive Operations

```typescript
// TODO: Implement rate limiting middleware
// For now, Supabase has built-in rate limiting
```

## Error Handling

### Client-Side

```typescript
import { signIn } from '@/lib/supabase/auth-helpers'
import { toast } from 'sonner'

try {
  const result = await signIn({ email, password })

  if (result.success) {
    toast.success('Signed in successfully')
    router.push('/dashboard')
  } else {
    toast.error(result.error || 'Failed to sign in')
  }
} catch (error) {
  toast.error('An unexpected error occurred')
  console.error(error)
}
```

### Server-Side

```typescript
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient()
    const body = await request.json()

    // Validate input
    if (!body.email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      )
    }

    // Process request
    const { data, error } = await supabase.from('users').insert(body)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
```

## Testing

### Test Authentication Flow

```bash
# 1. Sign up
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!",
    "fullName": "Test User",
    "organizationName": "Test Org",
    "organizationType": "other"
  }'

# 2. Check session
curl http://localhost:3000/api/auth/session \
  -H "Cookie: sb-access-token=..."

# 3. Sign out
curl -X POST http://localhost:3000/api/auth/logout \
  -H "Cookie: sb-access-token=..."
```

## Debugging

### Enable Debug Logging

```typescript
// lib/supabase/client.ts
const client = createBrowserClient<Database>(
  supabaseUrl,
  supabaseAnonKey,
  {
    auth: {
      debug: true, // Enable auth debug logs
    },
  }
)
```

### Check Session in Browser

```javascript
// In browser console
const { data } = await supabase.auth.getSession()
console.log(data.session)
```

### Verify RLS Policies

```sql
-- In Supabase SQL Editor
SELECT * FROM organizations; -- Should only show user's orgs
```

## Common Issues

### Issue: "User already registered"
**Solution**: Check Supabase Auth → Users, delete test user

### Issue: "Invalid JWT"
**Solution**: Check environment variables, restart dev server

### Issue: Session not persisting
**Solution**: Check cookies are enabled, verify middleware config

### Issue: RLS blocking queries
**Solution**: Verify RLS policies, check user permissions

### Issue: Email not sending
**Solution**: Check email templates, verify SMTP settings

## References

- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Next.js Middleware](https://nextjs.org/docs/app/building-your-application/routing/middleware)
- [React Context](https://react.dev/reference/react/useContext)

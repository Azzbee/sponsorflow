# SponsorFlow Authentication - Quick Start Checklist

Use this checklist to get authentication up and running quickly.

## Setup Checklist

### 1. Supabase Project Setup
- [ ] Create Supabase account at https://supabase.com
- [ ] Create new project (name: `sponsorflow`)
- [ ] Wait for project provisioning (~2 minutes)
- [ ] Copy Project URL from Settings > API
- [ ] Copy `anon` key from Settings > API
- [ ] Copy `service_role` key from Settings > API (click "Reveal")

### 2. Environment Configuration
- [ ] Copy `.env.local.example` to `.env.local`
- [ ] Paste `NEXT_PUBLIC_SUPABASE_URL` in `.env.local`
- [ ] Paste `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`
- [ ] Paste `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`
- [ ] Set `NEXT_PUBLIC_SITE_URL=http://localhost:3000`

### 3. Database Setup
- [ ] Open Supabase SQL Editor
- [ ] Create new query
- [ ] Copy contents of `supabase/migrations/002_auth_schema.sql`
- [ ] Run the migration (Cmd/Ctrl + Enter)
- [ ] Verify tables created in Table Editor:
  - [ ] `organizations`
  - [ ] `organization_members`
  - [ ] `profiles`
- [ ] Check RLS is enabled on all tables (shield icon)

### 4. Install Dependencies
- [ ] Run `npm install`
- [ ] Verify Supabase packages installed:
  - [ ] `@supabase/supabase-js`
  - [ ] `@supabase/ssr`

### 5. Start Development Server
- [ ] Run `npm run dev`
- [ ] Open http://localhost:3000
- [ ] Should redirect to http://localhost:3000/login

### 6. Test Authentication

#### Test Signup
- [ ] Go to http://localhost:3000/signup
- [ ] Fill in all fields:
  - [ ] Full name
  - [ ] Email (use a real email for password reset testing)
  - [ ] Password (min 6 characters)
  - [ ] Organization name
- [ ] Click "Create account"
- [ ] Should redirect to dashboard
- [ ] Verify user info displays correctly

#### Test Dashboard Access
- [ ] While logged in, visit http://localhost:3000/dashboard
- [ ] Should see dashboard with user info
- [ ] Should see organization name
- [ ] Should see user role (owner)

#### Test Sign Out
- [ ] Click "Sign out" button
- [ ] Should redirect to login page
- [ ] Try accessing http://localhost:3000/dashboard
- [ ] Should redirect to login

#### Test Sign In
- [ ] Go to http://localhost:3000/login
- [ ] Enter email and password from signup
- [ ] Click "Sign in"
- [ ] Should redirect to dashboard

#### Test Password Reset
- [ ] Sign out
- [ ] Go to http://localhost:3000/login
- [ ] Click "Forgot password?"
- [ ] Enter your email
- [ ] Click "Send reset link"
- [ ] Check email inbox for reset link
- [ ] Click link in email
- [ ] Enter new password
- [ ] Sign in with new password

#### Test Protected Routes
- [ ] Sign out
- [ ] Try to visit http://localhost:3000/dashboard
- [ ] Should redirect to login
- [ ] Sign in
- [ ] Visit http://localhost:3000/login
- [ ] Should redirect to dashboard (already authenticated)

### 7. Verify Database

In Supabase Table Editor:

#### Check Organizations Table
- [ ] Open `organizations` table
- [ ] Should see one row with your organization
- [ ] Verify `owner_id` matches your user ID

#### Check Organization Members Table
- [ ] Open `organization_members` table
- [ ] Should see one row
- [ ] Verify `role` is "owner"
- [ ] Verify `organization_id` matches your org

#### Check Profiles Table
- [ ] Open `profiles` table
- [ ] Should see one row with your profile
- [ ] Verify `full_name` is correct
- [ ] Verify `email` is correct

### 8. Optional: Google OAuth Setup

#### Get Google Credentials
- [ ] Go to https://console.cloud.google.com
- [ ] Create new project or select existing
- [ ] Enable Google+ API
- [ ] Go to Credentials
- [ ] Create OAuth 2.0 Client ID
- [ ] Add authorized redirect URI:
  ```
  https://your-project-id.supabase.co/auth/v1/callback
  ```
- [ ] Copy Client ID
- [ ] Copy Client Secret

#### Configure in Supabase
- [ ] Go to Authentication > Providers in Supabase
- [ ] Find "Google" and enable it
- [ ] Paste Client ID
- [ ] Paste Client Secret
- [ ] Save

#### Test Google OAuth
- [ ] Go to http://localhost:3000/login
- [ ] Click "Sign in with Google"
- [ ] Select Google account
- [ ] Grant permissions
- [ ] Should redirect to dashboard
- [ ] Verify profile created in Supabase

## Troubleshooting Checklist

### If signup fails:
- [ ] Check browser console for errors
- [ ] Verify all environment variables are set
- [ ] Check Supabase logs (Authentication > Logs)
- [ ] Verify database migration ran successfully
- [ ] Check RLS policies are enabled

### If login fails:
- [ ] Verify correct email and password
- [ ] Check Supabase Auth logs
- [ ] Clear browser cookies
- [ ] Try password reset

### If redirects don't work:
- [ ] Check middleware.ts is in project root
- [ ] Verify middleware config is correct
- [ ] Clear Next.js cache (`.next` folder)
- [ ] Restart development server

### If session doesn't persist:
- [ ] Check browser cookies are enabled
- [ ] Verify cookies are being set (DevTools > Application)
- [ ] Check middleware is running
- [ ] Verify Supabase client config

### If OAuth fails:
- [ ] Verify redirect URI is correct
- [ ] Check Google Cloud Console credentials
- [ ] Verify provider is enabled in Supabase
- [ ] Check OAuth callback route exists

## Production Deployment Checklist

### Before Deploy
- [ ] Create production Supabase project
- [ ] Run migrations on production database
- [ ] Set production environment variables
- [ ] Configure production OAuth redirect URLs
- [ ] Set up custom SMTP for emails
- [ ] Enable email verification (optional)
- [ ] Test signup flow in production
- [ ] Test login flow in production
- [ ] Test OAuth flow in production

### After Deploy
- [ ] Verify all environment variables are set
- [ ] Test authentication flows
- [ ] Check error tracking is working
- [ ] Verify RLS policies are active
- [ ] Test session persistence
- [ ] Monitor authentication logs
- [ ] Set up alerts for auth failures

## Documentation Reference

Quick links to detailed docs:

- **Full Setup Guide**: `SETUP_GUIDE.md`
- **Architecture Diagram**: `AUTH_ARCHITECTURE.md`
- **API Reference**: `AUTH_README.md`
- **Implementation Summary**: `AUTH_IMPLEMENTATION_SUMMARY.md`

## Common Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint

# Check TypeScript errors
npx tsc --noEmit
```

## File Locations

```
Environment:     .env.local
Migrations:      supabase/migrations/002_auth_schema.sql
Middleware:      middleware.ts
Auth Utils:      lib/auth/utils.ts
Supabase Client: lib/supabase/client.ts
Login Page:      app/(auth)/login/page.tsx
Signup Page:     app/(auth)/signup/page.tsx
Dashboard:       app/dashboard/page.tsx
```

## Quick Test Script

Run these commands in browser console to verify setup:

```javascript
// Check if Supabase client is working
const { createClient } = await import('/lib/supabase/client')
const supabase = createClient()
console.log('Supabase client:', supabase)

// Check current session
const { data } = await supabase.auth.getSession()
console.log('Current session:', data)

// Check environment variables
console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL)
```

## Success Criteria

You've successfully set up authentication when:

- [x] Can create new account
- [x] Account appears in Supabase Auth users
- [x] Organization is created in database
- [x] Can sign in with credentials
- [x] Can access protected dashboard
- [x] Redirected to login when not authenticated
- [x] Can sign out successfully
- [x] Session persists across page reloads
- [x] Password reset email is received
- [x] Can reset password successfully

## Next Steps After Setup

1. **Customize UI**: Edit auth components to match your brand
2. **Add Email Verification**: Enable in Supabase settings
3. **Set Up Production**: Create production Supabase project
4. **Add More Providers**: GitHub, Microsoft, etc.
5. **Implement Features**: User profile, settings, team management
6. **Add Monitoring**: Set up error tracking and analytics
7. **Security Review**: Audit RLS policies and permissions

---

**Need Help?**
- Check `AUTH_README.md` for detailed documentation
- Review `SETUP_GUIDE.md` for step-by-step instructions
- Look at `AUTH_ARCHITECTURE.md` for system overview
- Check Supabase docs: https://supabase.com/docs

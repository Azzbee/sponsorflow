# SponsorFlow - Quick Start Guide

Get up and running in 10 minutes!

## Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier)

## 1. Install Dependencies (1 min)

```bash
npm install
```

## 2. Create Supabase Project (2 mins)

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard)
2. Click "New Project"
3. Enter project details and click "Create new project"
4. Wait for initialization (~2 mins)

## 3. Set Up Environment Variables (1 min)

1. Copy the example file:
```bash
cp .env.local.example .env.local
```

2. In Supabase, go to **Settings** → **API**

3. Copy these values to `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=<Your Project URL>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<Your anon public key>
SUPABASE_SERVICE_ROLE_KEY=<Your service_role key>
```

## 4. Run Database Migration (2 mins)

1. In Supabase dashboard, go to **SQL Editor**
2. Click "New Query"
3. Copy the entire contents of `/supabase/migrations/00001_auth_setup.sql`
4. Paste and click "Run" (or press Cmd/Ctrl + Enter)
5. You should see "Success. No rows returned"

## 5. Configure Email Settings (1 min)

1. In Supabase, go to **Authentication** → **Providers**
2. Ensure **Email** is enabled
3. For production, configure custom SMTP in **Project Settings** → **Auth**
4. For development, Supabase's built-in email works fine

## 6. Set Auth URLs (1 min)

1. Go to **Authentication** → **URL Configuration**
2. Set **Site URL**: `http://localhost:3000`
3. Add **Redirect URLs**:
   - `http://localhost:3000/auth/callback`
   - `http://localhost:3000/auth/reset-password`

## 7. Start Development Server (1 min)

```bash
npm run dev
```

## 8. Test It Out! (1 min)

1. Open [http://localhost:3000](http://localhost:3000)
2. Click "Get Started" or "Sign Up"
3. Create an account:
   - Enter your email
   - Create a password (min 8 chars, 1 uppercase, 1 number)
   - Enter your name
   - Enter organization details
4. Check your email for verification link
5. Click the link to verify
6. You're in! 🎉

## What You Can Do Now

### Authentication Features
- ✅ Sign up with email/password
- ✅ Verify email
- ✅ Sign in
- ✅ Reset password
- ✅ View dashboard
- ✅ Sign out

### Next Steps

**To add Google OAuth:**
1. See [SETUP.md](SETUP.md) → "Configure Google OAuth"

**To customize:**
- Edit pages in `app/(auth)/`
- Modify components in `components/auth/`
- Update styles in `app/globals.css`

**To add features:**
- Create new protected pages in `app/`
- Add API routes in `app/api/`
- Build components in `components/`

## Common Issues

### "Invalid JWT" error
- Check `.env.local` has correct values
- Restart dev server: stop with Ctrl+C, then `npm run dev`

### Email not received
- Check spam folder
- View logs in Supabase: **Authentication** → **Logs**
- For production, set up custom SMTP

### Can't access dashboard
- Verify email first (check inbox)
- Clear browser cookies and try again
- Check middleware is working (it should be!)

### Database errors
- Ensure migration ran successfully
- Check Supabase logs: **Database** → **Logs**
- Verify RLS is enabled (it should be!)

## Project Structure

```
app/
├── (auth)/              ← Authentication pages
├── api/auth/            ← Auth API routes
├── dashboard/           ← Protected dashboard
├── onboarding/          ← New user setup
└── providers/           ← Global state

components/
├── auth/                ← Login, signup forms
├── onboarding/          ← Wizard components
└── ui/                  ← Reusable UI

lib/supabase/            ← Supabase clients & helpers
hooks/                   ← Custom React hooks
middleware.ts            ← Route protection
```

## Key Files

- **Environment**: `.env.local`
- **Database**: `supabase/migrations/00001_auth_setup.sql`
- **Routes**: `middleware.ts`
- **Auth Logic**: `lib/supabase/auth-helpers.ts`
- **Types**: `lib/supabase/types.ts`

## Useful Commands

```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run type-check   # Check TypeScript
npm run lint         # Lint code
```

## Documentation

- **[README.md](README.md)** - Project overview
- **[SETUP.md](SETUP.md)** - Detailed setup guide
- **[AUTHENTICATION.md](AUTHENTICATION.md)** - Auth system reference
- **[IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md)** - What was built

## Support

If you run into issues:

1. Check the error message in browser console
2. Check Supabase logs in dashboard
3. Verify environment variables
4. Restart dev server
5. Clear browser cache/cookies

## You're Ready!

The authentication system is fully functional. Start building your CRM features:

1. **Companies** - Track sponsor companies
2. **Contacts** - Manage sponsor contacts
3. **Deals** - Track sponsorship deals
4. **Activities** - Log interactions
5. **Dashboard** - Analytics and insights

Happy coding! 🚀

# SponsorFlow Setup Guide

Complete step-by-step guide to get SponsorFlow up and running.

## Prerequisites

- Node.js 18+ and npm
- A Supabase account (free tier works)
- Git

## Step 1: Clone and Install

```bash
cd SponsorFlow
npm install
```

## Step 2: Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Choose organization and fill in project details:
   - **Name**: SponsorFlow
   - **Database Password**: Choose a strong password (save it!)
   - **Region**: Select closest to your users
4. Wait for project to be created (~2 minutes)

## Step 3: Get Supabase Credentials

1. In your Supabase project dashboard, go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (under Project URL)
   - **anon/public key** (under Project API keys)
3. Go to **Settings** → **API** → **Service Role Key**
4. Copy the **service_role** key (keep this secret!)

## Step 4: Configure Environment Variables

1. Copy the example environment file:
```bash
cp .env.local.example .env.local
```

2. Edit `.env.local` and add your Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc.........................
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc.........................
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Step 5: Set Up Database Schema

1. In Supabase dashboard, go to **SQL Editor**
2. Click **New Query**
3. Copy the contents of `/supabase/migrations/00001_auth_setup.sql`
4. Paste into the SQL editor
5. Click **Run** or press `Cmd/Ctrl + Enter`
6. Verify success (you should see "Success. No rows returned")

## Step 6: Configure Authentication Settings

### Email Authentication

1. In Supabase dashboard, go to **Authentication** → **Providers**
2. Ensure **Email** is enabled
3. Configure email templates:
   - Go to **Authentication** → **Email Templates**
   - Customize templates for:
     - Confirm signup
     - Reset password
     - Magic Link

### Google OAuth (Optional)

1. Create a Google Cloud Project:
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Create a new project
   - Enable Google+ API

2. Create OAuth credentials:
   - Go to **APIs & Services** → **Credentials**
   - Click **Create Credentials** → **OAuth client ID**
   - Application type: **Web application**
   - Authorized redirect URIs: `https://xxxxxxxxxxxxx.supabase.co/auth/v1/callback`
   - Copy **Client ID** and **Client Secret**

3. Configure in Supabase:
   - Go to **Authentication** → **Providers**
   - Enable **Google**
   - Paste Client ID and Client Secret
   - Save

### Email Settings

1. For production, configure a custom SMTP server:
   - Go to **Project Settings** → **Auth**
   - Enable custom SMTP
   - Add your SMTP credentials

2. For development, Supabase's built-in email works but has limits

## Step 7: Configure URL Settings

1. In Supabase dashboard, go to **Authentication** → **URL Configuration**
2. Set **Site URL**: `http://localhost:3000` (development) or your production URL
3. Add **Redirect URLs**:
   - `http://localhost:3000/auth/callback`
   - `http://localhost:3000/auth/reset-password`
   - Add your production URLs when deploying

## Step 8: Start Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Step 9: Test Authentication

1. **Sign Up**:
   - Go to `/auth/signup`
   - Fill in the form
   - Check email for verification link
   - Click verification link

2. **Sign In**:
   - Go to `/auth/login`
   - Enter credentials
   - Should redirect to dashboard

3. **Password Reset**:
   - Go to `/auth/forgot-password`
   - Enter email
   - Check email for reset link
   - Create new password

## Troubleshooting

### "Invalid JWT" Error

- Check that environment variables are correct
- Restart development server after changing `.env.local`
- Verify Supabase project URL and keys

### Email Not Received

- Check spam folder
- For development, check Supabase logs: **Authentication** → **Logs**
- Verify email templates are enabled
- For custom SMTP, verify credentials

### "User already registered" Error

- User might exist but not verified
- Check **Authentication** → **Users** in Supabase
- Delete test users if needed

### Google OAuth Not Working

- Verify redirect URL is correct
- Check Client ID and Secret
- Ensure Google+ API is enabled
- Check browser console for errors

### Database Connection Error

- Verify database password is correct
- Check if database is paused (free tier)
- Verify network connection

### Session Not Persisting

- Clear browser cookies
- Check middleware configuration
- Verify cookie settings in browser

## Production Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Update Supabase Settings

1. Add production URL to **URL Configuration**
2. Add production redirect URLs
3. Configure custom domain for emails
4. Enable RLS policies (already done)

### Security Checklist

- [ ] Change all default passwords
- [ ] Enable RLS on all tables
- [ ] Configure custom SMTP
- [ ] Set up rate limiting
- [ ] Enable 2FA for Supabase account
- [ ] Monitor authentication logs
- [ ] Set up error tracking (Sentry)
- [ ] Configure CORS properly

## Database Backup

Set up automatic backups:

1. Go to **Database** → **Backups**
2. Enable automatic backups
3. Set retention period
4. Consider Point-in-Time Recovery (PITR) for production

## Monitoring

1. **Authentication Logs**:
   - **Authentication** → **Logs**
   - Monitor failed attempts
   - Check for suspicious activity

2. **Database Logs**:
   - **Database** → **Logs**
   - Monitor slow queries
   - Check for errors

3. **API Logs**:
   - **Logs** (main navigation)
   - Monitor API usage
   - Check rate limits

## Next Steps

1. **Complete Database Schema**:
   - Add companies, contacts, deals tables
   - Set up relationships
   - Add indexes

2. **Build Features**:
   - Deal management
   - Contact management
   - Activity tracking
   - Email integration

3. **Add Security**:
   - Rate limiting
   - Input sanitization
   - Audit logging
   - CSRF tokens

4. **Optimize**:
   - Add caching
   - Optimize queries
   - Add monitoring
   - Set up CDN

## Support

- [Supabase Documentation](https://supabase.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com)

## Common Commands

```bash
# Development
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Type check
npm run type-check

# Lint code
npm run lint
```

## Project Structure Reference

```
app/
├── (auth)/          # Authentication pages
├── api/auth/        # Auth API routes
├── dashboard/       # Main app (protected)
├── onboarding/      # New user setup
└── providers/       # Context providers

components/
├── auth/            # Auth forms and guards
├── onboarding/      # Onboarding components
└── ui/              # Reusable UI components

lib/
└── supabase/        # Supabase configuration

hooks/               # Custom React hooks

middleware.ts        # Route protection
```

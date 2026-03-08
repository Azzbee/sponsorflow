# Quick Start Guide - SponsorFlow

## Get Started in 3 Steps

### 1. Install Dependencies (Already Done!)
```bash
npm install
```
All dependencies are already installed.

### 2. Configure Environment (Optional)
```bash
cp .env.example .env.local
```

Then edit `.env.local` with your values:
```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-key
```

**Note**: Supabase is optional. The app will work without it, but authentication features require it.

### 3. Start Development
```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Project Commands

```bash
# Development
npm run dev          # Start dev server (localhost:3000)

# Production
npm run build        # Build for production
npm start           # Start production server

# Code Quality
npm run lint        # Run ESLint
```

## Key Features

- Next.js 14 App Router
- TypeScript (strict mode)
- Tailwind CSS
- 14+ pre-built UI components
- Custom hooks
- Type-safe utilities
- Production-ready configuration

## You're ready to build!

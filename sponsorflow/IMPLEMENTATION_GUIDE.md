# SponsorFlow - Implementation Guide

This guide provides step-by-step instructions for implementing and deploying the SponsorFlow application.

## Table of Contents
1. [Quick Start](#quick-start)
2. [Environment Setup](#environment-setup)
3. [Development](#development)
4. [Production Deployment](#production-deployment)
5. [Feature Implementation](#feature-implementation)
6. [Troubleshooting](#troubleshooting)

## Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account
- Git

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd sponsorflow

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Start development server
npm run dev
```

Visit `http://localhost:3000` to see your application.

## Environment Setup

### Required Environment Variables

Create a `.env.local` file with the following variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Application URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Optional: Email Service (Resend)
RESEND_API_KEY=your_resend_api_key

# Optional: Analytics
NEXT_PUBLIC_GA_ID=your_google_analytics_id
```

### Supabase Setup

1. Create a new Supabase project at https://supabase.com
2. Run the database migrations from `/supabase/migrations`
3. Configure Row Level Security (RLS) policies
4. Set up authentication providers
5. Copy API keys to `.env.local`

## Development

### Available Scripts

```bash
# Development server
npm run dev

# Production build
npm run build

# Start production server
npm start

# Lint code
npm run lint
npm run lint:fix

# Format code
npm run format
npm run format:check

# Type checking
npm run type-check

# Clean build artifacts
npm run clean
```

### Code Structure

```
sponsorflow/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Authentication pages
│   ├── (dashboard)/       # Protected dashboard pages
│   ├── api/               # API routes
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Landing page
├── components/            # React components
│   ├── ui/               # Base UI components
│   ├── shared/           # Shared components
│   ├── layout/           # Layout components
│   └── [features]/       # Feature-specific components
├── hooks/                # Custom React hooks
├── lib/                  # Utility functions
├── types/                # TypeScript types
└── public/               # Static assets
```

## Production Deployment

### Vercel Deployment (Recommended)

1. **Connect Repository**
   ```bash
   # Install Vercel CLI
   npm i -g vercel

   # Login and deploy
   vercel login
   vercel
   ```

2. **Configure Environment Variables**
   - Go to Vercel dashboard > Settings > Environment Variables
   - Add all variables from `.env.local`
   - Ensure production Supabase credentials are used

3. **Deploy**
   ```bash
   # Production deployment
   vercel --prod
   ```

### Manual Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Start production server**
   ```bash
   npm start
   ```

3. **Configure reverse proxy** (nginx example)
   ```nginx
   server {
     listen 80;
     server_name yourdomain.com;

     location / {
       proxy_pass http://localhost:3000;
       proxy_http_version 1.1;
       proxy_set_header Upgrade $http_upgrade;
       proxy_set_header Connection 'upgrade';
       proxy_set_header Host $host;
       proxy_cache_bypass $http_upgrade;
     }
   }
   ```

## Feature Implementation

### Adding Global Search

The global search is already implemented. To customize:

1. **Update search logic** in `/components/shared/global-search.tsx`
2. **Add API endpoint** for search (optional)
3. **Customize keyboard shortcut** in `/components/layout/header.tsx`

```tsx
// Example: Custom search implementation
useEffect(() => {
  const performSearch = async (query: string) => {
    const response = await fetch(`/api/search?q=${query}`);
    const results = await response.json();
    setResults(results);
  };

  if (debouncedQuery.length >= 2) {
    performSearch(debouncedQuery);
  }
}, [debouncedQuery]);
```

### Adding New Keyboard Shortcuts

1. **Define shortcut** in `/components/shared/keyboard-shortcuts-modal.tsx`
2. **Implement handler** in component
3. **Register shortcut**

```tsx
import { useKeyboardShortcut } from '@/hooks/use-keyboard-shortcuts';

function MyComponent() {
  const handleNewDeal = () => {
    // Your logic here
  };

  // Register Ctrl/Cmd + N for new deal
  useKeyboardShortcut('n', handleNewDeal, { meta: true });
}
```

### Adding Loading States

Use the skeleton components:

```tsx
import { PipelineBoardSkeleton } from '@/components/ui/skeleton-variants';
import { LoadingWrapper } from '@/components/shared/loading-wrapper';

function MyPage() {
  const { data, loading, error } = useMyData();

  return (
    <LoadingWrapper
      loading={loading}
      skeleton={<PipelineBoardSkeleton />}
      error={error}
      errorFallback={<ErrorDisplay />}
    >
      <MyContent data={data} />
    </LoadingWrapper>
  );
}
```

### Adding Form Validation

Use the validation utilities:

```tsx
import { isValidEmail, formatPhoneNumber } from '@/lib/validation';
import { z } from 'zod';

const formSchema = z.object({
  email: z.string().refine(isValidEmail, 'Invalid email'),
  phone: z.string().transform(formatPhoneNumber),
  amount: z.number().positive(),
});

// Use with react-hook-form
const form = useForm({
  resolver: zodResolver(formSchema),
});
```

### Adding Error Handling

Use the error handler utilities:

```tsx
import { retryWithBackoff, getErrorMessage } from '@/lib/error-handler';
import { toast } from '@/hooks/use-toast';

async function fetchData() {
  try {
    const data = await retryWithBackoff(
      () => fetch('/api/data').then(r => r.json()),
      {
        maxRetries: 3,
        onRetry: (attempt) => {
          console.log(`Retry attempt ${attempt}`);
        }
      }
    );
    return data;
  } catch (error) {
    toast({
      title: 'Error',
      description: getErrorMessage(error),
      variant: 'destructive',
    });
  }
}
```

## Troubleshooting

### Build Errors

**TypeScript errors during build:**
```bash
# Clear TypeScript cache
rm -rf .next tsconfig.tsbuildinfo

# Run type check
npm run type-check
```

**Out of memory:**
```bash
# Increase Node.js memory
NODE_OPTIONS=--max_old_space_size=4096 npm run build
```

### Development Issues

**Port already in use:**
```bash
# Use different port
PORT=3001 npm run dev
```

**Environment variables not loading:**
1. Ensure `.env.local` exists
2. Restart development server
3. Check for typos in variable names

### Performance Issues

**Slow page loads:**
1. Check bundle size: `npm run analyze`
2. Implement code splitting
3. Use React.memo for expensive components
4. Optimize images with next/image

**Large bundle size:**
1. Remove unused dependencies
2. Use dynamic imports for large components
3. Implement tree shaking

### Database Issues

**Supabase connection errors:**
1. Verify environment variables
2. Check Supabase project status
3. Ensure RLS policies are correct
4. Check network connectivity

**Migration errors:**
1. Check migration order
2. Verify SQL syntax
3. Check for conflicting table names

## Best Practices

### Code Quality
- Run lint before committing: `npm run lint:fix`
- Format code: `npm run format`
- Type check: `npm run type-check`
- Use TypeScript strict mode

### Performance
- Use React.memo for expensive components
- Implement virtualization for long lists
- Optimize images (WebP, proper sizing)
- Use loading states

### Accessibility
- Use semantic HTML
- Add ARIA labels
- Test keyboard navigation
- Check color contrast

### Security
- Never commit `.env` files
- Use environment variables for secrets
- Implement CSRF protection
- Validate all user inputs
- Use Supabase RLS policies

## Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com)

## Support

For issues and questions:
- Check existing issues in repository
- Create new issue with reproduction steps
- Contact support team

## License

[Your License Here]

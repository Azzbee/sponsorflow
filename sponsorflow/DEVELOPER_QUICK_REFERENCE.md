# SponsorFlow - Developer Quick Reference

Quick reference guide for common tasks and patterns in the SponsorFlow application.

## Table of Contents
- [Common Commands](#common-commands)
- [Component Patterns](#component-patterns)
- [Hooks Reference](#hooks-reference)
- [Utility Functions](#utility-functions)
- [Styling Patterns](#styling-patterns)
- [TypeScript Patterns](#typescript-patterns)

## Common Commands

```bash
# Development
npm run dev              # Start dev server (http://localhost:3000)
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Lint code
npm run lint:fix         # Fix linting issues
npm run format           # Format code with Prettier
npm run type-check       # TypeScript type checking
npm run clean            # Clean build artifacts

# Git workflow
git checkout -b feature/my-feature
git add .
git commit -m "feat: add my feature"
git push origin feature/my-feature
```

## Component Patterns

### Page Component
```tsx
'use client';

import { useState } from 'react';
import { PageHeaderSkeleton } from '@/components/ui/skeleton-variants';

export default function MyPage() {
  const [loading, setLoading] = useState(true);

  if (loading) return <PageHeaderSkeleton />;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-6">
        <h1 className="text-3xl font-bold">My Page</h1>
      </header>
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Content */}
      </main>
    </div>
  );
}
```

### Form Component
```tsx
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { toast } from '@/hooks/use-toast';

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  amount: z.number().positive('Amount must be positive'),
});

export function MyForm() {
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      amount: 0,
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      // API call here
      toast({ title: 'Success', description: 'Form submitted' });
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to submit', variant: 'destructive' });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Submit</Button>
      </form>
    </Form>
  );
}
```

### Modal Component
```tsx
'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

export function MyModal() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Open Modal</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Modal Title</DialogTitle>
          <DialogDescription>Modal description</DialogDescription>
        </DialogHeader>
        {/* Content */}
      </DialogContent>
    </Dialog>
  );
}
```

## Hooks Reference

### useLocalStorage
```tsx
import { useLocalStorage } from '@/hooks/use-local-storage';

const [value, setValue] = useLocalStorage('key', 'default');
setValue('new value');
```

### useDebounce
```tsx
import { useDebounce } from '@/hooks/use-debounce';

const [search, setSearch] = useState('');
const debouncedSearch = useDebounce(search, 500);

useEffect(() => {
  // Runs 500ms after search stops changing
  performSearch(debouncedSearch);
}, [debouncedSearch]);
```

### useMediaQuery
```tsx
import { useIsMobile, useIsDesktop } from '@/hooks/use-media-query';

const isMobile = useIsMobile();
const isDesktop = useIsDesktop();

return isMobile ? <MobileView /> : <DesktopView />;
```

### useOnlineStatus
```tsx
import { useOnlineStatus } from '@/hooks/use-online-status';

const isOnline = useOnlineStatus();

if (!isOnline) {
  return <OfflineMessage />;
}
```

### useKeyboardShortcut
```tsx
import { useKeyboardShortcut } from '@/hooks/use-keyboard-shortcuts';

useKeyboardShortcut('s', handleSave, { meta: true }); // Cmd/Ctrl+S
useKeyboardShortcut('/', handleSearch); // Just /
```

## Utility Functions

### Error Handling
```tsx
import { retryWithBackoff, getErrorMessage, logError } from '@/lib/error-handler';

// Retry failed requests
const data = await retryWithBackoff(
  () => fetch('/api/data').then(r => r.json()),
  {
    maxRetries: 3,
    onRetry: (attempt) => console.log(`Retry ${attempt}`)
  }
);

// Get user-friendly error message
const message = getErrorMessage(error);

// Log error with context
logError(error, { userId: '123', action: 'fetch-data' });
```

### Validation
```tsx
import {
  isValidEmail,
  isValidUrl,
  formatPhoneNumber,
  formatCurrency,
  parseCurrency,
} from '@/lib/validation';

// Email
if (isValidEmail(email)) { /* valid */ }

// URL
if (isValidUrl(url)) { /* valid */ }

// Phone
const formatted = formatPhoneNumber('0612345678'); // "06 12 34 56 78"

// Currency
const display = formatCurrency(1000); // "1 000,00 €"
const number = parseCurrency("1 000,00 €"); // 1000
```

### Animations
```tsx
import { animations } from '@/lib/animations';

// CSS classes
<div className={animations.fadeIn}>Fading in</div>
<div className={animations.slideIn}>Sliding in</div>

// Or use Tailwind directly
<div className="animate-fade-in">Content</div>
```

## Styling Patterns

### Responsive Layout
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* Items */}
</div>
```

### Conditional Styling
```tsx
import { cn } from '@/lib/utils';

<div className={cn(
  'base-class',
  isActive && 'active-class',
  variant === 'primary' && 'primary-class'
)}>
  Content
</div>
```

### Common Layouts
```tsx
// Card
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>Content</CardContent>
  <CardFooter>Footer</CardFooter>
</Card>

// Flex Center
<div className="flex items-center justify-center">
  Centered
</div>

// Container
<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
  Content
</div>

// Sticky Header
<header className="sticky top-0 z-10 bg-background border-b">
  Header
</header>
```

## TypeScript Patterns

### Component Props
```tsx
interface MyComponentProps {
  title: string;
  description?: string;
  onSave: (data: FormData) => void;
  variant?: 'default' | 'primary' | 'destructive';
  children?: React.ReactNode;
}

export function MyComponent({
  title,
  description,
  onSave,
  variant = 'default',
  children,
}: MyComponentProps) {
  // Component
}
```

### API Response Types
```tsx
interface ApiResponse<T> {
  data: T;
  error?: string;
  status: number;
}

interface Deal {
  id: string;
  title: string;
  amount: number;
  company_id: string;
}

const response: ApiResponse<Deal[]> = await fetchDeals();
```

### Form Data Types
```tsx
import { z } from 'zod';

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  amount: z.number().positive(),
});

type FormData = z.infer<typeof schema>;
```

## File Organization

```
features/
  my-feature/
    components/
      my-feature-list.tsx
      my-feature-form.tsx
      my-feature-card.tsx
    hooks/
      use-my-feature.ts
    types/
      index.ts
    utils/
      helpers.ts
```

## API Routes

```tsx
// app/api/my-route/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const data = await fetchData();
    return NextResponse.json({ data });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = await createData(body);
    return NextResponse.json({ result });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create' },
      { status: 400 }
    );
  }
}
```

## Environment Variables

```tsx
// Always use NEXT_PUBLIC_ prefix for client-side variables
const apiUrl = process.env.NEXT_PUBLIC_API_URL;
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

// Server-side only (no prefix)
const secretKey = process.env.SECRET_KEY;
```

## Common Imports

```tsx
// UI Components
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

// Hooks
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';

// Utilities
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

// Icons
import { Plus, Edit, Trash2, Search } from 'lucide-react';
```

## Testing Patterns

```tsx
// Test component rendering
import { render, screen } from '@testing-library/react';
import MyComponent from './my-component';

test('renders component', () => {
  render(<MyComponent title="Test" />);
  expect(screen.getByText('Test')).toBeInTheDocument();
});

// Test user interactions
import { fireEvent } from '@testing-library/react';

test('handles click', () => {
  const handleClick = jest.fn();
  render(<Button onClick={handleClick}>Click me</Button>);
  fireEvent.click(screen.getByText('Click me'));
  expect(handleClick).toHaveBeenCalled();
});
```

## Common Mistakes to Avoid

1. **Don't use `useState` for derived state**
   ```tsx
   // Bad
   const [total, setTotal] = useState(0);

   // Good
   const total = items.reduce((sum, item) => sum + item.price, 0);
   ```

2. **Don't forget to memoize callbacks in useEffect**
   ```tsx
   // Bad
   useEffect(() => {
     fetchData();
   }, [fetchData]); // fetchData recreated every render

   // Good
   const fetchData = useCallback(async () => {
     // fetch logic
   }, [dependencies]);
   ```

3. **Always handle loading and error states**
   ```tsx
   if (loading) return <Skeleton />;
   if (error) return <ErrorDisplay error={error} />;
   return <Content data={data} />;
   ```

4. **Use proper TypeScript types**
   ```tsx
   // Bad
   const data: any = await fetchData();

   // Good
   const data: Deal[] = await fetchData();
   ```

## Debugging Tips

```tsx
// Enable React DevTools profiling
// Chrome extension: React Developer Tools

// Log component renders
useEffect(() => {
  console.log('Component rendered', { props, state });
});

// Debug re-renders
import { useWhyDidYouUpdate } from '@/hooks/use-why-did-you-update';
useWhyDidYouUpdate('MyComponent', props);

// Network debugging
// Chrome DevTools > Network tab
// Filter by Fetch/XHR

// Performance profiling
// Chrome DevTools > Performance tab
// Record and analyze
```

## Resources

- [Next.js Docs](https://nextjs.org/docs)
- [React Docs](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [shadcn/ui Components](https://ui.shadcn.com)

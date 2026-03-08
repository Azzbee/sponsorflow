# SponsorFlow UI Components Documentation

This document provides an overview of all UI components available in the SponsorFlow application.

## Overview

The component library is built on:
- **shadcn/ui** - A collection of re-usable components built with Radix UI and Tailwind CSS
- **Tailwind CSS** - Utility-first CSS framework
- **Radix UI** - Unstyled, accessible component primitives
- **Lucide React** - Beautiful & consistent icon toolkit

## Component Structure

```
components/
├── ui/                 # shadcn/ui base components
├── shared/            # Custom reusable components
└── layout/            # Layout-specific components
```

## UI Components (shadcn/ui)

All components are located in `/components/ui/`

### Form Components

#### Button
```tsx
import { Button } from "@/components/ui/button"

<Button variant="default">Click me</Button>
<Button variant="destructive">Delete</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button size="sm">Small</Button>
<Button size="lg">Large</Button>
```

**Variants:** default, destructive, outline, secondary, ghost, link
**Sizes:** default, sm, lg, icon

#### Input
```tsx
import { Input } from "@/components/ui/input"

<Input type="email" placeholder="Email" />
<Input type="password" placeholder="Password" />
```

#### Label
```tsx
import { Label } from "@/components/ui/label"

<Label htmlFor="email">Email</Label>
<Input id="email" />
```

#### Select
```tsx
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

<Select>
  <SelectTrigger>
    <SelectValue placeholder="Select option" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="option1">Option 1</SelectItem>
    <SelectItem value="option2">Option 2</SelectItem>
  </SelectContent>
</Select>
```

#### Form (React Hook Form Integration)
```tsx
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

const form = useForm({
  resolver: zodResolver(schema),
})

<Form {...form}>
  <FormField
    control={form.control}
    name="email"
    render={({ field }) => (
      <FormItem>
        <FormLabel>Email</FormLabel>
        <FormControl>
          <Input {...field} />
        </FormControl>
        <FormDescription>Your email address</FormDescription>
        <FormMessage />
      </FormItem>
    )}
  />
</Form>
```

### Display Components

#### Card
```tsx
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

<Card>
  <CardHeader>
    <CardTitle>Card Title</CardTitle>
    <CardDescription>Card description</CardDescription>
  </CardHeader>
  <CardContent>
    Content goes here
  </CardContent>
  <CardFooter>
    Footer content
  </CardFooter>
</Card>
```

#### Badge
```tsx
import { Badge } from "@/components/ui/badge"

<Badge>Default</Badge>
<Badge variant="secondary">Secondary</Badge>
<Badge variant="destructive">Destructive</Badge>
<Badge variant="outline">Outline</Badge>
```

#### Avatar
```tsx
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

<Avatar>
  <AvatarImage src="/avatar.jpg" />
  <AvatarFallback>JD</AvatarFallback>
</Avatar>
```

#### Table
```tsx
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

<Table>
  <TableCaption>A list of items</TableCaption>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
      <TableHead>Status</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>Item 1</TableCell>
      <TableCell>Active</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

#### Skeleton
```tsx
import { Skeleton } from "@/components/ui/skeleton"

<Skeleton className="h-12 w-12 rounded-full" />
<Skeleton className="h-4 w-[250px]" />
```

### Overlay Components

#### Dialog
```tsx
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

<Dialog>
  <DialogTrigger>Open Dialog</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Dialog Title</DialogTitle>
      <DialogDescription>Dialog description</DialogDescription>
    </DialogHeader>
    Content goes here
  </DialogContent>
</Dialog>
```

#### Sheet (Mobile Drawer)
```tsx
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

<Sheet>
  <SheetTrigger>Open Sheet</SheetTrigger>
  <SheetContent>
    <SheetHeader>
      <SheetTitle>Sheet Title</SheetTitle>
      <SheetDescription>Sheet description</SheetDescription>
    </SheetHeader>
  </SheetContent>
</Sheet>
```

#### Dropdown Menu
```tsx
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

<DropdownMenu>
  <DropdownMenuTrigger>Open Menu</DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuLabel>My Account</DropdownMenuLabel>
    <DropdownMenuSeparator />
    <DropdownMenuItem>Profile</DropdownMenuItem>
    <DropdownMenuItem>Settings</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

### Navigation Components

#### Tabs
```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

<Tabs defaultValue="tab1">
  <TabsList>
    <TabsTrigger value="tab1">Tab 1</TabsTrigger>
    <TabsTrigger value="tab2">Tab 2</TabsTrigger>
  </TabsList>
  <TabsContent value="tab1">Tab 1 content</TabsContent>
  <TabsContent value="tab2">Tab 2 content</TabsContent>
</Tabs>
```

### Utility Components

#### Separator
```tsx
import { Separator } from "@/components/ui/separator"

<Separator />
<Separator orientation="vertical" />
```

#### Toast (Sonner)
```tsx
import { Toaster } from "@/components/ui/toast"
import { toast } from "sonner"

// Add to root layout
<Toaster />

// Usage
toast.success("Success message")
toast.error("Error message")
toast.info("Info message")
```

## Custom Shared Components

Located in `/components/shared/`

### EmptyState
Displays an empty state with icon, title, description, and optional action button.

```tsx
import { EmptyState } from "@/components/shared/empty-state"
import { Inbox } from "lucide-react"

<EmptyState
  icon={Inbox}
  title="No sponsors yet"
  description="Get started by adding your first sponsor to the pipeline."
  action={{
    label: "Add Sponsor",
    onClick: () => console.log("Add sponsor"),
  }}
/>
```

### Loading Components
Various loading states for your application.

```tsx
import { Loading, LoadingPage, LoadingSpinner } from "@/components/shared/loading"

// Full page loading
<LoadingPage />

// Inline loading
<Loading size="lg" text="Loading data..." />

// Small spinner
<LoadingSpinner />
```

**Sizes:** sm, md, lg

### StatsCard
Display statistics with optional trends.

```tsx
import { StatsCard } from "@/components/shared/stats-card"
import { DollarSign } from "lucide-react"

<StatsCard
  title="Total Revenue"
  value="$45,231"
  icon={DollarSign}
  trend={{
    value: 12.5,
    label: "from last month",
    direction: "up"
  }}
/>
```

**Trend Directions:** up (green), down (red), neutral (gray)

## Layout Components

Located in `/components/layout/`

### Sidebar
Main navigation sidebar for the application.

```tsx
import { Sidebar } from "@/components/layout/sidebar"

<Sidebar />
```

Features:
- Logo/branding area
- Navigation links with active states
- User info section at bottom
- Responsive design

### Header
Top header bar with search and user menu.

```tsx
import { Header } from "@/components/layout/header"

<Header title="Dashboard" />
```

Features:
- Optional page title
- Global search input
- Notification indicator
- User dropdown menu

### NavLinks
Reusable navigation link component with active state detection.

```tsx
import { NavLinks } from "@/components/layout/nav-links"
import { Home, Settings } from "lucide-react"

const links = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/settings", label: "Settings", icon: Settings },
]

<NavLinks links={links} />
```

## Theme Configuration

The application uses CSS variables for theming, defined in `/app/globals.css`:

### Light Theme Colors
- Primary: Blue (#3B82F6)
- Secondary: Purple (#A855F7)
- Accent: Orange (#F97316)
- Background: White
- Foreground: Dark gray

### Dark Theme
Automatically switches based on system preference or manual toggle.

### Custom Colors
All colors are customizable via CSS variables:

```css
:root {
  --primary: 221.2 83.2% 53.3%;
  --secondary: 262.1 83.3% 57.8%;
  --accent: 24.6 95% 53.1%;
  /* ... more colors */
}
```

## Utility Functions

Located in `/lib/utils.ts`:

```tsx
import { cn } from "@/lib/utils"

// Merge className strings with Tailwind CSS
<div className={cn("base-class", condition && "conditional-class")} />
```

## Best Practices

1. **Import from index files** for cleaner imports:
   ```tsx
   import { Button, Card, Input } from "@/components/ui"
   ```

2. **Use the cn() utility** for conditional classes:
   ```tsx
   className={cn("base", isActive && "active")}
   ```

3. **Leverage TypeScript** - All components are fully typed

4. **Follow shadcn/ui patterns** - Components are designed to be copied and customized

5. **Accessibility** - All components follow WAI-ARIA guidelines

## Adding New Components

To add a new shadcn/ui component:

```bash
npx shadcn-ui@latest add [component-name]
```

Or manually create components following the existing patterns in `/components/ui/`.

## Resources

- [shadcn/ui Documentation](https://ui.shadcn.com)
- [Radix UI Documentation](https://www.radix-ui.com)
- [Tailwind CSS Documentation](https://tailwindcss.com)
- [Lucide Icons](https://lucide.dev)

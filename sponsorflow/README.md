# SponsorFlow

A modern sponsorship outreach toolkit for student organizations built with Next.js 14, TypeScript, and Tailwind CSS.

## Features

- Modern App Router architecture
- TypeScript for type safety
- Tailwind CSS for styling
- Server Components for optimal performance
- Comprehensive UI component library
- Custom hooks for common functionality
- SEO optimized
- Production-ready configuration

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI
- **State Management**: React Hooks
- **Forms**: React Hook Form + Zod
- **Database**: Supabase (optional)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

3. Copy the environment variables:

```bash
cp .env.example .env.local
```

4. Update `.env.local` with your configuration

### Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

Build for production:

```bash
npm run build
```

### Start Production Server

```bash
npm start
```

## Project Structure

```
sponsorflow/
├── app/                    # Next.js App Router pages
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── ui/               # UI components
│   └── pipeline/         # Feature-specific components
├── hooks/                # Custom React hooks
│   ├── use-debounce.ts
│   ├── use-local-storage.ts
│   └── use-toast.ts
├── lib/                  # Utility functions
│   ├── utils.ts         # Common utilities
│   ├── auth/            # Authentication utilities
│   └── supabase/        # Supabase client
├── types/               # TypeScript type definitions
│   └── index.ts
├── public/              # Static assets
├── next.config.mjs      # Next.js configuration
├── tailwind.config.ts   # Tailwind CSS configuration
└── tsconfig.json        # TypeScript configuration
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Configuration

### TypeScript

The project uses strict TypeScript configuration for maximum type safety. See `tsconfig.json` for details.

### Tailwind CSS

Custom design tokens are configured in `tailwind.config.ts`. The project uses a modern color system with CSS variables for easy theming.

### Next.js

Production-optimized configuration in `next.config.mjs` includes:
- Image optimization (AVIF/WebP)
- SWC minification
- Security headers
- Performance optimizations

## Import Aliases

The project uses `@/*` import alias for cleaner imports:

```typescript
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
```

## Contributing

1. Create a feature branch
2. Make your changes
3. Run linting and type checking
4. Submit a pull request

## License

MIT

## Support

For questions or issues, please open an issue on GitHub.

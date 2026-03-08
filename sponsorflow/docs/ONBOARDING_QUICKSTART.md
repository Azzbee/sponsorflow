# Onboarding Flow - Quick Start Guide

## For Developers

### Getting Started

The onboarding flow is already integrated and ready to use. Here's what you need to know:

### 1. Test the Flow

```bash
# Start the development server
npm run dev

# Navigate to signup
http://localhost:3000/signup

# Or go directly to onboarding
http://localhost:3000/onboarding/welcome
```

### 2. Flow Navigation

After signing up, users are automatically redirected to:
```
/onboarding/welcome
```

The flow progresses through:
```
/onboarding/welcome       → Welcome & introduction
/onboarding/organization  → Organization setup
/onboarding/team          → Team invitations
/onboarding/import        → CSV import
/onboarding/customize     → Pipeline customization
/onboarding/complete      → Success & next steps
```

### 3. Using the Onboarding Hook

```typescript
'use client';

import { useOnboarding } from '@/hooks/use-onboarding';

export function MyComponent() {
  const {
    progress,        // Current progress state
    settings,        // User settings
    nextStep,        // Go to next step
    previousStep,    // Go to previous step
    skipStep,        // Skip current step
    updateSettings,  // Update settings
    completeOnboarding, // Mark as complete
    isStepCompleted, // Check if step is done
    getProgressPercentage, // Get % complete
  } = useOnboarding();

  return (
    <div>
      <p>Current Step: {progress.currentStep}</p>
      <p>Progress: {getProgressPercentage()}%</p>
      <button onClick={nextStep}>Next</button>
    </div>
  );
}
```

### 4. Check Onboarding Status

```typescript
import {
  isOnboardingComplete,
  getOnboardingProgress,
  shouldRedirectToOnboarding
} from '@/lib/onboarding-check';

// Check if user completed onboarding
if (!isOnboardingComplete()) {
  // Show reminder or redirect
}

// Get current progress
const progress = getOnboardingProgress();

// Check if should redirect
if (shouldRedirectToOnboarding()) {
  router.push('/onboarding/welcome');
}
```

### 5. Show Reminder Banner

```tsx
import { OnboardingReminderBanner } from '@/components/onboarding/onboarding-reminder-banner';

export function DashboardLayout({ children }) {
  return (
    <div>
      <OnboardingReminderBanner />
      {children}
    </div>
  );
}
```

### 6. CSV Import Usage

```typescript
import { useCSVImport } from '@/hooks/use-csv-import';

export function ImportComponent() {
  const {
    importData,
    isProcessing,
    loadCSV,
    updateMapping,
    validateData,
    processImport,
  } = useCSVImport();

  const handleFileSelect = async (file: File) => {
    await loadCSV(file, 'companies');
  };

  const handleImport = async () => {
    const data = await processImport();
    // Save to database
  };

  return (
    <div>
      <input
        type="file"
        accept=".csv"
        onChange={(e) => handleFileSelect(e.target.files?.[0])}
      />
      <button onClick={handleImport} disabled={isProcessing}>
        Import
      </button>
    </div>
  );
}
```

### 7. Email Integration

To enable email sending, configure your email service:

```typescript
// lib/onboarding-emails.ts

import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

async function sendEmail(options: EmailOptions): Promise<boolean> {
  await resend.emails.send({
    from: 'SponsorFlow <onboarding@sponsorflow.com>',
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text,
  });
  return true;
}
```

Then add to `.env.local`:
```env
RESEND_API_KEY=re_xxxxxxxxxxxx
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 8. Customize the Flow

#### Add a New Step

1. Add step to types:
```typescript
// types/onboarding.ts
export const ONBOARDING_STEPS = [
  // ... existing steps
  {
    id: 'my-step',
    title: 'My Step',
    description: 'Description',
    required: false,
  },
];
```

2. Create the page:
```tsx
// app/(onboarding)/my-step/page.tsx
'use client';

export default function MyStepPage() {
  const { nextStep, previousStep } = useOnboarding();

  return (
    <div>
      <h1>My Step</h1>
      <button onClick={previousStep}>Back</button>
      <button onClick={nextStep}>Continue</button>
    </div>
  );
}
```

#### Modify Pipeline Defaults

```typescript
// types/onboarding.ts
export const DEFAULT_PIPELINE_STAGES: PipelineStage[] = [
  { id: 'stage1', name: 'My Stage', probability: 50, order: 0, color: '#3B82F6' },
  // ... add more stages
];
```

#### Customize Email Templates

```typescript
// lib/email-templates/onboarding.ts
export const getWelcomeEmail = (userName: string, orgName: string): EmailTemplate => ({
  subject: 'Your custom subject',
  html: `<h1>Hello ${userName}!</h1>`,
  text: `Hello ${userName}!`,
});
```

### 9. Reset Onboarding (for Testing)

```javascript
// In browser console or code
localStorage.removeItem('sponsorflow_onboarding');
localStorage.removeItem('sponsorflow_onboarding_analytics');
localStorage.removeItem('onboarding_banner_dismissed');
```

Or use the utility:
```typescript
import { clearOnboardingData } from '@/lib/onboarding-check';
clearOnboardingData();
```

### 10. Database Integration

Save onboarding data to Supabase:

```typescript
// After step completion
const { settings } = useOnboarding();

// Save organization details
await supabase
  .from('organizations')
  .update({
    industry: settings.organizationDetails.industry,
    size: settings.organizationDetails.size,
    website: settings.organizationDetails.website,
    // ... other fields
  })
  .eq('id', organizationId);

// Save pipeline stages
await supabase
  .from('pipeline_stages')
  .insert(
    settings.pipelineStages.map(stage => ({
      organization_id: organizationId,
      name: stage.name,
      probability: stage.probability,
      order: stage.order,
      color: stage.color,
    }))
  );

// Send team invitations
await Promise.all(
  settings.teamMembers.map(member =>
    sendTeamInviteEmail(
      member.email,
      currentUser.name,
      organizationName,
      generateInviteToken()
    )
  )
);
```

### 11. Analytics Integration

Track to your analytics service:

```typescript
// In useOnboarding hook or components
import { trackEvent } from '@/lib/analytics';

trackEvent('onboarding_step_completed', {
  step: progress.currentStep,
  time_spent: calculateTimeSpent(),
  user_id: userId,
});
```

### 12. Testing Checklist

- [ ] Complete full flow
- [ ] Skip optional steps
- [ ] Test back navigation
- [ ] Refresh page mid-flow (persistence)
- [ ] Test CSV import with valid data
- [ ] Test CSV import with invalid data
- [ ] Test mobile responsive layout
- [ ] Test keyboard navigation
- [ ] Test with sample data option
- [ ] Verify localStorage persistence
- [ ] Check analytics tracking
- [ ] Test email templates

### 13. Common Tasks

#### Force Show Onboarding
```typescript
localStorage.setItem('sponsorflow_onboarding', JSON.stringify({
  progress: {
    currentStep: 'welcome',
    completedSteps: [],
    skippedSteps: [],
    startedAt: new Date().toISOString(),
    isComplete: false,
  },
  settings: {
    useSampleData: false,
    pipelineStages: DEFAULT_PIPELINE_STAGES,
    teamMembers: [],
    organizationDetails: { name: '' },
  }
}));
```

#### Skip to Specific Step
```typescript
const { goToStep } = useOnboarding();
goToStep('customize');
```

#### Complete Onboarding Programmatically
```typescript
const { completeOnboarding } = useOnboarding();
completeOnboarding();
```

### 14. File Locations

```
Pages:           /app/(onboarding)/*/page.tsx
Components:      /components/onboarding/*.tsx
Hooks:           /hooks/use-onboarding.ts, use-csv-import.ts
Types:           /types/onboarding.ts
Utils:           /lib/onboarding-check.ts, onboarding-emails.ts
Email Templates: /lib/email-templates/onboarding.ts
Documentation:   /docs/ONBOARDING*.md
```

### 15. Troubleshooting

**Issue**: Pages not loading
```bash
# Check if files exist
ls app/\(onboarding\)/*/page.tsx

# Restart dev server
npm run dev
```

**Issue**: State not persisting
```javascript
// Check localStorage
console.log(localStorage.getItem('sponsorflow_onboarding'));
```

**Issue**: Import errors
```bash
# Verify dependencies installed
npm list @radix-ui/react-progress canvas-confetti
```

**Issue**: TypeScript errors
```bash
# Run type check
npm run type-check
```

### 16. Performance Tips

- All pages use client-side rendering for state management
- Progress is saved to localStorage on every update
- CSV parsing happens in memory (be mindful of large files)
- Components are tree-shakable for optimal bundle size

### 17. Accessibility

All components include:
- Semantic HTML
- ARIA labels where appropriate
- Keyboard navigation
- Focus management
- Screen reader support

### 18. Mobile Testing

Test on these breakpoints:
- Mobile: 375px (iPhone SE)
- Tablet: 768px (iPad)
- Desktop: 1280px+

### 19. Browser Testing

Ensure compatibility:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

### 20. Next Steps

1. Test the complete flow
2. Customize branding and copy
3. Integrate email service
4. Connect to database
5. Add analytics tracking
6. Deploy and monitor metrics

## Quick Commands

```bash
# Development
npm run dev

# Build
npm run build

# Type check
npm run type-check

# Lint
npm run lint

# Format
npm run format
```

## Resources

- Full Documentation: `/docs/ONBOARDING.md`
- Flow Diagram: `/docs/ONBOARDING_FLOW.md`
- Implementation Guide: `/ONBOARDING_IMPLEMENTATION.md`

## Support

Questions? Check the inline code comments or refer to the documentation files.

---

Happy coding! 🚀

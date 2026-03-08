# Onboarding Flow Documentation

## Overview

The SponsorFlow onboarding flow guides new users through setting up their account and getting started with the platform. It's designed to be quick, intuitive, and non-overwhelming while ensuring users have the foundation they need to succeed.

## Flow Structure

### 1. Welcome Page (`/onboarding/welcome`)
- **Purpose**: Introduce SponsorFlow and its key features
- **Actions**:
  - Get Started (normal flow)
  - Start with Sample Data (pre-populated data)
- **Required**: Yes
- **Duration**: ~1 minute

**Key Features Highlighted:**
- Visual Pipeline
- Email Templates
- Smart Reminders
- Team Collaboration
- Analytics
- Contact Management

### 2. Organization Details (`/onboarding/organization`)
- **Purpose**: Collect organization information
- **Required Fields**:
  - Organization Name (required)
- **Optional Fields**:
  - Industry
  - Organization Size
  - Website
  - Description
  - Phone
  - Address
  - Timezone
- **Required**: Yes
- **Duration**: ~2 minutes

### 3. Team Invitations (`/onboarding/team`)
- **Purpose**: Invite team members to collaborate
- **Features**:
  - Add multiple team members
  - Assign roles (Admin, Member, Viewer)
  - Bulk email invitations
- **Required**: No (skippable)
- **Duration**: ~1 minute

**Team Roles:**
- **Admin**: Full access to all features and settings
- **Member**: Can manage deals, contacts, and activities
- **Viewer**: Read-only access to data

### 4. Import Data (`/onboarding/import`)
- **Purpose**: Import existing contacts and companies
- **Features**:
  - CSV file upload
  - Column mapping interface
  - Data validation and preview
  - Error handling with detailed feedback
  - Support for both companies and contacts
- **Required**: No (skippable)
- **Duration**: ~3-5 minutes (if importing)

**Supported Import Types:**
- Companies (name, website, industry, size, etc.)
- Contacts (name, email, company, position, etc.)

### 5. Customize Pipeline (`/onboarding/customize`)
- **Purpose**: Customize pipeline stages to match workflow
- **Features**:
  - Add/edit/remove stages
  - Set probabilities
  - Choose stage colors
  - Reorder stages
  - Reset to defaults
- **Default Stages**:
  1. Prospect (10%)
  2. Contacted (25%)
  3. Meeting Scheduled (50%)
  4. Proposal Sent (75%)
  5. Negotiation (90%)
  6. Closed Won (100%)
  7. Closed Lost (0%)
- **Required**: No (skippable)
- **Duration**: ~2 minutes

### 6. Complete (`/onboarding/complete`)
- **Purpose**: Celebrate completion and provide next steps
- **Features**:
  - Success animation (confetti)
  - Setup summary
  - Post-onboarding checklist
  - Quick start tips
  - Action buttons to dashboard
- **Required**: Yes
- **Duration**: ~1 minute

## Technical Implementation

### State Management

Onboarding state is managed using:
- **Hook**: `useOnboarding()` - Provides state and actions
- **Storage**: localStorage for persistence across sessions
- **Key**: `sponsorflow_onboarding`

**State Structure:**
```typescript
{
  progress: {
    currentStep: OnboardingStep;
    completedSteps: OnboardingStep[];
    skippedSteps: OnboardingStep[];
    startedAt: string;
    completedAt?: string;
    isComplete: boolean;
  },
  settings: {
    useSampleData: boolean;
    pipelineStages: PipelineStage[];
    teamMembers: TeamMember[];
    importData?: ImportData;
    organizationDetails: OrganizationSetup;
  }
}
```

### Analytics Tracking

All user interactions are tracked:
- Step started
- Step completed
- Step skipped
- Time spent per step
- Drop-off points

**Storage**: `sponsorflow_onboarding_analytics` in localStorage

### Components

**Core Components:**
- `ProgressBar` - Visual progress indicator with step navigation
- `OnboardingHeader` - Header with skip option
- `OrganizationForm` - Detailed organization setup form
- `TeamInviteForm` - Bulk team member invitation
- `CSVImporter` - CSV upload with mapping and validation
- `PipelineCustomizer` - Interactive pipeline stage editor
- `OnboardingChecklist` - Post-onboarding task list
- `OnboardingReminderBanner` - Dashboard reminder for incomplete onboarding

**Utility Components:**
- `Progress` - Radix UI progress bar
- All standard UI components (Button, Input, Select, etc.)

### Hooks

**`useOnboarding()`**
Provides complete onboarding state management:
```typescript
{
  progress,
  settings,
  goToStep,
  completeStep,
  skipStep,
  nextStep,
  previousStep,
  updateSettings,
  completeOnboarding,
  resetOnboarding,
  getStepIndex,
  getCurrentStepIndex,
  getProgressPercentage,
  isStepCompleted,
  isStepSkipped,
}
```

**`useCSVImport()`**
Handles CSV file processing:
```typescript
{
  importData,
  isProcessing,
  loadCSV,
  updateMapping,
  validateData,
  processImport,
  reset,
}
```

### Email Templates

Automated email sequence:

1. **Welcome Email** - Sent immediately after signup
2. **Day 1 Tips** - Quick start guide (24 hours)
3. **Day 3 Tips** - Tips for success (72 hours)
4. **Day 7 Check-in** - Support and resources (7 days)
5. **Team Invite** - Sent when team members are invited

**Template System:**
- HTML and plain text versions
- Personalized with user/org data
- Responsive design
- Consistent branding

## User Experience

### Design Principles

1. **Progressive Disclosure**: Only show what's needed at each step
2. **Clear Progress**: Always show where users are in the flow
3. **Flexibility**: Allow skipping optional steps
4. **Persistence**: Save progress between sessions
5. **Visual Feedback**: Immediate feedback on actions
6. **Mobile Responsive**: Works on all device sizes

### Accessibility

- Keyboard navigation support
- Screen reader friendly
- High contrast text
- Clear error messages
- Helpful tooltips and examples

### Performance

- Lazy loading of components
- Optimistic UI updates
- Client-side validation
- Efficient state management
- Minimal re-renders

## Integration Points

### Database

Onboarding data is saved to Supabase:
- Organizations table
- Profiles table
- Organization members
- Pipeline stages (custom)
- Imported companies/contacts

### Authentication

- Integrates with Supabase Auth
- Redirect after signup
- Session persistence
- OAuth support (Google)

### Email Service

Ready for integration with:
- Resend (recommended)
- SendGrid
- AWS SES
- Postmark

## Testing

### Manual Testing Checklist

- [ ] Complete full flow with all steps
- [ ] Skip optional steps
- [ ] Go back to previous steps
- [ ] Refresh page mid-flow (persistence check)
- [ ] Test with sample data option
- [ ] Test CSV import with various formats
- [ ] Test error handling
- [ ] Test on mobile devices
- [ ] Test with screen reader
- [ ] Test team invitations

### Test Data

Sample CSV files available in `/public/templates/`:
- `companies-template.csv`
- `contacts-template.csv`

## Configuration

### Environment Variables

```env
NEXT_PUBLIC_APP_URL=https://app.sponsorflow.com
RESEND_API_KEY=your_api_key_here
```

### Customization

**Skip Logic:**
- Set `required: false` in `ONBOARDING_STEPS` array
- Users can skip or complete later

**Default Pipeline:**
- Modify `DEFAULT_PIPELINE_STAGES` in `types/onboarding.ts`

**Email Templates:**
- Edit templates in `lib/email-templates/onboarding.ts`

## Analytics & Insights

### Key Metrics to Track

1. **Completion Rate**: % of users who complete onboarding
2. **Time to Complete**: Average time from start to finish
3. **Step Drop-off**: Where users abandon the flow
4. **Feature Adoption**: Which optional steps are completed
5. **Return Rate**: Users who return after partial completion

### Recommendations

Based on analytics, optimize:
- Step order
- Required vs optional fields
- Helper text and examples
- UI/UX improvements
- Email timing and content

## Future Enhancements

### Planned Features

1. **Video Tutorials**: Embedded walkthrough videos
2. **Interactive Tour**: Guided tour of key features
3. **Sample Projects**: Pre-built templates to explore
4. **AI Assistance**: Smart suggestions based on industry
5. **Progress Badges**: Gamification elements
6. **Personalized Path**: Skip steps based on user role
7. **Multi-language**: Internationalization support
8. **API Integration**: Connect existing tools during onboarding

### A/B Testing Opportunities

- Welcome page copy variations
- Step order changes
- Skip vs required steps
- Email timing adjustments
- Sample data vs blank slate

## Troubleshooting

### Common Issues

**Issue**: Onboarding state not persisting
- **Solution**: Check localStorage is enabled, clear cache

**Issue**: CSV import failing
- **Solution**: Verify CSV format, check for special characters

**Issue**: Email invites not sending
- **Solution**: Check email service configuration and API keys

**Issue**: User stuck in onboarding loop
- **Solution**: Run `clearOnboardingData()` from console or use admin panel

### Debug Tools

```javascript
// Check current onboarding state
const progress = getOnboardingProgress();
console.log(progress);

// Reset onboarding
clearOnboardingData();

// Skip to dashboard
skipOnboarding();
```

## Support

For questions or issues:
- Documentation: https://docs.sponsorflow.com/onboarding
- Support: support@sponsorflow.com
- Community: https://community.sponsorflow.com

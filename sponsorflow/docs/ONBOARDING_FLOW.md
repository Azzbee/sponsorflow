# Onboarding Flow Diagram

## User Journey

```
┌─────────────────────────────────────────────────────────────────┐
│                         NEW USER SIGNUP                          │
│                    /signup or OAuth (Google)                     │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    STEP 1: WELCOME                               │
│                  /onboarding/welcome                             │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  • Feature highlights (6 key features)                  │     │
│  │  • What to expect (4 steps overview)                    │     │
│  │  • Estimated time: ~5 minutes                           │     │
│  │                                                          │     │
│  │  [Get Started] or [Start with Sample Data]             │     │
│  └────────────────────────────────────────────────────────┘     │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│               STEP 2: ORGANIZATION (Required)                    │
│                /onboarding/organization                          │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  Basic Information:                                     │     │
│  │  • Organization Name (required)                         │     │
│  │  • Industry                                             │     │
│  │  • Organization Size                                    │     │
│  │  • Description                                          │     │
│  │                                                          │     │
│  │  Contact Information:                                   │     │
│  │  • Website                                              │     │
│  │  • Phone                                                │     │
│  │  • Address                                              │     │
│  │  • Timezone                                             │     │
│  │                                                          │     │
│  │  [Back]                                    [Continue]   │     │
│  └────────────────────────────────────────────────────────┘     │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│               STEP 3: TEAM (Optional - Can Skip)                 │
│                   /onboarding/team                               │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  Invite Team Members:                                   │     │
│  │  • Email + Name (optional)                              │     │
│  │  • Role: Admin / Member / Viewer                        │     │
│  │  • Add multiple members                                 │     │
│  │  • Preview invitations                                  │     │
│  │                                                          │     │
│  │  Role Descriptions:                                     │     │
│  │  - Admin: Full access                                   │     │
│  │  - Member: Manage deals & contacts                      │     │
│  │  - Viewer: Read-only                                    │     │
│  │                                                          │     │
│  │  [Back]                      [Skip] or [Continue]       │     │
│  └────────────────────────────────────────────────────────┘     │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│              STEP 4: IMPORT (Optional - Can Skip)                │
│                   /onboarding/import                             │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  [Companies Tab] | [Contacts Tab]                       │     │
│  │                                                          │     │
│  │  Upload Flow:                                           │     │
│  │  1. Upload CSV file (drag & drop)                       │     │
│  │  2. Map columns to fields                               │     │
│  │  3. Preview & validate data                             │     │
│  │  4. Review errors & proceed                             │     │
│  │                                                          │     │
│  │  Features:                                              │     │
│  │  • Auto-suggest field mapping                           │     │
│  │  • Data validation                                      │     │
│  │  • Error reporting                                      │     │
│  │  • Template download                                    │     │
│  │                                                          │     │
│  │  [Back]                      [Skip] or [Import Data]    │     │
│  └────────────────────────────────────────────────────────┘     │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│            STEP 5: CUSTOMIZE (Optional - Can Skip)               │
│                 /onboarding/customize                            │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  Customize Pipeline Stages:                             │     │
│  │  • Add / Edit / Remove stages                           │     │
│  │  • Set probabilities (0-100%)                           │     │
│  │  • Choose colors                                        │     │
│  │  • Reorder stages (drag & drop)                         │     │
│  │  • [Reset to Defaults]                                  │     │
│  │                                                          │     │
│  │  Default Stages:                                        │     │
│  │  1. Prospect (10%)                                      │     │
│  │  2. Contacted (25%)                                     │     │
│  │  3. Meeting Scheduled (50%)                             │     │
│  │  4. Proposal Sent (75%)                                 │     │
│  │  5. Negotiation (90%)                                   │     │
│  │  6. Closed Won (100%)                                   │     │
│  │  7. Closed Lost (0%)                                    │     │
│  │                                                          │     │
│  │  [Back]                                    [Continue]   │     │
│  └────────────────────────────────────────────────────────┘     │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                  STEP 6: COMPLETE                                │
│                 /onboarding/complete                             │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  🎉 Confetti Animation                                  │     │
│  │                                                          │     │
│  │  Success Message:                                       │     │
│  │  "You're All Set!"                                      │     │
│  │                                                          │     │
│  │  Summary Cards:                                         │     │
│  │  • Organization name                                    │     │
│  │  • Team members invited                                 │     │
│  │  • Pipeline stages configured                           │     │
│  │                                                          │     │
│  │  Post-Onboarding Checklist:                             │     │
│  │  □ Add your first company                               │     │
│  │  □ Create your first deal                               │     │
│  │  □ Set up an email template                             │     │
│  │  □ Invite team members                                  │     │
│  │  □ Set up a reminder                                    │     │
│  │  □ Explore the documentation                            │     │
│  │                                                          │     │
│  │  Quick Start Tips (4 tips)                              │     │
│  │                                                          │     │
│  │  [Go to Dashboard] or [Start Adding Companies]         │     │
│  └────────────────────────────────────────────────────────┘     │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
                    ┌───────────────┐
                    │   DASHBOARD   │
                    └───────────────┘
```

## Progress Indicator

Throughout the flow, users see a visual progress bar:

```
Step 1 of 6  |  17% complete
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
●━━━○━━━○━━━○━━━○━━━○

Welcome → Organization → Team → Import → Customize → Complete
   ✓          ○            ○       ○         ○           ○
```

## State Persistence

```
┌─────────────────────────────────────────────────────────────┐
│                    localStorage                              │
├─────────────────────────────────────────────────────────────┤
│  sponsorflow_onboarding:                                    │
│  {                                                           │
│    progress: {                                              │
│      currentStep: "team",                                   │
│      completedSteps: ["welcome", "organization"],           │
│      skippedSteps: [],                                      │
│      startedAt: "2024-12-21T10:00:00Z",                    │
│      isComplete: false                                      │
│    },                                                        │
│    settings: {                                              │
│      useSampleData: false,                                  │
│      organizationDetails: { ... },                          │
│      teamMembers: [ ... ],                                  │
│      pipelineStages: [ ... ]                                │
│    }                                                         │
│  }                                                           │
└─────────────────────────────────────────────────────────────┘
```

## Email Sequence

```
┌─────────────┐
│   SIGNUP    │
└──────┬──────┘
       │
       ▼
┌─────────────────────────┐
│ Welcome Email           │
│ (Sent immediately)      │
└──────┬──────────────────┘
       │
       ▼ +24h
┌─────────────────────────┐
│ Day 1: Quick Start      │
│ (Tips & Features)       │
└──────┬──────────────────┘
       │
       ▼ +48h
┌─────────────────────────┐
│ Day 3: Best Practices   │
│ (Tips for Success)      │
└──────┬──────────────────┘
       │
       ▼ +96h
┌─────────────────────────┐
│ Day 7: Check-in         │
│ (Support & Resources)   │
└─────────────────────────┘
```

## Skip Logic

```
Required Steps:
• Welcome (id: 'welcome')
• Organization (id: 'organization')
• Complete (id: 'complete')

Optional Steps (can skip):
• Team (id: 'team')
• Import (id: 'import')
• Customize (id: 'customize')

User can skip optional steps and return later from settings.
```

## Navigation Patterns

### Forward Navigation
- "Continue" button → Next step
- Automatically saves progress

### Backward Navigation
- "Back" button → Previous step
- Progress maintained

### Skip Navigation
- "Skip this step" link in header
- Marks step as skipped
- Moves to next step

### Direct Navigation
- Can jump to any completed or current step
- Cannot jump ahead to incomplete steps

## Mobile Adaptations

```
Desktop View:
┌──────────────────────────────────────┐
│  [Logo]              [Skip this step] │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│  Step 2 of 6  |  33% complete         │
│  ●━━━●━━━○━━━○━━━○━━━○                │
│                                        │
│  [Form Content]                        │
│                                        │
│  [Back]                    [Continue]  │
└──────────────────────────────────────┘

Mobile View:
┌──────────────────┐
│ [Logo]    [Skip] │
│ ━━━━━━━━━━━━━━━  │
│ Step 2 of 6      │
│ 33% complete     │
│                  │
│ Organization     │
│                  │
│ [Form Content]   │
│                  │
│ [Back]           │
│ [Continue]       │
└──────────────────┘
```

## Error Handling

```
Form Validation:
• Client-side validation with zod
• Real-time feedback
• Clear error messages
• Field-level errors

CSV Import:
• File format validation
• Row-by-row validation
• Error summary with counts
• Detailed error messages
• Continue despite errors

Network Errors:
• Retry logic
• Offline detection
• Save draft locally
• Resume on reconnect
```

## Analytics Events

Tracked events:
- `onboarding_started`
- `onboarding_step_completed`
- `onboarding_step_skipped`
- `onboarding_abandoned`
- `onboarding_completed`
- `csv_import_started`
- `csv_import_completed`
- `csv_import_error`
- `team_invite_sent`
- `pipeline_customized`

## Success Metrics

Key metrics to track:
1. Completion Rate: % who finish onboarding
2. Time to Complete: Average duration
3. Step Drop-off: Where users abandon
4. Feature Adoption: % using optional features
5. Return Rate: % who return after skip

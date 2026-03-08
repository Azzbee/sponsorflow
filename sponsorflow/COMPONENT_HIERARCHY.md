# Relationship Tracking - Component Hierarchy

## Visual Component Tree

```
CompanyDetail (Updated)
├── CompanyHeader
│   └── Edit Button
├── CompanyInfo Section
│   ├── Location
│   ├── Website
│   ├── Created Date
│   └── Stats
├── RelationshipTracker (NEW) ⭐
│   ├── Relationship Owner Section
│   │   ├── AssignOwnerDialog (NEW) ⭐
│   │   │   ├── Current Owner Display
│   │   │   ├── Team Member Selector
│   │   │   ├── Member Preview
│   │   │   └── Assign/Unassign Buttons
│   │   └── Owner Display Card
│   ├── Last Contact Section
│   │   └── Contact Info Card
│   ├── Team Activity Section
│   │   └── TeamActivityList (NEW) ⭐
│   │       ├── Sort Toggle Button
│   │       ├── Activity Cards (per member)
│   │       │   ├── Avatar with Rank
│   │       │   ├── Member Info
│   │       │   ├── Activity Count Badge
│   │       │   └── Activity Type Badges
│   │       └── Summary Stats Card
│   └── Activity Timeline Section
│       └── Timeline Items
│           ├── Activity Icon
│           ├── Subject & User
│           ├── Timestamp
│           └── Participants Count
└── Contacts Section
    └── ContactList

CompanyCard (Updated)
├── Company Header
│   ├── Company Icon
│   ├── Company Name
│   └── Owner Avatar (NEW) ⭐
├── Company Info
│   ├── Industry
│   ├── Size Badge
│   ├── Location
│   └── Website
├── Last Contact Info (NEW) ⭐
│   ├── Clock Icon
│   ├── Timestamp
│   └── Contact Person
├── Relationship Owner Info (NEW) ⭐
│   └── Owner Name Badge
└── Stats
    ├── Contact Count
    └── Deal Count

ActivityForm (Updated)
├── Activity Type Tabs
│   ├── Note Tab
│   │   ├── Subject Input
│   │   └── Body Textarea
│   ├── Call Tab
│   │   ├── Subject Input
│   │   ├── Duration Input
│   │   └── Notes Textarea
│   └── Meeting Tab
│       ├── Subject Input
│       ├── Duration Input
│       └── Notes Textarea
├── ParticipantsSelector (NEW - for calls/meetings) ⭐
│   ├── Selected Participants List
│   │   └── Participant Card (per person)
│   │       ├── Avatar
│   │       ├── Name
│   │       ├── Role Selector
│   │       └── Remove Button
│   ├── Add Participant Section
│   │   ├── Member Dropdown
│   │   ├── Role Dropdown
│   │   └── Add Button
│   └── Empty State
└── Form Actions
    ├── Cancel Button
    └── Submit Button
```

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────┐
│                   Component Layer                        │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  CompanyDetail                 CompanyCard              │
│       │                              │                   │
│       ├─ RelationshipTracker        ├─ Shows Owner      │
│       │     │                        └─ Shows Last       │
│       │     ├─ TeamActivityList         Contact         │
│       │     │                                            │
│       │     └─ AssignOwnerDialog                        │
│       │                                                  │
│  ActivityForm                                           │
│       │                                                  │
│       └─ ParticipantsSelector                          │
│                                                          │
└──────────────────┬──────────────────────────────────────┘
                   │
                   │ Uses
                   ▼
┌─────────────────────────────────────────────────────────┐
│                     Hook Layer                           │
├─────────────────────────────────────────────────────────┤
│                                                          │
│         useCompanyRelationships                         │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │ • fetchRelationshipData(companyId)             │    │
│  │ • assignOwner(companyId, userId, ...)          │    │
│  │ • unassignOwner(companyId)                     │    │
│  │ • getTeamActivity(companyId)                   │    │
│  │ • addActivityParticipants(activityId, ...)     │    │
│  │ • logContactActivity(companyId, activity)      │    │
│  └────────────────────────────────────────────────┘    │
│                                                          │
└──────────────────┬──────────────────────────────────────┘
                   │
                   │ Reads/Writes
                   ▼
┌─────────────────────────────────────────────────────────┐
│                  Data Storage Layer                      │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  LocalStorage (Current - Demo)                          │
│  ┌────────────────────────────────────────────────┐    │
│  │ company_relationship_{companyId}               │    │
│  │ company_activities_{companyId}                 │    │
│  │ activity_participants_{activityId}             │    │
│  └────────────────────────────────────────────────┘    │
│                                                          │
│  Backend API (Future - Production)                      │
│  ┌────────────────────────────────────────────────┐    │
│  │ GET  /api/companies/:id/relationship           │    │
│  │ PUT  /api/companies/:id/relationship/owner     │    │
│  │ DEL  /api/companies/:id/relationship/owner     │    │
│  │ GET  /api/companies/:id/team-activity          │    │
│  │ POST /api/activities/:id/participants          │    │
│  │ POST /api/companies/:id/activities             │    │
│  └────────────────────────────────────────────────┘    │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## State Management Flow

```
┌─────────────────────────────────────────────────────────┐
│                   User Actions                           │
└──────────────────┬──────────────────────────────────────┘
                   │
        ┌──────────┴──────────┐
        │                     │
        ▼                     ▼
┌──────────────┐    ┌──────────────────┐
│ Assign Owner │    │ Log Activity     │
└──────┬───────┘    └────────┬─────────┘
       │                     │
       │                     │
       ▼                     ▼
┌────────────────────────────────────────┐
│  useCompanyRelationships Hook          │
├────────────────────────────────────────┤
│  State:                                │
│  • loading: boolean                    │
│  • error: string | null                │
│                                        │
│  Actions:                              │
│  • assignOwner()                       │
│  • logContactActivity()                │
└──────────────┬─────────────────────────┘
               │
               │ Updates
               ▼
┌────────────────────────────────────────┐
│         Component State                │
├────────────────────────────────────────┤
│  • relationship: CompanyRelationship   │
│  • teamActivity: TeamMemberActivity[]  │
│  • activityTimeline: Activity[]        │
└──────────────┬─────────────────────────┘
               │
               │ Triggers
               ▼
┌────────────────────────────────────────┐
│           UI Re-render                 │
└────────────────────────────────────────┘
```

## Event Flow Examples

### Example 1: Assigning a Relationship Owner

```
User clicks "Assign Owner" button
    ↓
AssignOwnerDialog opens
    ↓
User selects team member from dropdown
    ↓
User clicks "Assign" button
    ↓
Dialog calls onAssign prop
    ↓
RelationshipTracker.handleAssignOwner()
    ↓
useCompanyRelationships.assignOwner()
    ↓
localStorage.setItem('company_relationship_{id}', data)
    ↓
RelationshipTracker.loadData()
    ↓
Component state updates with new owner
    ↓
UI shows new owner in badge
    ↓
Dialog closes
```

### Example 2: Logging Activity with Participants

```
User fills out activity form (call/meeting)
    ↓
User adds participants via ParticipantsSelector
    ↓
User selects team members and assigns roles
    ↓
User submits form
    ↓
ActivityForm.handleSubmit()
    ↓
Metadata includes participants array
    ↓
Parent component receives activity data
    ↓
Parent calls logContactActivity()
    ↓
useCompanyRelationships.logContactActivity()
    ↓
Updates both:
  • company_relationship_{id} (last contact)
  • company_activities_{id} (timeline)
    ↓
RelationshipTracker refreshes data
    ↓
UI shows updated last contact info
    ↓
Timeline shows new activity
    ↓
Team activity stats recalculated
```

### Example 3: Viewing Team Activity

```
User opens company detail page
    ↓
CompanyDetail renders
    ↓
RelationshipTracker mounts
    ↓
useEffect triggers fetchRelationshipData()
    ↓
Hook loads from localStorage:
  • company_relationship_{id}
  • company_activities_{id}
    ↓
Calculates team statistics:
  • Groups activities by user
  • Counts activities per person
  • Finds last activity date
  • Collects activity types
    ↓
Returns data to component
    ↓
Component sets state:
  • relationship
  • teamActivity
  • activityTimeline
    ↓
TeamActivityList renders with data
    ↓
User can sort by count or recency
    ↓
Sort toggles, list re-sorts
    ↓
UI updates immediately (no data fetch)
```

## Component Dependencies

```
RelationshipTracker
├── Requires:
│   ├── companyId (string)
│   ├── companyName (string)
│   ├── teamMembers (TeamMember[])
│   └── currentUserId? (string)
├── Uses:
│   ├── useCompanyRelationships hook
│   ├── TeamActivityList component
│   └── AssignOwnerDialog component
└── Provides:
    ├── Owner management UI
    ├── Contact tracking display
    └── Activity timeline view

AssignOwnerDialog
├── Requires:
│   ├── open (boolean)
│   ├── onOpenChange (function)
│   ├── companyName (string)
│   ├── teamMembers (TeamMember[])
│   ├── onAssign (async function)
│   └── onUnassign? (async function)
├── Uses:
│   ├── Dialog (shadcn/ui)
│   ├── Select (shadcn/ui)
│   └── Avatar (shadcn/ui)
└── Provides:
    └── Owner selection interface

TeamActivityList
├── Requires:
│   └── activities (TeamMemberActivity[])
├── Uses:
│   ├── Card components
│   ├── Avatar component
│   └── Badge component
└── Provides:
    ├── Sorted activity list
    ├── Member rankings
    └── Activity statistics

ParticipantsSelector
├── Requires:
│   ├── teamMembers (TeamMember[])
│   ├── onChange (function)
│   ├── selectedParticipants? (Participant[])
│   ├── currentUserId? (string)
│   └── organizerRequired? (boolean)
├── Uses:
│   ├── Select component
│   ├── Avatar component
│   └── Badge component
└── Provides:
    ├── Multi-select interface
    ├── Role management
    └── Participant list
```

## Styling Architecture

```
Component Styles
├── Tailwind Utilities
│   ├── Layout (flex, grid, gap)
│   ├── Spacing (p-, m-, space-)
│   ├── Typography (text-, font-)
│   └── Colors (bg-, text-, border-)
├── shadcn/ui Components
│   ├── Card (container)
│   ├── Badge (status)
│   ├── Avatar (user)
│   ├── Button (actions)
│   ├── Dialog (modal)
│   └── Select (dropdown)
└── Custom Classes
    ├── Color Themes
    │   ├── Owner: blue-*
    │   ├── Contact: green-*
    │   ├── Activity: purple-*
    │   └── Warning: red-*
    └── Responsive
        ├── Mobile: default
        ├── Tablet: md:
        └── Desktop: lg:
```

## Integration Points

```
Your Application
├── Company Detail Page
│   └── Passes: teamMembers, currentUserId
│       ↓
│   CompanyDetail Component
│       └── Renders: RelationshipTracker
│
├── Company List/Grid Page
│   └── Fetches: relationship data
│       ↓
│   CompanyCard Component
│       └── Shows: owner, last contact
│
└── Activity Forms
    └── Passes: teamMembers, currentUserId
        ↓
    ActivityForm Component
        └── Includes: ParticipantsSelector
```

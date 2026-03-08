# Relationship Tracking UI Components

This document describes the new relationship tracking features added to SponsorFlow.

## Overview

The relationship tracking system allows teams to:
- Assign team members as relationship owners for companies
- Track who last contacted each company and when
- View team activity and engagement with companies
- Add multiple participants to activities (calls, meetings)
- See activity timelines and collaboration history

## New Components

### 1. RelationshipTracker (`/components/companies/relationship-tracker.tsx`)

Main component that displays comprehensive relationship information for a company.

**Features:**
- Shows assigned relationship owner with avatar
- Displays last contact information (who, when, type)
- Lists all team members who've contacted the company
- Shows activity counts per person
- Displays recent activity timeline
- Button to assign/reassign relationship owner

**Props:**
```typescript
interface RelationshipTrackerProps {
  companyId: string;
  companyName: string;
  teamMembers: TeamMember[];
  currentUserId?: string;
  className?: string;
}
```

**Usage:**
```tsx
<RelationshipTracker
  companyId="company-123"
  companyName="Acme Corp"
  teamMembers={teamMembers}
  currentUserId="user-456"
/>
```

### 2. AssignOwnerDialog (`/components/companies/assign-owner-dialog.tsx`)

Dialog component for assigning or reassigning the relationship owner.

**Features:**
- Shows current owner (if assigned)
- Dropdown to select new owner from active team members
- Preview of selected team member
- Ability to unassign owner
- Visual confirmation of changes

**Props:**
```typescript
interface AssignOwnerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  companyName: string;
  currentOwnerId?: string;
  currentOwnerName?: string;
  teamMembers: TeamMember[];
  onAssign: (userId: string, userName: string, userAvatar?: string) => Promise<void>;
  onUnassign?: () => Promise<void>;
}
```

### 3. TeamActivityList (`/components/companies/team-activity-list.tsx`)

Component that displays team member activity in a sortable list.

**Features:**
- Shows each team member's activity count
- Displays last activity timestamp
- Shows activity type badges (email, call, meeting, note)
- Sortable by activity count or recency
- Rankings for top contributors
- Summary statistics

**Props:**
```typescript
interface TeamActivityListProps {
  activities: TeamMemberActivity[];
  className?: string;
}
```

### 4. ParticipantsSelector (`/components/activities/participants-selector.tsx`)

Multi-select component for adding participants to activities.

**Features:**
- Add multiple team members as participants
- Assign roles: organizer, attendee, or CC
- Auto-selects current user as organizer for meetings
- Only one organizer allowed at a time
- Visual role badges with color coding
- Remove participants (except required organizer)

**Props:**
```typescript
interface ParticipantsSelectorProps {
  teamMembers: TeamMember[];
  currentUserId?: string;
  selectedParticipants?: Participant[];
  onChange: (participants: Participant[]) => void;
  organizerRequired?: boolean;
  className?: string;
}
```

**Usage:**
```tsx
<ParticipantsSelector
  teamMembers={teamMembers}
  currentUserId="user-123"
  selectedParticipants={participants}
  onChange={setParticipants}
  organizerRequired={true}
/>
```

## Updated Components

### CompanyDetail (`/components/companies/company-detail.tsx`)

**New Props:**
- `teamMembers?: TeamMember[]` - List of team members for relationship tracking
- `currentUserId?: string` - Current user ID for auto-selection

**Changes:**
- Added RelationshipTracker component
- Shows relationship owner badge
- Displays last contact info prominently
- Added "Team Activity" section

### CompanyCard (`/components/companies/company-card.tsx`)

**New Props:**
- `relationship?: CompanyRelationship` - Relationship data for the company

**Changes:**
- Shows small avatar of assigned person next to company name
- Displays "Last contact: X days ago by [Name]" badge
- Shows relationship owner name
- Color-coded contact freshness indicators

### ActivityForm (`/components/activities/activity-form.tsx`)

**New Props:**
- `teamMembers?: TeamMember[]` - Team members for participant selection
- `currentUserId?: string` - Current user ID

**Changes:**
- Added ParticipantsSelector for calls and meetings
- Stores participants in activity metadata
- Auto-selects current user as organizer for meetings
- Removed manual attendees text input

## New Hook

### useCompanyRelationships (`/hooks/use-company-relationships.ts`)

Custom hook for managing company relationship data.

**Functions:**

```typescript
// Fetch all relationship data for a company
fetchRelationshipData(companyId: string): Promise<RelationshipData | null>

// Assign a relationship owner
assignOwner(
  companyId: string,
  userId: string,
  userName: string,
  userAvatar?: string
): Promise<boolean>

// Unassign the relationship owner
unassignOwner(companyId: string): Promise<boolean>

// Get team activity for a company
getTeamActivity(companyId: string): Promise<TeamMemberActivity[]>

// Add participants to an activity
addActivityParticipants(
  activityId: string,
  participants: Array<{ userId: string; userName: string; userAvatar?: string; role: ParticipantRole }>
): Promise<boolean>

// Log a contact activity
logContactActivity(
  companyId: string,
  activity: { id, userId, userName, userAvatar?, activityType, subject, participants? }
): Promise<boolean>
```

**Usage:**
```tsx
const {
  loading,
  error,
  fetchRelationshipData,
  assignOwner,
  logContactActivity
} = useCompanyRelationships();

// Fetch relationship data
const data = await fetchRelationshipData('company-123');

// Assign owner
await assignOwner('company-123', 'user-456', 'John Doe', 'avatar.jpg');

// Log activity
await logContactActivity('company-123', {
  id: 'activity-789',
  userId: 'user-456',
  userName: 'John Doe',
  activityType: 'call',
  subject: 'Discussed sponsorship opportunities'
});
```

## New Types

### Added to `/types/company.ts`:

```typescript
interface CompanyRelationship {
  assigned_to?: string;
  assigned_to_name?: string;
  assigned_to_avatar?: string;
  last_contact_at?: string;
  last_contact_by?: string;
  last_contact_by_name?: string;
  last_contact_type?: string;
}

type ParticipantRole = 'organizer' | 'attendee' | 'cc';

interface ActivityParticipant {
  id: string;
  activity_id: string;
  user_id: string;
  user_name: string;
  user_avatar?: string;
  role: ParticipantRole;
}

interface TeamMemberActivity {
  user_id: string;
  user_name: string;
  user_avatar?: string;
  activity_count: number;
  last_activity_at: string;
  activity_types: string[];
}
```

## Data Storage

Currently uses localStorage for demo purposes with the following keys:

- `company_relationship_{companyId}` - Stores relationship data
- `company_activities_{companyId}` - Stores activity timeline
- `activity_participants_{activityId}` - Stores activity participants

### Migration to Backend

When integrating with a backend API, replace localStorage calls in:
1. `hooks/use-company-relationships.ts` - All CRUD operations
2. Update the hook to call your API endpoints instead

Example API endpoints needed:
```
GET    /api/companies/:id/relationship
PUT    /api/companies/:id/relationship/owner
DELETE /api/companies/:id/relationship/owner
GET    /api/companies/:id/team-activity
POST   /api/activities/:id/participants
POST   /api/companies/:id/activities
```

## Example Integration

### In a Company Detail Page:

```tsx
'use client';

import { useState, useEffect } from 'react';
import { CompanyDetail } from '@/components/companies/company-detail';
import { useCompanies } from '@/hooks/use-companies';

export default function CompanyPage({ params }: { params: { id: string } }) {
  const [company, setCompany] = useState(null);
  const [teamMembers, setTeamMembers] = useState([]);
  const { getCompanyWithContacts } = useCompanies();

  useEffect(() => {
    // Load company data
    const data = getCompanyWithContacts(params.id);
    setCompany(data);

    // Load team members (from your team management system)
    loadTeamMembers();
  }, [params.id]);

  return (
    <CompanyDetail
      company={company}
      contacts={company?.contacts || []}
      teamMembers={teamMembers}
      currentUserId={currentUser.id}
      onEdit={handleEdit}
      onAddContact={handleAddContact}
    />
  );
}
```

### In a Company List/Grid:

```tsx
'use client';

import { CompanyCard } from '@/components/companies/company-card';
import { useCompanyRelationships } from '@/hooks/use-company-relationships';

export function CompanyGrid({ companies }: { companies: Company[] }) {
  const { fetchRelationshipData } = useCompanyRelationships();
  const [relationships, setRelationships] = useState<Map<string, CompanyRelationship>>(new Map());

  useEffect(() => {
    // Load relationships for all companies
    companies.forEach(async (company) => {
      const data = await fetchRelationshipData(company.id);
      if (data) {
        setRelationships(prev => new Map(prev).set(company.id, data.relationship));
      }
    });
  }, [companies]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {companies.map(company => (
        <CompanyCard
          key={company.id}
          company={company}
          relationship={relationships.get(company.id)}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      ))}
    </div>
  );
}
```

## Styling & Theming

All components use the existing shadcn/ui design system with:
- Consistent color coding (blue for owners, green for recent contact)
- Responsive layouts
- Dark mode support (through CSS variables)
- Loading states with skeletons
- Empty states with helpful messages
- Error handling with retry options

## Performance Considerations

1. **Lazy Loading**: RelationshipTracker only loads data when rendered
2. **Caching**: Consider implementing query caching with React Query/SWR
3. **Pagination**: Activity timeline shows only last 10 activities by default
4. **Debouncing**: Consider debouncing participant selection in forms
5. **Memoization**: Use React.memo for expensive list items

## Future Enhancements

Potential improvements:
- Real-time updates using WebSockets
- Activity filtering and search
- Export activity reports
- Bulk assignment operations
- Activity templates
- Automated relationship scoring
- Reminder integration (notify owner of stale relationships)
- Integration with calendar for meeting participants
- Email sync for automatic participant detection

## Testing

Test coverage should include:
- Assigning/unassigning owners
- Adding/removing participants
- Sorting team activity
- Empty states
- Loading states
- Error states
- Role changes (organizer switching)
- Permission checks (can't remove required organizer)

## Accessibility

All components include:
- ARIA labels and roles
- Keyboard navigation support
- Focus management in dialogs
- Screen reader announcements
- Color contrast compliance
- Touch target sizing (44px minimum)

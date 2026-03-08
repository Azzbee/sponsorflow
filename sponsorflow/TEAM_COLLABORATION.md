# Team Collaboration Features

This document provides a comprehensive overview of the team collaboration features implemented in SponsorFlow.

## Table of Contents

1. [Overview](#overview)
2. [Team Management](#team-management)
3. [Role-Based Permissions](#role-based-permissions)
4. [Collaboration Features](#collaboration-features)
5. [Notifications](#notifications)
6. [Components Reference](#components-reference)
7. [Integration Guide](#integration-guide)

## Overview

SponsorFlow includes a complete team collaboration system that enables:

- Multi-user team management with role-based access control
- Real-time presence and activity tracking
- Deal assignment and workload balancing
- Commenting and @mentions on deals
- Comprehensive notification system
- Team performance metrics and analytics

## Team Management

### Team Pages

#### `/settings/team`
Main team management page with tabs for:
- **Members**: View and manage all team members
- **Presence**: See who's online and what they're viewing
- **Activity**: Team-wide activity feed

#### `/settings/team/invite`
Invite new team members via email with:
- Batch invitations
- Role assignment
- Pending invitations management
- Invitation expiry (7 days)

#### `/settings/team/[id]`
Individual member detail page with:
- Member profile and statistics
- Activity history
- Role management
- Member removal

### Team Member Structure

```typescript
interface TeamMember {
  id: string;
  userId: string;
  organizationId: string;
  email: string;
  name: string;
  avatar?: string;
  role: TeamRole;
  status: MemberStatus;
  presenceStatus: PresenceStatus;
  lastSeenAt: Date;
  currentlyViewing?: {
    type: 'deal' | 'company' | 'template';
    id: string;
    name: string;
  };
  joinedAt: Date;
  invitedBy: string;
  bio?: string;
  timezone?: string;
  outOfOffice?: {
    enabled: boolean;
    startDate: Date;
    endDate: Date;
    delegateTo?: string;
    message?: string;
  };
}
```

## Role-Based Permissions

### Available Roles

1. **Owner**
   - Full access to everything
   - Billing management
   - Organization deletion
   - All admin capabilities

2. **Admin**
   - Manage users and roles
   - All data operations
   - Cannot access billing or delete organization

3. **Member**
   - Create and edit deals, companies, templates
   - Cannot manage users or change roles
   - Cannot delete deals

4. **Viewer**
   - Read-only access to all data
   - Cannot create, edit, or delete anything

### Permission System

Located in `/lib/permissions.ts`, the system provides:

```typescript
// Check if user has specific permission
hasPermission(role: TeamRole, permission: keyof TeamPermissions): boolean

// Check if user can perform action on resource
canPerformAction(
  role: TeamRole,
  action: 'view' | 'create' | 'edit' | 'delete',
  resource: 'deal' | 'member' | 'template' | 'billing' | 'settings'
): boolean

// Check if user can modify another user's role
canModifyRole(actorRole: TeamRole, targetRole: TeamRole): boolean
```

## Collaboration Features

### 1. Deal Assignment

**Component**: `AssigneeSelector`

Allows assigning deals to team members with:
- Search functionality
- Availability checking (filters out-of-office members)
- Visual member selection

```typescript
<AssigneeSelector
  members={members}
  selectedMemberId={assigneeId}
  onSelect={(id) => setAssigneeId(id)}
  placeholder="Assign to..."
/>
```

### 2. Bulk Assignment

**Component**: `BulkAssignDialog`

Assign multiple deals at once:
- Select multiple deals
- Choose assignee
- Optional notification message
- Summary of total value and deal count

### 3. Comments and @Mentions

**Component**: `DealComments`

Add comments to deals with:
- @mention team members
- Edit and delete own comments
- Automatic notification on mentions
- Rich text rendering

```typescript
<DealComments
  dealId={dealId}
  comments={comments}
  currentUserId={userId}
  members={members}
  onAddComment={handleAddComment}
  onEditComment={handleEditComment}
  onDeleteComment={handleDeleteComment}
/>
```

### 4. Deal Locking

**Component**: `DealLockIndicator`

Prevents simultaneous editing:
- 30-minute automatic timeout
- Visual indicator when deal is locked
- Shows who is editing
- Auto-release on timeout

```typescript
const lock = createDealLock(dealId, userId, userName, 30);
<DealLockIndicator lock={lock} />
```

### 5. Team Presence

**Component**: `TeamPresence`

Real-time team status:
- Online/offline/away/busy indicators
- Currently viewing information
- Last seen timestamps

### 6. Activity Feed

**Component**: `TeamActivityFeed`

Track all team actions:
- Filter by member, action type, or date
- Search functionality
- Auto-refresh capability
- Real-time updates (with polling)

```typescript
<TeamActivityFeed
  activities={activities}
  members={members}
  onRefresh={handleRefresh}
  autoRefresh={true}
  refreshInterval={30}
/>
```

### 7. Workload Balancing

**Component**: `TeamWorkload`

Monitor and balance team capacity:
- Utilization scores (0-100%)
- Suggested actions (assign more, redistribute, balanced)
- Active deals and pipeline value per member
- Redistribution recommendations

```typescript
const workloads = calculateTeamWorkload(
  members,
  dealsPerMember,
  valuePerMember
);

<TeamWorkload
  workloads={workloads}
  memberAvatars={avatars}
  onReassign={handleReassign}
  onAssignMore={handleAssignMore}
/>
```

### 8. Performance Metrics

**Component**: `TeamPerformanceMetrics`

Track team and individual performance:
- Top performers leaderboard
- Total revenue and deals won
- Average conversion rates
- Individual member breakdowns

## Notifications

### Notification System

**Components**:
- `NotificationBell`: Icon with unread count badge
- `NotificationDropdown`: Scrollable list of notifications
- `NotificationItem`: Individual notification display

### Notification Types

```typescript
type NotificationType =
  | 'deal_assigned'
  | 'deal_unassigned'
  | 'mentioned'
  | 'comment_added'
  | 'deal_stage_changed'
  | 'reminder_due'
  | 'reminder_overdue'
  | 'team_invite'
  | 'member_joined'
  | 'member_left'
  | 'deal_locked'
  | 'deal_unlocked';
```

### Creating Notifications

```typescript
import { createNotification } from '@/lib/team-utils';

const notification = createNotification(
  userId,
  'deal_assigned',
  'New deal assigned',
  'John Doe assigned "Tech Corp" to you',
  { dealId: 'deal-123' }
);
```

## Components Reference

### Team Components (`/components/team/`)

1. **MemberCard** - Display individual team member with stats
2. **MemberList** - Grid of team members with search/filters
3. **InviteForm** - Multi-email invitation form
4. **RoleSelector** - Dropdown for role selection
5. **MemberActivity** - Recent activity by member
6. **TeamPresence** - Online/offline status list
7. **AssigneeSelector** - Deal assignment dropdown
8. **DealComments** - Comments thread with @mentions
9. **DealLockIndicator** - Shows who's editing
10. **TeamPerformanceMetrics** - Performance dashboard
11. **BulkAssignDialog** - Assign multiple deals
12. **TeamActivityFeed** - Filterable activity stream
13. **TeamWorkload** - Workload distribution view

### Notification Components (`/components/notifications/`)

1. **NotificationBell** - Bell icon with badge
2. **NotificationDropdown** - Notifications panel
3. **NotificationItem** - Single notification display

## Integration Guide

### 1. Setting Up Team Management

```typescript
import { mockTeamMembers, mockMemberStats } from '@/lib/mock-team-data';
import { MemberList } from '@/components/team/member-list';

function TeamPage() {
  const [members] = useState(mockTeamMembers);
  const [stats] = useState(mockMemberStats);
  const currentUserRole = 'owner'; // From auth context

  return (
    <MemberList
      members={members}
      memberStats={stats}
      currentUserRole={currentUserRole}
      onInvite={() => router.push('/settings/team/invite')}
      onEdit={handleEdit}
      onRemove={handleRemove}
    />
  );
}
```

### 2. Adding Comments to Deals

```typescript
import { DealComments } from '@/components/team/deal-comments';
import { parseMentions } from '@/lib/team-utils';

const handleAddComment = async (content: string, mentions: string[]) => {
  const newComment = {
    id: generateId(),
    dealId,
    memberId: currentUserId,
    memberName: currentUser.name,
    content,
    mentions,
    createdAt: new Date(),
    edited: false,
  };

  // Save to database
  await saveComment(newComment);

  // Send notifications to mentioned users
  for (const mentionedId of mentions) {
    await createNotification(
      mentionedId,
      'mentioned',
      'You were mentioned',
      `${currentUser.name} mentioned you in a comment`
    );
  }
};
```

### 3. Implementing Deal Locks

```typescript
import { createDealLock, isDealLocked } from '@/lib/team-utils';
import { DealLockIndicator } from '@/components/team/deal-lock-indicator';

function DealEditor({ dealId }) {
  const [lock, setLock] = useState<DealLock | null>(null);

  useEffect(() => {
    // Check if deal is locked
    const existingLock = getDealLock(dealId, allLocks);
    if (existingLock && existingLock.lockedBy !== currentUserId) {
      setLock(existingLock);
    } else {
      // Acquire lock
      const newLock = createDealLock(dealId, currentUserId, userName);
      setLock(newLock);
      // Save to database
    }

    return () => {
      // Release lock on unmount
      releaseLock(dealId);
    };
  }, [dealId]);

  if (lock && lock.lockedBy !== currentUserId) {
    return <DealLockIndicator lock={lock} />;
  }

  return <DealEditForm />;
}
```

### 4. Workload Balancing

```typescript
import { calculateTeamWorkload, findBestAssignee } from '@/lib/team-utils';
import { TeamWorkload } from '@/components/team/team-workload';

function WorkloadManager() {
  const workloads = calculateTeamWorkload(
    members,
    dealsPerMember,
    valuePerMember
  );

  // Find best member for new assignment
  const bestAssignee = findBestAssignee(workloads);

  const handleAutoAssign = (dealId: string) => {
    if (bestAssignee) {
      assignDeal(dealId, bestAssignee.memberId);
    }
  };

  return <TeamWorkload workloads={workloads} />;
}
```

## Mock Data

For development and testing, use the mock data from `/lib/mock-team-data.ts`:

```typescript
import {
  mockTeamMembers,
  mockMemberStats,
  mockTeamActivities,
  mockNotifications,
  mockDealComments,
  mockTeamWorkload,
} from '@/lib/mock-team-data';
```

## Next Steps

To integrate these features with a real backend:

1. Replace mock data with API calls to your backend
2. Implement WebSocket connections for real-time presence
3. Set up notification delivery (email, push, in-app)
4. Add database schemas for team data
5. Implement authentication and session management
6. Add audit logging for team actions
7. Set up analytics tracking

## Best Practices

1. **Permissions**: Always check permissions before allowing actions
2. **Notifications**: Be selective - don't spam users with too many notifications
3. **Presence**: Update presence status when users navigate or become inactive
4. **Locks**: Release locks promptly to avoid blocking other users
5. **Workload**: Review and rebalance regularly, especially after adding new members
6. **Activity**: Log all significant actions for audit trail
7. **Comments**: Sanitize input to prevent XSS attacks

## Support

For questions or issues with team collaboration features, please refer to the component documentation or contact the development team.

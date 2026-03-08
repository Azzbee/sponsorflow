# Team Collaboration - Quick Start Guide

## 🚀 Getting Started in 5 Minutes

### 1. View Team Members

```typescript
import { MemberList } from '@/components/team/member-list';
import { mockTeamMembers, mockMemberStats } from '@/lib/mock-team-data';

export default function TeamPage() {
  return (
    <MemberList
      members={mockTeamMembers}
      memberStats={mockMemberStats}
      currentUserRole="admin"
    />
  );
}
```

### 2. Check Permissions

```typescript
import { hasPermission } from '@/lib/permissions';

const canInvite = hasPermission('admin', 'canInviteMembers'); // true
const canDelete = hasPermission('member', 'canDeleteDeals'); // false
```

### 3. Assign a Deal

```typescript
import { AssigneeSelector } from '@/components/team/assignee-selector';

<AssigneeSelector
  members={members}
  selectedMemberId={assigneeId}
  onSelect={setAssigneeId}
/>
```

### 4. Add Comments

```typescript
import { DealComments } from '@/components/team/deal-comments';

<DealComments
  dealId="deal-123"
  comments={comments}
  currentUserId={userId}
  members={members}
  onAddComment={handleAddComment}
/>
```

### 5. Show Notifications

```typescript
import { NotificationBell } from '@/components/notifications/notification-bell';
import { mockNotifications } from '@/lib/mock-team-data';

<NotificationBell
  notifications={mockNotifications}
  onMarkAsRead={handleMarkAsRead}
/>
```

## 📁 Key Files

| File | Purpose |
|------|---------|
| `/types/team.ts` | All type definitions |
| `/lib/permissions.ts` | Permission system |
| `/lib/team-utils.ts` | Helper functions |
| `/lib/mock-team-data.ts` | Sample data |

## 🎯 Common Tasks

### Invite a Member

Navigate to: `/settings/team/invite`

Or programmatically:
```typescript
router.push('/settings/team/invite');
```

### Check User Role

```typescript
const role = currentUser.role; // 'owner' | 'admin' | 'member' | 'viewer'
```

### Calculate Workload

```typescript
import { calculateTeamWorkload } from '@/lib/team-utils';

const workloads = calculateTeamWorkload(
  members,
  dealsPerMember,
  valuePerMember
);
```

### Create Notification

```typescript
import { createNotification } from '@/lib/team-utils';

const notification = createNotification(
  userId,
  'deal_assigned',
  'New Deal',
  'You have been assigned a new deal'
);
```

## 🎨 Available Components

### Team Components
- `MemberCard` - Single member display
- `MemberList` - Team roster
- `InviteForm` - Invite members
- `AssigneeSelector` - Assign deals
- `DealComments` - Comments with @mentions
- `TeamPresence` - Online status
- `TeamActivityFeed` - Activity log
- `TeamWorkload` - Workload balancing
- `TeamPerformanceMetrics` - Performance stats

### Notification Components
- `NotificationBell` - Bell icon
- `NotificationDropdown` - Notification panel
- `NotificationItem` - Single notification

## 🔐 Permission Levels

| Role | Can View | Can Edit | Can Manage Users | Can Billing |
|------|----------|----------|------------------|-------------|
| Owner | ✓ | ✓ | ✓ | ✓ |
| Admin | ✓ | ✓ | ✓ | ✗ |
| Member | ✓ | ✓ | ✗ | ✗ |
| Viewer | ✓ | ✗ | ✗ | ✗ |

## 📊 Mock Data

All available in `/lib/mock-team-data.ts`:

```typescript
import {
  mockTeamMembers,      // 5 team members
  mockMemberStats,      // Performance stats
  mockTeamActivities,   // Recent activities
  mockNotifications,    // Sample notifications
  mockDealComments,     // Deal comments
  mockTeamWorkload,     // Workload data
} from '@/lib/mock-team-data';
```

## 🔗 Main Pages

- Team Overview: `/settings/team`
- Invite Members: `/settings/team/invite`
- Member Detail: `/settings/team/[id]`

## 💡 Pro Tips

1. Always check permissions before showing UI elements
2. Use mock data for development/testing
3. Filter out-of-office members when assigning
4. Show presence indicators for better UX
5. Enable auto-refresh for activity feeds

## 📚 Full Documentation

- **Complete Guide**: `TEAM_COLLABORATION.md`
- **Implementation**: `TEAM_IMPLEMENTATION_COMPLETE.md`
- **Feature List**: `TEAM_FEATURES_SUMMARY.md`

## 🆘 Quick Help

**Problem**: Permissions not working
**Solution**: Check `currentUserRole` is set correctly

**Problem**: Comments not saving
**Solution**: Implement `onAddComment` callback

**Problem**: Notifications not showing
**Solution**: Verify notification format matches `Notification` type

---

Need more help? Check the full documentation files or component source code.

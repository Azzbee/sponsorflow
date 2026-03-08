/**
 * Team collaboration type definitions for SponsorFlow
 */

export type TeamRole = 'owner' | 'admin' | 'member' | 'viewer';

export type InviteStatus = 'pending' | 'accepted' | 'expired' | 'revoked';

export type MemberStatus = 'active' | 'inactive' | 'suspended';

export type PresenceStatus = 'online' | 'offline' | 'away' | 'busy';

export interface TeamMember {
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

export interface TeamInvite {
  id: string;
  organizationId: string;
  email: string;
  role: TeamRole;
  status: InviteStatus;
  invitedBy: string;
  invitedByName: string;
  createdAt: Date;
  expiresAt: Date;
  acceptedAt?: Date;
  token: string;
}

export interface TeamMemberStats {
  memberId: string;
  dealsCreated: number;
  dealsWon: number;
  dealsPending: number;
  totalValue: number;
  wonValue: number;
  conversionRate: number;
  activitiesCount: number;
  averageResponseTime: number; // in hours
  lastActivityAt?: Date;
}

export interface TeamActivity {
  id: string;
  memberId: string;
  memberName: string;
  memberAvatar?: string;
  action: TeamActivityAction;
  targetType: 'deal' | 'company' | 'template' | 'reminder' | 'member';
  targetId: string;
  targetName: string;
  metadata?: {
    oldValue?: any;
    newValue?: any;
    comment?: string;
    mentions?: string[];
    [key: string]: any;
  };
  createdAt: Date;
}

export type TeamActivityAction =
  | 'created'
  | 'updated'
  | 'deleted'
  | 'assigned'
  | 'unassigned'
  | 'commented'
  | 'mentioned'
  | 'moved'
  | 'archived'
  | 'invited'
  | 'removed';

export interface DealComment {
  id: string;
  dealId: string;
  memberId: string;
  memberName: string;
  memberAvatar?: string;
  content: string;
  mentions: string[]; // Array of member IDs
  createdAt: Date;
  updatedAt?: Date;
  edited: boolean;
}

export interface DealLock {
  dealId: string;
  lockedBy: string;
  lockedByName: string;
  lockedAt: Date;
  expiresAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  actionUrl?: string;
  metadata?: {
    dealId?: string;
    companyId?: string;
    memberId?: string;
    commentId?: string;
    [key: string]: any;
  };
  createdAt: Date;
  readAt?: Date;
}

export type NotificationType =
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

export interface TeamPermissions {
  canViewDeals: boolean;
  canCreateDeals: boolean;
  canEditDeals: boolean;
  canDeleteDeals: boolean;
  canAssignDeals: boolean;
  canViewMembers: boolean;
  canInviteMembers: boolean;
  canEditMembers: boolean;
  canRemoveMembers: boolean;
  canManageRoles: boolean;
  canViewBilling: boolean;
  canManageBilling: boolean;
  canDeleteOrganization: boolean;
  canManageTemplates: boolean;
  canManageSettings: boolean;
}

export interface TeamWorkload {
  memberId: string;
  memberName: string;
  activeDeals: number;
  totalValue: number;
  averageDealValue: number;
  utilizationScore: number; // 0-100
  suggestedAction?: 'assign_more' | 'redistribute' | 'balanced';
}

export interface TeamGoal {
  id: string;
  organizationId: string;
  name: string;
  description?: string;
  targetType: 'revenue' | 'deals' | 'conversion_rate';
  targetValue: number;
  currentValue: number;
  period: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  startDate: Date;
  endDate: Date;
  members: string[]; // member IDs, empty for org-wide
  createdBy: string;
  createdAt: Date;
}

export interface BulkAssignOperation {
  dealIds: string[];
  assignTo: string;
  notify: boolean;
  message?: string;
}

export interface ActivityFilter {
  memberIds?: string[];
  types?: TeamActivityAction[];
  targetTypes?: Array<'deal' | 'company' | 'template' | 'reminder' | 'member'>;
  dateFrom?: Date;
  dateTo?: Date;
  search?: string;
}

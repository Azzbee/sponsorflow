/**
 * Team collaboration utilities for SponsorFlow
 */

import {
  TeamMember,
  TeamWorkload,
  BulkAssignOperation,
  DealLock,
  Notification,
  NotificationType,
} from '@/types/team';

/**
 * Calculate team workload distribution
 */
export function calculateTeamWorkload(
  members: TeamMember[],
  dealsPerMember: Record<string, number>,
  valuePerMember: Record<string, number>
): TeamWorkload[] {
  const activeMembers = members.filter(
    (m) => m.status === 'active' && (m.role === 'member' || m.role === 'admin' || m.role === 'owner')
  );

  const totalDeals = Object.values(dealsPerMember).reduce((sum, count) => sum + count, 0);
  const averageDeals = totalDeals / activeMembers.length;

  return activeMembers.map((member) => {
    const activeDeals = dealsPerMember[member.id] || 0;
    const totalValue = valuePerMember[member.id] || 0;
    const averageDealValue = activeDeals > 0 ? totalValue / activeDeals : 0;

    // Utilization score based on deals relative to average (capped at 100)
    const utilizationScore = Math.min(
      100,
      averageDeals > 0 ? Math.round((activeDeals / averageDeals) * 100) : 0
    );

    let suggestedAction: 'assign_more' | 'redistribute' | 'balanced' = 'balanced';
    if (utilizationScore < 70) {
      suggestedAction = 'assign_more';
    } else if (utilizationScore > 130) {
      suggestedAction = 'redistribute';
    }

    return {
      memberId: member.id,
      memberName: member.name,
      activeDeals,
      totalValue,
      averageDealValue,
      utilizationScore,
      suggestedAction,
    };
  });
}

/**
 * Find best member to assign a deal to based on workload
 */
export function findBestAssignee(
  workloads: TeamWorkload[],
  excludeIds: string[] = []
): TeamWorkload | null {
  const available = workloads.filter((w) => !excludeIds.includes(w.memberId));

  if (available.length === 0) return null;

  // Sort by utilization score (ascending) to find least busy member
  const sorted = [...available].sort((a, b) => a.utilizationScore - b.utilizationScore);

  return sorted[0];
}

/**
 * Bulk assign deals to a member
 */
export function createBulkAssignOperation(
  dealIds: string[],
  assignTo: string,
  notify: boolean = true,
  message?: string
): BulkAssignOperation {
  return {
    dealIds,
    assignTo,
    notify,
    message,
  };
}

/**
 * Check if a deal is locked
 */
export function isDealLocked(
  dealId: string,
  locks: DealLock[],
  currentUserId: string
): boolean {
  const lock = locks.find((l) => l.dealId === dealId);

  if (!lock) return false;

  // Check if lock has expired
  if (new Date() > lock.expiresAt) {
    return false;
  }

  // Not locked if current user holds the lock
  return lock.lockedBy !== currentUserId;
}

/**
 * Get deal lock info
 */
export function getDealLock(dealId: string, locks: DealLock[]): DealLock | null {
  const lock = locks.find((l) => l.dealId === dealId);

  if (!lock) return null;

  // Check if expired
  if (new Date() > lock.expiresAt) {
    return null;
  }

  return lock;
}

/**
 * Create a deal lock (30-minute timeout by default)
 */
export function createDealLock(
  dealId: string,
  userId: string,
  userName: string,
  timeoutMinutes: number = 30
): DealLock {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + timeoutMinutes * 60 * 1000);

  return {
    dealId,
    lockedBy: userId,
    lockedByName: userName,
    lockedAt: now,
    expiresAt,
  };
}

/**
 * Parse @mentions from text
 */
export function parseMentions(text: string): string[] {
  const mentionRegex = /@(\w+)/g;
  const mentions: string[] = [];
  let match;

  while ((match = mentionRegex.exec(text)) !== null) {
    mentions.push(match[1]);
  }

  return mentions;
}

/**
 * Replace @mentions with clickable links
 */
export function formatMentions(
  text: string,
  members: TeamMember[]
): string {
  const memberMap = new Map(members.map((m) => [m.name.toLowerCase(), m]));

  return text.replace(/@(\w+)/g, (match, name) => {
    const member = memberMap.get(name.toLowerCase());
    if (member) {
      return `<a href="/settings/team/${member.id}" class="text-blue-600 hover:underline">@${name}</a>`;
    }
    return match;
  });
}

/**
 * Create a notification
 */
export function createNotification(
  userId: string,
  type: NotificationType,
  title: string,
  message: string,
  metadata?: Notification['metadata']
): Omit<Notification, 'id' | 'createdAt'> {
  return {
    userId,
    type,
    title,
    message,
    read: false,
    metadata,
    actionUrl: metadata?.dealId
      ? `/deals/${metadata.dealId}`
      : metadata?.companyId
      ? `/companies/${metadata.companyId}`
      : undefined,
  };
}

/**
 * Group notifications by date
 */
export function groupNotificationsByDate(
  notifications: Notification[]
): Record<string, Notification[]> {
  const groups: Record<string, Notification[]> = {
    today: [],
    yesterday: [],
    'this week': [],
    older: [],
  };

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);

  notifications.forEach((notification) => {
    const notifDate = new Date(notification.createdAt);

    if (notifDate >= today) {
      groups.today.push(notification);
    } else if (notifDate >= yesterday) {
      groups.yesterday.push(notification);
    } else if (notifDate >= weekAgo) {
      groups['this week'].push(notification);
    } else {
      groups.older.push(notification);
    }
  });

  return groups;
}

/**
 * Filter out-of-office members
 */
export function getAvailableMembers(members: TeamMember[]): TeamMember[] {
  const now = new Date();

  return members.filter((member) => {
    if (member.status !== 'active') return false;

    if (member.outOfOffice?.enabled) {
      const { startDate, endDate } = member.outOfOffice;
      if (now >= startDate && now <= endDate) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Get delegate for out-of-office member
 */
export function getDelegate(
  member: TeamMember,
  allMembers: TeamMember[]
): TeamMember | null {
  if (!member.outOfOffice?.enabled || !member.outOfOffice.delegateTo) {
    return null;
  }

  return allMembers.find((m) => m.id === member.outOfOffice.delegateTo) || null;
}

/**
 * Calculate team performance metrics
 */
export function calculateTeamPerformance(
  members: TeamMember[],
  dealsWonPerMember: Record<string, number>,
  revenuePerMember: Record<string, number>,
  startDate: Date,
  endDate: Date
) {
  const activeMembers = members.filter((m) => m.status === 'active');

  const totalDealsWon = Object.values(dealsWonPerMember).reduce((sum, count) => sum + count, 0);
  const totalRevenue = Object.values(revenuePerMember).reduce((sum, value) => sum + value, 0);

  const averageDealsPerMember = totalDealsWon / activeMembers.length;
  const averageRevenuePerMember = totalRevenue / activeMembers.length;

  const topPerformers = activeMembers
    .map((member) => ({
      member,
      dealsWon: dealsWonPerMember[member.id] || 0,
      revenue: revenuePerMember[member.id] || 0,
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 3);

  return {
    totalDealsWon,
    totalRevenue,
    averageDealsPerMember,
    averageRevenuePerMember,
    topPerformers,
    period: {
      startDate,
      endDate,
    },
  };
}

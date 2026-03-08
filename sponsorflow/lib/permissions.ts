/**
 * Role-based permissions system for SponsorFlow
 */

import { TeamRole, TeamPermissions } from '@/types/team';

/**
 * Define permissions for each role
 */
const ROLE_PERMISSIONS: Record<TeamRole, TeamPermissions> = {
  owner: {
    // Full access to everything
    canViewDeals: true,
    canCreateDeals: true,
    canEditDeals: true,
    canDeleteDeals: true,
    canAssignDeals: true,
    canViewMembers: true,
    canInviteMembers: true,
    canEditMembers: true,
    canRemoveMembers: true,
    canManageRoles: true,
    canViewBilling: true,
    canManageBilling: true,
    canDeleteOrganization: true,
    canManageTemplates: true,
    canManageSettings: true,
  },
  admin: {
    // Manage users and all data operations, but no billing/delete org
    canViewDeals: true,
    canCreateDeals: true,
    canEditDeals: true,
    canDeleteDeals: true,
    canAssignDeals: true,
    canViewMembers: true,
    canInviteMembers: true,
    canEditMembers: true,
    canRemoveMembers: true,
    canManageRoles: true,
    canViewBilling: false,
    canManageBilling: false,
    canDeleteOrganization: false,
    canManageTemplates: true,
    canManageSettings: true,
  },
  member: {
    // Create/edit data, no user management
    canViewDeals: true,
    canCreateDeals: true,
    canEditDeals: true,
    canDeleteDeals: false,
    canAssignDeals: false,
    canViewMembers: true,
    canInviteMembers: false,
    canEditMembers: false,
    canRemoveMembers: false,
    canManageRoles: false,
    canViewBilling: false,
    canManageBilling: false,
    canDeleteOrganization: false,
    canManageTemplates: true,
    canManageSettings: false,
  },
  viewer: {
    // Read-only access
    canViewDeals: true,
    canCreateDeals: false,
    canEditDeals: false,
    canDeleteDeals: false,
    canAssignDeals: false,
    canViewMembers: true,
    canInviteMembers: false,
    canEditMembers: false,
    canRemoveMembers: false,
    canManageRoles: false,
    canViewBilling: false,
    canManageBilling: false,
    canDeleteOrganization: false,
    canManageTemplates: false,
    canManageSettings: false,
  },
};

/**
 * Get permissions for a specific role
 */
export function getPermissions(role: TeamRole): TeamPermissions {
  return ROLE_PERMISSIONS[role];
}

/**
 * Check if a role has a specific permission
 */
export function hasPermission(
  role: TeamRole,
  permission: keyof TeamPermissions
): boolean {
  return ROLE_PERMISSIONS[role][permission];
}

/**
 * Check if role can perform action on a resource
 */
export function canPerformAction(
  role: TeamRole,
  action: 'view' | 'create' | 'edit' | 'delete',
  resource: 'deal' | 'member' | 'template' | 'billing' | 'settings'
): boolean {
  const permissions = ROLE_PERMISSIONS[role];

  switch (resource) {
    case 'deal':
      if (action === 'view') return permissions.canViewDeals;
      if (action === 'create') return permissions.canCreateDeals;
      if (action === 'edit') return permissions.canEditDeals;
      if (action === 'delete') return permissions.canDeleteDeals;
      break;
    case 'member':
      if (action === 'view') return permissions.canViewMembers;
      if (action === 'create') return permissions.canInviteMembers;
      if (action === 'edit') return permissions.canEditMembers;
      if (action === 'delete') return permissions.canRemoveMembers;
      break;
    case 'template':
      if (action === 'view') return true; // All can view
      return permissions.canManageTemplates;
    case 'billing':
      if (action === 'view') return permissions.canViewBilling;
      return permissions.canManageBilling;
    case 'settings':
      return permissions.canManageSettings;
  }

  return false;
}

/**
 * Get role hierarchy level (higher = more permissions)
 */
export function getRoleLevel(role: TeamRole): number {
  const levels: Record<TeamRole, number> = {
    owner: 4,
    admin: 3,
    member: 2,
    viewer: 1,
  };
  return levels[role];
}

/**
 * Check if one role can modify another role
 */
export function canModifyRole(
  actorRole: TeamRole,
  targetRole: TeamRole
): boolean {
  // Only owner and admin can modify roles
  if (!hasPermission(actorRole, 'canManageRoles')) {
    return false;
  }

  // Owner can modify any role
  if (actorRole === 'owner') {
    return true;
  }

  // Admin cannot modify owner or other admins
  if (actorRole === 'admin') {
    return getRoleLevel(targetRole) < getRoleLevel('admin');
  }

  return false;
}

/**
 * Check if user can assign deals to a member
 */
export function canAssignTo(
  actorRole: TeamRole,
  targetRole: TeamRole
): boolean {
  // Must have assign permission
  if (!hasPermission(actorRole, 'canAssignDeals')) {
    return false;
  }

  // Owner and admin can assign to anyone
  if (actorRole === 'owner' || actorRole === 'admin') {
    return true;
  }

  return false;
}

/**
 * Get available roles that a user can assign
 */
export function getAssignableRoles(role: TeamRole): TeamRole[] {
  if (role === 'owner') {
    return ['owner', 'admin', 'member', 'viewer'];
  }

  if (role === 'admin') {
    return ['member', 'viewer'];
  }

  return [];
}

/**
 * Format role name for display
 */
export function formatRoleName(role: TeamRole): string {
  const names: Record<TeamRole, string> = {
    owner: 'Owner',
    admin: 'Admin',
    member: 'Member',
    viewer: 'Viewer',
  };
  return names[role];
}

/**
 * Get role description
 */
export function getRoleDescription(role: TeamRole): string {
  const descriptions: Record<TeamRole, string> = {
    owner: 'Full access including billing and organization deletion',
    admin: 'Manage users and all data operations',
    member: 'Create and edit data, no user management',
    viewer: 'Read-only access to all data',
  };
  return descriptions[role];
}

/**
 * Get role badge variant for UI
 */
export function getRoleBadgeVariant(
  role: TeamRole
): 'default' | 'secondary' | 'outline' {
  const variants: Record<TeamRole, 'default' | 'secondary' | 'outline'> = {
    owner: 'default',
    admin: 'default',
    member: 'secondary',
    viewer: 'outline',
  };
  return variants[role];
}

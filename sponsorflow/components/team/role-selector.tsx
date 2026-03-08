'use client';

import { TeamRole } from '@/types/team';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { formatRoleName, getRoleDescription, getAssignableRoles } from '@/lib/permissions';
import { Shield } from 'lucide-react';

interface RoleSelectorProps {
  currentRole: TeamRole;
  selectedRole: TeamRole;
  onChange: (role: TeamRole) => void;
  disabled?: boolean;
}

export function RoleSelector({
  currentRole,
  selectedRole,
  onChange,
  disabled = false,
}: RoleSelectorProps) {
  const assignableRoles = getAssignableRoles(currentRole);

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium flex items-center gap-2">
        <Shield className="h-4 w-4" />
        Role
      </label>
      <Select
        value={selectedRole}
        onValueChange={(value) => onChange(value as TeamRole)}
        disabled={disabled}
      >
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {assignableRoles.map((role) => (
            <SelectItem key={role} value={role}>
              <div className="flex flex-col items-start">
                <span className="font-medium">{formatRoleName(role)}</span>
                <span className="text-xs text-gray-500">
                  {getRoleDescription(role)}
                </span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-xs text-gray-500">
        {getRoleDescription(selectedRole)}
      </p>
    </div>
  );
}

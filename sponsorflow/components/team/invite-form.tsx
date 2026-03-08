'use client';

import { useState } from 'react';
import { TeamRole } from '@/types/team';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, Send, Plus, X } from 'lucide-react';
import { formatRoleName, getRoleDescription, getAssignableRoles } from '@/lib/permissions';
import { Badge } from '@/components/ui/badge';

interface InviteFormProps {
  currentUserRole: TeamRole;
  onSubmit: (invites: Array<{ email: string; role: TeamRole }>) => Promise<void>;
  onCancel?: () => void;
}

interface EmailInvite {
  id: string;
  email: string;
  role: TeamRole;
}

export function InviteForm({ currentUserRole, onSubmit, onCancel }: InviteFormProps) {
  const [invites, setInvites] = useState<EmailInvite[]>([
    { id: '1', email: '', role: 'member' },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const assignableRoles = getAssignableRoles(currentUserRole);

  const addInvite = () => {
    const newId = String(Date.now());
    setInvites([...invites, { id: newId, email: '', role: 'member' }]);
  };

  const removeInvite = (id: string) => {
    if (invites.length > 1) {
      setInvites(invites.filter((invite) => invite.id !== id));
      const newErrors = { ...errors };
      delete newErrors[id];
      setErrors(newErrors);
    }
  };

  const updateInvite = (id: string, field: 'email' | 'role', value: string) => {
    setInvites(
      invites.map((invite) =>
        invite.id === id ? { ...invite, [field]: value } : invite
      )
    );
    // Clear error for this field
    if (errors[id]) {
      const newErrors = { ...errors };
      delete newErrors[id];
      setErrors(newErrors);
    }
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateInvites = () => {
    const newErrors: Record<string, string> = {};
    const emails = new Set<string>();

    invites.forEach((invite) => {
      if (!invite.email) {
        newErrors[invite.id] = 'Email is required';
      } else if (!validateEmail(invite.email)) {
        newErrors[invite.id] = 'Invalid email format';
      } else if (emails.has(invite.email.toLowerCase())) {
        newErrors[invite.id] = 'Duplicate email';
      } else {
        emails.add(invite.email.toLowerCase());
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateInvites()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(
        invites.map((invite) => ({
          email: invite.email.trim(),
          role: invite.role,
        }))
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Invite Team Members</CardTitle>
        <CardDescription>
          Send invitations to add new members to your team
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Invites List */}
        <div className="space-y-4">
          {invites.map((invite, index) => (
            <div key={invite.id} className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="flex-1 space-y-2">
                  <Label htmlFor={`email-${invite.id}`}>
                    Email {index + 1}
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id={`email-${invite.id}`}
                      type="email"
                      placeholder="colleague@company.com"
                      value={invite.email}
                      onChange={(e) =>
                        updateInvite(invite.id, 'email', e.target.value)
                      }
                      className={`pl-9 ${
                        errors[invite.id] ? 'border-red-500' : ''
                      }`}
                    />
                  </div>
                  {errors[invite.id] && (
                    <p className="text-xs text-red-500">{errors[invite.id]}</p>
                  )}
                </div>

                <div className="w-40 space-y-2">
                  <Label htmlFor={`role-${invite.id}`}>Role</Label>
                  <Select
                    value={invite.role}
                    onValueChange={(value) =>
                      updateInvite(invite.id, 'role', value)
                    }
                  >
                    <SelectTrigger id={`role-${invite.id}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {assignableRoles.map((role) => (
                        <SelectItem key={role} value={role}>
                          {formatRoleName(role)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {invites.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeInvite(invite.id)}
                    className="mt-8"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>

              {/* Role Description */}
              <div className="ml-0 pl-0">
                <p className="text-xs text-gray-500">
                  {getRoleDescription(invite.role as TeamRole)}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Add More Button */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addInvite}
          className="w-full"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Another Invite
        </Button>

        {/* Info Box */}
        <div className="p-4 bg-blue-50 rounded-lg">
          <h4 className="text-sm font-medium text-blue-900 mb-2">
            What happens next?
          </h4>
          <ul className="text-xs text-blue-700 space-y-1 list-disc list-inside">
            <li>Invitations will be sent via email</li>
            <li>Links are valid for 7 days</li>
            <li>New members can accept and set up their accounts</li>
            <li>You can manage or revoke invites anytime</li>
          </ul>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            <Send className="h-4 w-4 mr-2" />
            {isSubmitting ? 'Sending...' : `Send ${invites.length} Invite${invites.length > 1 ? 's' : ''}`}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

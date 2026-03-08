'use client';

import { Notification, NotificationType } from '@/types/team';
import { formatRelativeTime } from '@/lib/utils';
import {
  Bell,
  UserPlus,
  MessageSquare,
  AtSign,
  ArrowRight,
  Clock,
  AlertCircle,
  Lock,
  Unlock,
  UserMinus,
  Target,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface NotificationItemProps {
  notification: Notification;
  onClick?: (notification: Notification) => void;
  onMarkAsRead?: (id: string) => void;
}

export function NotificationItem({
  notification,
  onClick,
  onMarkAsRead,
}: NotificationItemProps) {
  const getIcon = (type: NotificationType) => {
    switch (type) {
      case 'deal_assigned':
        return Target;
      case 'deal_unassigned':
        return UserMinus;
      case 'mentioned':
        return AtSign;
      case 'comment_added':
        return MessageSquare;
      case 'deal_stage_changed':
        return ArrowRight;
      case 'reminder_due':
        return Bell;
      case 'reminder_overdue':
        return AlertCircle;
      case 'team_invite':
        return UserPlus;
      case 'member_joined':
        return UserPlus;
      case 'member_left':
        return UserMinus;
      case 'deal_locked':
        return Lock;
      case 'deal_unlocked':
        return Unlock;
      default:
        return Bell;
    }
  };

  const getIconColor = (type: NotificationType) => {
    switch (type) {
      case 'deal_assigned':
        return 'text-blue-600 bg-blue-50';
      case 'mentioned':
        return 'text-purple-600 bg-purple-50';
      case 'comment_added':
        return 'text-green-600 bg-green-50';
      case 'deal_stage_changed':
        return 'text-indigo-600 bg-indigo-50';
      case 'reminder_due':
        return 'text-yellow-600 bg-yellow-50';
      case 'reminder_overdue':
        return 'text-red-600 bg-red-50';
      case 'team_invite':
      case 'member_joined':
        return 'text-green-600 bg-green-50';
      case 'member_left':
      case 'deal_unassigned':
        return 'text-gray-600 bg-gray-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const Icon = getIcon(notification.type);
  const iconColorClass = getIconColor(notification.type);

  const handleClick = () => {
    if (!notification.read && onMarkAsRead) {
      onMarkAsRead(notification.id);
    }
    if (onClick) {
      onClick(notification);
    }
  };

  return (
    <div
      className={`flex gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
        notification.read
          ? 'hover:bg-gray-50'
          : 'bg-blue-50 hover:bg-blue-100'
      }`}
      onClick={handleClick}
    >
      <div
        className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${iconColorClass}`}
      >
        <Icon className="h-5 w-5" />
      </div>

      <div className="flex-1 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-medium">{notification.title}</p>
          {!notification.read && (
            <Badge variant="default" className="bg-blue-600 text-xs h-5">
              New
            </Badge>
          )}
        </div>
        <p className="text-sm text-gray-600">{notification.message}</p>
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <Clock className="h-3 w-3" />
          <span>{formatRelativeTime(notification.createdAt)}</span>
        </div>
      </div>
    </div>
  );
}

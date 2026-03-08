'use client';

import { Notification } from '@/types/team';
import { NotificationItem } from './notification-item';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CheckCheck, Settings } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface NotificationDropdownProps {
  notifications: Notification[];
  onClose: () => void;
  onMarkAsRead?: (id: string) => void;
  onMarkAllAsRead?: () => void;
  onNotificationClick?: (notification: Notification) => void;
}

export function NotificationDropdown({
  notifications,
  onClose,
  onMarkAsRead,
  onMarkAllAsRead,
  onNotificationClick,
}: NotificationDropdownProps) {
  const unreadNotifications = notifications.filter((n) => !n.read);
  const hasUnread = unreadNotifications.length > 0;

  return (
    <div className="absolute right-0 top-full mt-2 w-96 z-50">
      <Card className="shadow-lg border">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Notifications</CardTitle>
            <div className="flex items-center gap-2">
              {hasUnread && onMarkAllAsRead && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onMarkAllAsRead}
                  className="text-xs h-7"
                >
                  <CheckCheck className="h-3 w-3 mr-1" />
                  Mark all read
                </Button>
              )}
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
          {hasUnread && (
            <p className="text-xs text-gray-500">
              You have {unreadNotifications.length} unread notification
              {unreadNotifications.length !== 1 ? 's' : ''}
            </p>
          )}
        </CardHeader>
        <CardContent className="p-0">
          {notifications.length > 0 ? (
            <ScrollArea className="h-[400px]">
              <div className="px-4 pb-4 space-y-2">
                {notifications.map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                    onClick={onNotificationClick}
                    onMarkAsRead={onMarkAsRead}
                  />
                ))}
              </div>
            </ScrollArea>
          ) : (
            <div className="py-8 text-center text-gray-500">
              <p className="text-sm">No notifications yet</p>
              <p className="text-xs mt-1">
                We'll notify you when something important happens
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Backdrop to close dropdown */}
      <div
        className="fixed inset-0 -z-10"
        onClick={onClose}
      />
    </div>
  );
}

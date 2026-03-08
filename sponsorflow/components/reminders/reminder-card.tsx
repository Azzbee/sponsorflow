'use client';

import { Reminder } from '@/types/reminder';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { Clock, AlertCircle } from 'lucide-react';
import Link from 'next/link';

interface ReminderCardProps {
  reminder: Reminder;
  onToggleComplete: (id: string, completed: boolean) => void;
  showDealLink?: boolean;
}

const priorityColors = {
  low: 'bg-gray-100 text-gray-700',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-orange-100 text-orange-700',
  urgent: 'bg-red-100 text-red-700',
};

export function ReminderCard({ reminder, onToggleComplete, showDealLink = true }: ReminderCardProps) {
  const isCompleted = !!reminder.completed_at;
  const isOverdue = !isCompleted && new Date(reminder.due_at) < new Date();

  return (
    <Card className={cn('p-4', isCompleted && 'opacity-60')}>
      <div className="flex items-start gap-3">
        <Checkbox
          checked={isCompleted}
          onCheckedChange={(checked) => onToggleComplete(reminder.id, checked as boolean)}
          className="mt-1"
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <h3
                className={cn(
                  'font-medium text-sm',
                  isCompleted && 'line-through text-muted-foreground'
                )}
              >
                {reminder.title}
              </h3>
              {reminder.description && (
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                  {reminder.description}
                </p>
              )}
            </div>

            <Badge
              variant="outline"
              className={cn('shrink-0', priorityColors[reminder.priority])}
            >
              {reminder.priority}
            </Badge>
          </div>

          <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              {isOverdue ? (
                <AlertCircle className="h-3 w-3 text-red-500" />
              ) : (
                <Clock className="h-3 w-3" />
              )}
              <span className={cn(isOverdue && 'text-red-500 font-medium')}>
                {isOverdue ? 'Overdue' : formatDistanceToNow(reminder.due_at)}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <Avatar className="h-4 w-4">
                <AvatarImage src={reminder.assigned_to.avatar} />
                <AvatarFallback className="text-[10px]">
                  {reminder.assigned_to.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <span>{reminder.assigned_to.name}</span>
            </div>

            {showDealLink && (
              <Link
                href={`/deals/${reminder.deal_id}`}
                className="hover:underline text-blue-600"
              >
                View Deal
              </Link>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Reminder } from '@/lib/sample-data';
import { Calendar, Clock } from 'lucide-react';
import { format, formatDistanceToNow, isPast, isToday } from 'date-fns';

interface UpcomingRemindersProps {
  reminders: Reminder[];
  limit?: number;
}

const PRIORITY_COLORS = {
  high: 'bg-red-100 text-red-800 border-red-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  low: 'bg-gray-100 text-gray-800 border-gray-200',
};

export function UpcomingReminders({ reminders, limit = 5 }: UpcomingRemindersProps) {
  const upcomingReminders = [...reminders]
    .filter(r => !r.completed)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, limit);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming Reminders</CardTitle>
        <CardDescription>Tasks and follow-ups due soon</CardDescription>
      </CardHeader>
      <CardContent>
        {upcomingReminders.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No upcoming reminders
          </div>
        ) : (
          <div className="space-y-4">
            {upcomingReminders.map((reminder) => {
              const dueDate = new Date(reminder.dueDate);
              const isOverdue = isPast(dueDate) && !isToday(dueDate);

              return (
                <div key={reminder.id} className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="text-sm font-medium">{reminder.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {reminder.companyName}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className={PRIORITY_COLORS[reminder.priority]}
                    >
                      {reminder.priority}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      <span>{format(dueDate, 'MMM d, yyyy')}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className={`h-3 w-3 ${isOverdue ? 'text-red-600' : ''}`} />
                      <span className={isOverdue ? 'text-red-600 font-medium' : ''}>
                        {isOverdue ? 'Overdue' : formatDistanceToNow(dueDate, { addSuffix: true })}
                      </span>
                    </div>
                  </div>

                  {reminder.description && (
                    <p className="text-xs text-muted-foreground">
                      {reminder.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

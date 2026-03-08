'use client';

import { useState } from 'react';
import { useReminders } from '@/hooks/use-reminders';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ReminderList } from '@/components/reminders/reminder-list';
import { ReminderForm } from '@/components/reminders/reminder-form';
import { ReminderBadge } from '@/components/reminders/reminder-badge';
import { Plus, AlertCircle, Clock, Calendar } from 'lucide-react';

export default function RemindersPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { reminders, loading, toggleComplete, createReminder } = useReminders();

  // Filter reminders by status
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const overdueReminders = reminders.filter((r: any) => {
    if (r.completed_at) return false;
    const dueDate = new Date(r.due_at);
    return dueDate < today;
  });

  const todayReminders = reminders.filter((r: any) => {
    if (r.completed_at) return false;
    const dueDate = new Date(r.due_at);
    return dueDate >= today && dueDate < tomorrow;
  });

  const upcomingReminders = reminders.filter((r: any) => {
    if (r.completed_at) return false;
    const dueDate = new Date(r.due_at);
    return dueDate >= tomorrow;
  });

  const overdueLoading = loading;
  const todayLoading = loading;
  const upcomingLoading = loading;
  const toggleOverdue = toggleComplete;
  const toggleToday = toggleComplete;
  const toggleUpcoming = toggleComplete;

  const handleCreateReminder = async (reminder: any) => {
    await createReminder(reminder);
    setIsDialogOpen(false);
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Reminders</h1>
          <p className="text-muted-foreground">
            Stay on top of your follow-ups and action items
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Reminder
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Reminder</DialogTitle>
            </DialogHeader>
            <ReminderForm
              dealId="deal-1"
              currentUserId="user-1"
              currentUserName="Alex Morgan"
              onSubmit={handleCreateReminder}
              onCancel={() => setIsDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {overdueReminders.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Need immediate attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Due Today</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {todayReminders.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Complete before end of day
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming</CardTitle>
            <Calendar className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-600">
              {upcomingReminders.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Scheduled for later
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Reminders by Status */}
      <Tabs defaultValue="overdue" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overdue" className="flex items-center gap-2">
            Overdue
            <ReminderBadge count={overdueReminders.length} variant="overdue" />
          </TabsTrigger>
          <TabsTrigger value="today" className="flex items-center gap-2">
            Today
            <ReminderBadge count={todayReminders.length} variant="today" />
          </TabsTrigger>
          <TabsTrigger value="upcoming" className="flex items-center gap-2">
            Upcoming
            <ReminderBadge count={upcomingReminders.length} variant="upcoming" />
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overdue" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-600">
                <AlertCircle className="h-5 w-5" />
                Overdue Reminders
              </CardTitle>
              <CardDescription>
                These reminders are past their due date and need immediate attention
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ReminderList
                reminders={overdueReminders}
                onToggleComplete={toggleOverdue}
                isLoading={overdueLoading}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="today" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-600">
                <Clock className="h-5 w-5" />
                Due Today
              </CardTitle>
              <CardDescription>
                Complete these reminders before the end of the day
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ReminderList
                reminders={todayReminders}
                onToggleComplete={toggleToday}
                isLoading={todayLoading}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="upcoming" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Upcoming Reminders
              </CardTitle>
              <CardDescription>
                Reminders scheduled for future dates
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ReminderList
                reminders={upcomingReminders}
                onToggleComplete={toggleUpcoming}
                isLoading={upcomingLoading}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

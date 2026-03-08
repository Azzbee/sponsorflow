'use client';

import { useState } from 'react';
import { useDealDetail } from '@/hooks/use-deal-detail';
import { useActivities } from '@/hooks/use-activities';
import { useReminders } from '@/hooks/use-reminders';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ActivityFeed } from '@/components/activities/activity-feed';
import { ActivityForm } from '@/components/activities/activity-form';
import { ReminderList } from '@/components/reminders/reminder-list';
import { ReminderForm } from '@/components/reminders/reminder-form';
import { formatCurrency, formatDate, getDaysInStage } from '@/lib/utils';
import { Building2, User, Calendar, TrendingUp, Plus, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function DealDetailPage({ params }: { params: { id: string } }) {
  const { deal, isLoading: dealLoading } = useDealDetail(params.id);
  const { activities, loading: activitiesLoading, createActivity } = useActivities(params.id);
  const { reminders, loading: remindersLoading, createReminder, toggleComplete } = useReminders(params.id);

  const [isActivityDialogOpen, setIsActivityDialogOpen] = useState(false);
  const [isReminderDialogOpen, setIsReminderDialogOpen] = useState(false);

  if (dealLoading) {
    return (
      <div className="container mx-auto p-6 max-w-7xl">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3" />
          <div className="h-64 bg-muted rounded" />
        </div>
      </div>
    );
  }

  if (!deal) {
    return (
      <div className="container mx-auto p-6 max-w-7xl">
        <Card>
          <CardContent className="p-12 text-center">
            <h2 className="text-2xl font-semibold mb-2">Deal not found</h2>
            <p className="text-muted-foreground mb-4">
              The deal you're looking for doesn't exist.
            </p>
            <Link href="/pipeline">
              <Button>Go to Pipeline</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const stageColors: Record<string, string> = {
    identified: 'bg-gray-100 text-gray-700',
    contacted: 'bg-blue-100 text-blue-700',
    meeting: 'bg-purple-100 text-purple-700',
    negotiation: 'bg-orange-100 text-orange-700',
    committed: 'bg-green-100 text-green-700',
    paid: 'bg-emerald-100 text-emerald-700',
    lost: 'bg-red-100 text-red-700',
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-6">
        <Link href="/pipeline">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Pipeline
          </Button>
        </Link>

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">{deal.companyName}</h1>
            <div className="flex items-center gap-4 text-muted-foreground">
              <div className="flex items-center gap-1">
                <User className="h-4 w-4" />
                <span>{deal.contactPerson}</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>Created {formatDate(deal.createdAt)}</span>
              </div>
            </div>
          </div>

          <Badge className={stageColors[deal.stage]}>
            {deal.stage.charAt(0).toUpperCase() + deal.stage.slice(1)}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Deal Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Deal Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Amount</p>
                  <p className="text-2xl font-bold">{formatCurrency(deal.amountAsked)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Probability</p>
                  <p className="text-2xl font-bold">{deal.probability}%</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Expected Value</p>
                  <p className="text-2xl font-bold">
                    {formatCurrency((deal.amountAsked * deal.probability) / 100)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Days in Stage</p>
                  <p className="text-2xl font-bold">{getDaysInStage(deal.stageEnteredAt)}</p>
                </div>
              </div>

              {deal.notes && (
                <>
                  <Separator className="my-4" />
                  <div>
                    <p className="text-sm font-medium mb-2">Notes</p>
                    <p className="text-sm text-muted-foreground">{deal.notes}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Activity Timeline */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Activity Timeline</CardTitle>
                  <CardDescription>All activities related to this deal</CardDescription>
                </div>
                <Dialog open={isActivityDialogOpen} onOpenChange={setIsActivityDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Activity
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Add Activity</DialogTitle>
                    </DialogHeader>
                    <ActivityForm
                      dealId={params.id}
                      onSubmit={async (activity) => {
                        await createActivity(activity);
                        setIsActivityDialogOpen(false);
                      }}
                      onCancel={() => setIsActivityDialogOpen(false)}
                    />
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <ActivityFeed activities={activities} isLoading={activitiesLoading} />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Deal Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Deal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Assignee</p>
                <p className="text-sm font-medium">{deal.assignee || 'Unassigned'}</p>
              </div>
              <Separator />
              <div>
                <p className="text-sm text-muted-foreground mb-1">Last Updated</p>
                <p className="text-sm font-medium">{formatDate(deal.updatedAt)}</p>
              </div>
              <Separator />
              <div>
                <p className="text-sm text-muted-foreground mb-1">Stage Entered</p>
                <p className="text-sm font-medium">{formatDate(deal.stageEnteredAt)}</p>
              </div>
            </CardContent>
          </Card>

          {/* Reminders */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Reminders</CardTitle>
                <Dialog open={isReminderDialogOpen} onOpenChange={setIsReminderDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" variant="outline">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create Reminder</DialogTitle>
                    </DialogHeader>
                    <ReminderForm
                      dealId={params.id}
                      currentUserId="user-1"
                      currentUserName="Alex Morgan"
                      onSubmit={async (reminder) => {
                        await createReminder(reminder);
                        setIsReminderDialogOpen(false);
                      }}
                      onCancel={() => setIsReminderDialogOpen(false)}
                    />
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <ReminderList
                reminders={reminders}
                onToggleComplete={toggleComplete}
                isLoading={remindersLoading}
                showDealLink={false}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

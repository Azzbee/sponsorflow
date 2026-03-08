'use client';

import { TeamWorkload } from '@/types/team';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { formatCurrency } from '@/lib/utils';
import { BarChart3, TrendingUp, AlertCircle, CheckCircle, UserPlus } from 'lucide-react';

interface TeamWorkloadProps {
  workloads: TeamWorkload[];
  memberAvatars?: Record<string, string>;
  onReassign?: (memberId: string) => void;
  onAssignMore?: (memberId: string) => void;
}

export function TeamWorkload({
  workloads,
  memberAvatars = {},
  onReassign,
  onAssignMore,
}: TeamWorkloadProps) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getUtilizationColor = (score: number) => {
    if (score < 70) return 'text-blue-600';
    if (score > 130) return 'text-red-600';
    return 'text-green-600';
  };

  const getUtilizationBgColor = (score: number) => {
    if (score < 70) return 'bg-blue-100';
    if (score > 130) return 'bg-red-100';
    return 'bg-green-100';
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'assign_more':
        return <UserPlus className="h-4 w-4" />;
      case 'redistribute':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <CheckCircle className="h-4 w-4" />;
    }
  };

  const getActionLabel = (action: string) => {
    switch (action) {
      case 'assign_more':
        return 'Underutilized';
      case 'redistribute':
        return 'Overloaded';
      default:
        return 'Balanced';
    }
  };

  const totalDeals = workloads.reduce((sum, w) => sum + w.activeDeals, 0);
  const totalValue = workloads.reduce((sum, w) => sum + w.totalValue, 0);
  const averageUtilization =
    workloads.reduce((sum, w) => sum + w.utilizationScore, 0) / workloads.length;

  const sortedWorkloads = [...workloads].sort(
    (a, b) => b.utilizationScore - a.utilizationScore
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Team Workload
            </CardTitle>
            <CardDescription>Balance work distribution across your team</CardDescription>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold">{averageUtilization.toFixed(0)}%</p>
            <p className="text-xs text-gray-500">Avg utilization</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Summary */}
        <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
          <div>
            <p className="text-sm text-gray-500">Total Active Deals</p>
            <p className="text-xl font-bold">{totalDeals}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Pipeline Value</p>
            <p className="text-xl font-bold">{formatCurrency(totalValue)}</p>
          </div>
        </div>

        {/* Workload List */}
        <div className="space-y-4">
          {sortedWorkloads.map((workload) => (
            <div
              key={workload.memberId}
              className="border rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={memberAvatars[workload.memberId]} />
                    <AvatarFallback>
                      {getInitials(workload.memberName)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{workload.memberName}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge
                        variant="outline"
                        className={`${getUtilizationBgColor(
                          workload.utilizationScore
                        )} ${getUtilizationColor(workload.utilizationScore)}`}
                      >
                        {getActionIcon(workload.suggestedAction)}
                        <span className="ml-1">
                          {getActionLabel(workload.suggestedAction)}
                        </span>
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  {workload.suggestedAction === 'redistribute' && onReassign && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onReassign(workload.memberId)}
                    >
                      Redistribute
                    </Button>
                  )}
                  {workload.suggestedAction === 'assign_more' && onAssignMore && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onAssignMore(workload.memberId)}
                    >
                      Assign More
                    </Button>
                  )}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Utilization</span>
                  <span
                    className={`font-semibold ${getUtilizationColor(
                      workload.utilizationScore
                    )}`}
                  >
                    {workload.utilizationScore}%
                  </span>
                </div>
                <Progress
                  value={Math.min(workload.utilizationScore, 100)}
                  className="h-2"
                />
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t">
                <div>
                  <p className="text-xs text-gray-500">Active Deals</p>
                  <p className="text-lg font-semibold">{workload.activeDeals}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Total Value</p>
                  <p className="text-lg font-semibold">
                    {formatCurrency(workload.totalValue)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Avg Deal Value</p>
                  <p className="text-lg font-semibold">
                    {formatCurrency(workload.averageDealValue)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Recommendations */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-medium text-blue-900 mb-2">Recommendations</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            {sortedWorkloads.some((w) => w.suggestedAction === 'redistribute') && (
              <li>
                • Consider redistributing deals from overloaded team members to balance
                workload
              </li>
            )}
            {sortedWorkloads.some((w) => w.suggestedAction === 'assign_more') && (
              <li>
                • Some team members have capacity for additional deals
              </li>
            )}
            {sortedWorkloads.every((w) => w.suggestedAction === 'balanced') && (
              <li>
                • Team workload is well balanced across all members
              </li>
            )}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

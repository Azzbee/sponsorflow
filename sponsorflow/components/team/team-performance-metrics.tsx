'use client';

import { TeamMember, TeamMemberStats } from '@/types/team';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { formatCurrency } from '@/lib/utils';
import { TrendingUp, Target, Award, Activity } from 'lucide-react';

interface TeamPerformanceMetricsProps {
  members: TeamMember[];
  memberStats: Record<string, TeamMemberStats>;
  period?: string;
}

export function TeamPerformanceMetrics({
  members,
  memberStats,
  period = 'This Month',
}: TeamPerformanceMetricsProps) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Calculate totals
  const totalDealsWon = Object.values(memberStats).reduce(
    (sum, stats) => sum + stats.dealsWon,
    0
  );
  const totalRevenue = Object.values(memberStats).reduce(
    (sum, stats) => sum + stats.wonValue,
    0
  );
  const avgConversionRate =
    Object.values(memberStats).reduce((sum, stats) => sum + stats.conversionRate, 0) /
    Object.keys(memberStats).length;

  // Top performers
  const topPerformers = members
    .filter((m) => memberStats[m.id])
    .map((member) => ({
      member,
      stats: memberStats[member.id],
    }))
    .sort((a, b) => b.stats.wonValue - a.stats.wonValue)
    .slice(0, 5);

  const maxRevenue = topPerformers[0]?.stats.wonValue || 1;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Deals Won</CardTitle>
            <Target className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalDealsWon}</div>
            <p className="text-xs text-gray-500 mt-1">{period}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div>
            <p className="text-xs text-gray-500 mt-1">{period}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Conversion</CardTitle>
            <Activity className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgConversionRate.toFixed(1)}%</div>
            <p className="text-xs text-gray-500 mt-1">Team average</p>
          </CardContent>
        </Card>
      </div>

      {/* Top Performers */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-yellow-500" />
            Top Performers
          </CardTitle>
          <CardDescription>Ranked by revenue generated {period.toLowerCase()}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topPerformers.map((performer, index) => {
              const percentage = (performer.stats.wonValue / maxRevenue) * 100;

              return (
                <div key={performer.member.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Badge
                        variant={index === 0 ? 'default' : 'outline'}
                        className={`w-6 h-6 rounded-full flex items-center justify-center p-0 ${
                          index === 0
                            ? 'bg-yellow-500'
                            : index === 1
                            ? 'bg-gray-400'
                            : index === 2
                            ? 'bg-orange-600'
                            : ''
                        }`}
                      >
                        {index + 1}
                      </Badge>
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={performer.member.avatar} />
                        <AvatarFallback className="text-xs">
                          {getInitials(performer.member.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{performer.member.name}</p>
                        <p className="text-xs text-gray-500">
                          {performer.stats.dealsWon} deals won
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">
                        {formatCurrency(performer.stats.wonValue)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {performer.stats.conversionRate.toFixed(1)}% conversion
                      </p>
                    </div>
                  </div>
                  <Progress value={percentage} className="h-2" />
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Individual Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Individual Performance</CardTitle>
          <CardDescription>Detailed metrics for each team member</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {members
              .filter((m) => memberStats[m.id])
              .map((member) => {
                const stats = memberStats[member.id];
                return (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={member.avatar} />
                        <AvatarFallback className="text-xs">
                          {getInitials(member.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">{member.name}</p>
                        <p className="text-xs text-gray-500">{member.role}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-6 text-center">
                      <div>
                        <p className="text-xs text-gray-500">Active</p>
                        <p className="text-sm font-semibold">{stats.dealsPending}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Won</p>
                        <p className="text-sm font-semibold">{stats.dealsWon}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Revenue</p>
                        <p className="text-sm font-semibold">
                          {formatCurrency(stats.wonValue)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Conv.</p>
                        <p className="text-sm font-semibold">
                          {stats.conversionRate.toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

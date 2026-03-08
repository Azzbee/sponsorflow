'use client';

import { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, startOfWeek, eachWeekOfInterval, subWeeks, startOfMonth, eachMonthOfInterval, subMonths } from 'date-fns';

type TimePeriod = 'week' | 'month' | 'quarter' | 'year' | 'all';

interface Activity {
  id: string;
  type: string;
  createdAt: Date;
}

interface ActivityTrendsChartProps {
  activities: Activity[];
  period: TimePeriod;
}

export function ActivityTrendsChart({ activities, period }: ActivityTrendsChartProps) {
  const chartData = useMemo(() => {
    const now = new Date();

    // Determine granularity based on period
    const useWeeks = period === 'week' || period === 'month';

    if (useWeeks) {
      const weeksToShow = period === 'week' ? 4 : 12;
      const weeks = eachWeekOfInterval({
        start: subWeeks(now, weeksToShow - 1),
        end: now,
      });

      return weeks.map((week) => {
        const weekStart = startOfWeek(week);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);

        const weekActivities = activities.filter((a) => {
          const activityDate = new Date(a.createdAt);
          return activityDate >= weekStart && activityDate <= weekEnd;
        });

        const emails = weekActivities.filter((a) => a.type === 'email').length;
        const calls = weekActivities.filter((a) => a.type === 'call').length;
        const meetings = weekActivities.filter((a) => a.type === 'meeting').length;
        const notes = weekActivities.filter((a) => a.type === 'note').length;

        return {
          period: format(weekStart, 'MMM dd'),
          emails,
          calls,
          meetings,
          notes,
          total: weekActivities.length,
        };
      });
    } else {
      const monthsToShow = period === 'quarter' ? 3 : period === 'year' ? 12 : 24;
      const months = eachMonthOfInterval({
        start: subMonths(now, monthsToShow - 1),
        end: now,
      });

      return months.map((month) => {
        const monthStart = startOfMonth(month);
        const monthEnd = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0);

        const monthActivities = activities.filter((a) => {
          const activityDate = new Date(a.createdAt);
          return activityDate >= monthStart && activityDate <= monthEnd;
        });

        const emails = monthActivities.filter((a) => a.type === 'email').length;
        const calls = monthActivities.filter((a) => a.type === 'call').length;
        const meetings = monthActivities.filter((a) => a.type === 'meeting').length;
        const notes = monthActivities.filter((a) => a.type === 'note').length;

        return {
          period: format(month, 'MMM yy'),
          emails,
          calls,
          meetings,
          notes,
          total: monthActivities.length,
        };
      });
    }
  }, [activities, period]);

  return (
    <div className="h-[350px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis
            dataKey="period"
            tick={{ fontSize: 12 }}
            className="text-muted-foreground"
          />
          <YAxis
            tick={{ fontSize: 12 }}
            className="text-muted-foreground"
            label={{ value: 'Activity Count', angle: -90, position: 'insideLeft', fontSize: 12 }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(var(--background))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '6px',
            }}
            labelStyle={{ color: 'hsl(var(--foreground))' }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Line
            type="monotone"
            dataKey="emails"
            stroke="hsl(var(--chart-1))"
            strokeWidth={2}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
            name="Emails"
          />
          <Line
            type="monotone"
            dataKey="calls"
            stroke="hsl(var(--chart-2))"
            strokeWidth={2}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
            name="Calls"
          />
          <Line
            type="monotone"
            dataKey="meetings"
            stroke="hsl(var(--chart-3))"
            strokeWidth={2}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
            name="Meetings"
          />
          <Line
            type="monotone"
            dataKey="notes"
            stroke="hsl(var(--chart-4))"
            strokeWidth={2}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
            name="Notes"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

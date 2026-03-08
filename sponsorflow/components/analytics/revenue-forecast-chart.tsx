'use client';

import { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { format, startOfMonth, eachMonthOfInterval, subMonths } from 'date-fns';

type TimePeriod = 'week' | 'month' | 'quarter' | 'year' | 'all';

interface Deal {
  id: string;
  stage: string;
  amount?: number;
  probability?: number;
  createdAt: Date;
  closedAt?: Date;
}

interface RevenueForecastChartProps {
  deals: Deal[];
  period: TimePeriod;
}

export function RevenueForecastChart({ deals, period }: RevenueForecastChartProps) {
  const chartData = useMemo(() => {
    const now = new Date();
    const monthsToShow = period === 'year' ? 12 : period === 'quarter' ? 3 : period === 'month' ? 6 : 12;

    const months = eachMonthOfInterval({
      start: subMonths(now, monthsToShow - 1),
      end: now,
    });

    return months.map((month) => {
      const monthStart = startOfMonth(month);
      const monthEnd = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0);

      // Actual revenue (closed deals in this month)
      const actualRevenue = deals
        .filter((d) => {
          if (d.stage !== 'closed' || !d.closedAt) return false;
          const closedDate = new Date(d.closedAt);
          return closedDate >= monthStart && closedDate <= monthEnd;
        })
        .reduce((sum, d) => sum + (d.amount || 0), 0);

      // Forecasted revenue (active deals weighted by probability)
      const forecastedRevenue = deals
        .filter((d) => {
          if (d.stage === 'closed') return false;
          const createdDate = new Date(d.createdAt);
          return createdDate <= monthEnd;
        })
        .reduce((sum, d) => {
          const probability = (d.probability || 50) / 100;
          return sum + (d.amount || 0) * probability;
        }, 0);

      return {
        month: format(month, 'MMM yy'),
        actual: Math.round(actualRevenue / 1000),
        forecast: Math.round(forecastedRevenue / 1000),
        total: Math.round((actualRevenue + forecastedRevenue) / 1000),
      };
    });
  }, [deals, period]);

  return (
    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <defs>
            <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
            </linearGradient>
            <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0.1}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12 }}
            className="text-muted-foreground"
          />
          <YAxis
            tick={{ fontSize: 12 }}
            className="text-muted-foreground"
            label={{ value: 'Revenue ($k)', angle: -90, position: 'insideLeft', fontSize: 12 }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(var(--background))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '6px',
            }}
            labelStyle={{ color: 'hsl(var(--foreground))' }}
            formatter={(value: number | undefined) => [`$${value || 0}k`, '']}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Area
            type="monotone"
            dataKey="actual"
            stroke="hsl(var(--primary))"
            fillOpacity={1}
            fill="url(#colorActual)"
            name="Actual Revenue"
          />
          <Area
            type="monotone"
            dataKey="forecast"
            stroke="hsl(var(--chart-2))"
            fillOpacity={1}
            fill="url(#colorForecast)"
            name="Forecasted Revenue"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

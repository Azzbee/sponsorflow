'use client';

import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

type TimePeriod = 'week' | 'month' | 'quarter' | 'year' | 'all';

interface Deal {
  id: string;
  stage: string;
  createdAt: Date;
  updatedAt: Date;
}

interface DealVelocityChartProps {
  deals: Deal[];
  period: TimePeriod;
}

const STAGES = [
  'identified',
  'contacted',
  'qualified',
  'proposal',
  'negotiation',
  'closed'
];

const STAGE_LABELS: Record<string, string> = {
  identified: 'Identified',
  contacted: 'Contacted',
  qualified: 'Qualified',
  proposal: 'Proposal',
  negotiation: 'Negotiation',
  closed: 'Closed'
};

export function DealVelocityChart({ deals, period }: DealVelocityChartProps) {
  const chartData = useMemo(() => {
    const now = new Date();
    const periodStart = new Date();

    switch (period) {
      case 'week':
        periodStart.setDate(now.getDate() - 7);
        break;
      case 'month':
        periodStart.setMonth(now.getMonth() - 1);
        break;
      case 'quarter':
        periodStart.setMonth(now.getMonth() - 3);
        break;
      case 'year':
        periodStart.setFullYear(now.getFullYear() - 1);
        break;
      case 'all':
      default:
        periodStart.setFullYear(now.getFullYear() - 100);
    }

    const filteredDeals = deals.filter((d) => new Date(d.createdAt) >= periodStart);

    // Calculate average days in each stage
    // Note: This is simplified - in a real app, you'd track stage history
    return STAGES.map((stage) => {
      const stageDeals = filteredDeals.filter((d) => d.stage === stage);

      if (stageDeals.length === 0) {
        return {
          stage: STAGE_LABELS[stage],
          avgDays: 0,
          count: 0,
        };
      }

      // Calculate average age of deals in this stage
      const totalDays = stageDeals.reduce((sum, deal) => {
        const created = new Date(deal.createdAt);
        const updated = new Date(deal.updatedAt);
        const daysDiff = Math.floor((updated.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
        return sum + daysDiff;
      }, 0);

      const avgDays = totalDays / stageDeals.length;

      return {
        stage: STAGE_LABELS[stage],
        avgDays: Math.round(avgDays * 10) / 10,
        count: stageDeals.length,
      };
    });
  }, [deals, period]);

  return (
    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis
            dataKey="stage"
            tick={{ fontSize: 12 }}
            className="text-muted-foreground"
          />
          <YAxis
            tick={{ fontSize: 12 }}
            className="text-muted-foreground"
            label={{ value: 'Average Days', angle: -90, position: 'insideLeft', fontSize: 12 }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(var(--background))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '6px',
            }}
            labelStyle={{ color: 'hsl(var(--foreground))' }}
            formatter={(value: number | undefined, name: string | undefined, props: any) => {
              return [
                `${value || 0} days (${props.payload.count} deals)`,
                'Avg Time in Stage'
              ];
            }}
          />
          <Bar
            dataKey="avgDays"
            fill="hsl(var(--chart-2))"
            radius={[4, 4, 0, 0]}
            name="Average Days"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

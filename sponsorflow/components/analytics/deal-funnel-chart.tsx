'use client';

import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

type TimePeriod = 'week' | 'month' | 'quarter' | 'year' | 'all';

interface Deal {
  id: string;
  stage: string;
  amount?: number;
  probability?: number;
  createdAt: Date;
}

interface DealFunnelChartProps {
  deals: Deal[];
  period: TimePeriod;
}

const STAGE_ORDER = [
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

export function DealFunnelChart({ deals, period }: DealFunnelChartProps) {
  const filteredDeals = useMemo(() => {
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
        return deals;
    }

    return deals.filter((deal) => new Date(deal.createdAt) >= periodStart);
  }, [deals, period]);

  const chartData = useMemo(() => {
    const stageCount = STAGE_ORDER.reduce((acc, stage) => {
      acc[stage] = filteredDeals.filter((d) => d.stage === stage).length;
      return acc;
    }, {} as Record<string, number>);

    const stageValue = STAGE_ORDER.reduce((acc, stage) => {
      acc[stage] = filteredDeals
        .filter((d) => d.stage === stage)
        .reduce((sum, d) => sum + (d.amount || 0), 0);
      return acc;
    }, {} as Record<string, number>);

    return STAGE_ORDER.map((stage) => ({
      stage: STAGE_LABELS[stage],
      count: stageCount[stage],
      value: Math.round(stageValue[stage] / 1000), // Convert to thousands
    }));
  }, [filteredDeals]);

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
            yAxisId="left"
            tick={{ fontSize: 12 }}
            className="text-muted-foreground"
            label={{ value: 'Count', angle: -90, position: 'insideLeft', fontSize: 12 }}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fontSize: 12 }}
            className="text-muted-foreground"
            label={{ value: 'Value ($k)', angle: 90, position: 'insideRight', fontSize: 12 }}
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
          <Bar
            yAxisId="left"
            dataKey="count"
            fill="hsl(var(--primary))"
            name="Deal Count"
            radius={[4, 4, 0, 0]}
          />
          <Bar
            yAxisId="right"
            dataKey="value"
            fill="hsl(var(--chart-2))"
            name="Value ($k)"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

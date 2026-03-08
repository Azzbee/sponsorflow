'use client';

import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

type TimePeriod = 'week' | 'month' | 'quarter' | 'year' | 'all';

interface Deal {
  id: string;
  stage: string;
  createdAt: Date;
}

interface ConversionRateChartProps {
  deals: Deal[];
  period: TimePeriod;
}

const STAGE_TRANSITIONS = [
  { from: 'identified', to: 'contacted', label: 'Identified → Contacted' },
  { from: 'contacted', to: 'qualified', label: 'Contacted → Qualified' },
  { from: 'qualified', to: 'proposal', label: 'Qualified → Proposal' },
  { from: 'proposal', to: 'negotiation', label: 'Proposal → Negotiation' },
  { from: 'negotiation', to: 'closed', label: 'Negotiation → Closed' },
];

export function ConversionRateChart({ deals, period }: ConversionRateChartProps) {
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
        periodStart.setFullYear(now.getFullYear() - 100); // Effectively all time
    }

    const filteredDeals = deals.filter((d) => new Date(d.createdAt) >= periodStart);

    // Calculate conversion rates for each stage transition
    return STAGE_TRANSITIONS.map(({ from, to, label }) => {
      const fromCount = filteredDeals.filter((d) => {
        // Count deals that were in 'from' stage at some point
        return d.stage === from ||
               STAGE_TRANSITIONS.findIndex((t) => t.from === from) <
               STAGE_TRANSITIONS.findIndex((t) => t.to === d.stage);
      }).length;

      const toCount = filteredDeals.filter((d) => {
        // Count deals that made it to 'to' stage or beyond
        return STAGE_TRANSITIONS.findIndex((t) => t.to === to) <=
               STAGE_TRANSITIONS.findIndex((t) => t.to === d.stage);
      }).length;

      const conversionRate = fromCount > 0 ? (toCount / fromCount) * 100 : 0;

      return {
        stage: label,
        rate: Math.round(conversionRate * 10) / 10, // Round to 1 decimal
        fromCount,
        toCount,
      };
    });
  }, [deals, period]);

  // Color code bars based on conversion rate
  const getColor = (rate: number) => {
    if (rate >= 70) return 'hsl(var(--chart-3))'; // Green
    if (rate >= 50) return 'hsl(var(--chart-2))'; // Yellow
    return 'hsl(var(--chart-1))'; // Red
  };

  return (
    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 5, right: 30, left: 20, bottom: 60 }}
          layout="horizontal"
        >
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis
            dataKey="stage"
            angle={-45}
            textAnchor="end"
            height={100}
            tick={{ fontSize: 11 }}
            className="text-muted-foreground"
          />
          <YAxis
            tick={{ fontSize: 12 }}
            className="text-muted-foreground"
            label={{ value: 'Conversion Rate (%)', angle: -90, position: 'insideLeft', fontSize: 12 }}
            domain={[0, 100]}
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
                `${value || 0}% (${props.payload.toCount}/${props.payload.fromCount})`,
                'Conversion Rate'
              ];
            }}
          />
          <Bar dataKey="rate" radius={[4, 4, 0, 0]}>
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getColor(entry.rate)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

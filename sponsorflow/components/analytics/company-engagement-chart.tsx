'use client';

import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

type TimePeriod = 'week' | 'month' | 'quarter' | 'year' | 'all';

interface Deal {
  id: string;
  companyId: string;
  amount?: number;
  stage: string;
  createdAt: Date;
}

interface Activity {
  id: string;
  dealId: string;
  createdAt: Date;
}

interface Company {
  id: string;
  name: string;
}

interface CompanyEngagementChartProps {
  deals: Deal[];
  activities: Activity[];
  companies: Company[];
  period: TimePeriod;
}

export function CompanyEngagementChart({ deals, activities, companies, period }: CompanyEngagementChartProps) {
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
    const filteredActivities = activities.filter((a) => new Date(a.createdAt) >= periodStart);

    // Create a map of deal IDs to company IDs
    const dealToCompany = new Map(filteredDeals.map((d) => [d.id, d.companyId]));

    // Calculate engagement metrics per company
    const companyMetrics = new Map<string, {
      name: string;
      activityCount: number;
      dealValue: number;
      dealCount: number;
    }>();

    // Initialize with all companies that have deals
    filteredDeals.forEach((deal) => {
      const company = companies.find((c) => c.id === deal.companyId);
      if (!company) return;

      if (!companyMetrics.has(deal.companyId)) {
        companyMetrics.set(deal.companyId, {
          name: company.name,
          activityCount: 0,
          dealValue: 0,
          dealCount: 0,
        });
      }

      const metrics = companyMetrics.get(deal.companyId)!;
      metrics.dealCount += 1;
      metrics.dealValue += deal.amount || 0;
    });

    // Add activity counts
    filteredActivities.forEach((activity) => {
      const companyId = dealToCompany.get(activity.dealId);
      if (!companyId) return;

      const metrics = companyMetrics.get(companyId);
      if (metrics) {
        metrics.activityCount += 1;
      }
    });

    // Convert to array and sort by engagement score (activity count + deal value)
    const companyArray = Array.from(companyMetrics.values())
      .map((metrics) => ({
        ...metrics,
        dealValue: Math.round(metrics.dealValue / 1000), // Convert to thousands
        engagementScore: metrics.activityCount + (metrics.dealValue / 1000) / 10,
      }))
      .sort((a, b) => b.engagementScore - a.engagementScore)
      .slice(0, 10); // Top 10 companies

    return companyArray;
  }, [deals, activities, companies, period]);

  return (
    <div className="h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 5, right: 30, left: 20, bottom: 80 }}
          layout="horizontal"
        >
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis
            dataKey="name"
            angle={-45}
            textAnchor="end"
            height={120}
            tick={{ fontSize: 11 }}
            className="text-muted-foreground"
          />
          <YAxis
            yAxisId="left"
            tick={{ fontSize: 12 }}
            className="text-muted-foreground"
            label={{ value: 'Activities', angle: -90, position: 'insideLeft', fontSize: 12 }}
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
            formatter={(value: number | undefined, name: string | undefined) => {
              const displayName = name || '';
              if (displayName === 'Deal Value') return [`$${value || 0}k`, displayName];
              if (displayName === 'Deals') return [`${value || 0} deals`, displayName];
              return [value || 0, displayName];
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar
            yAxisId="left"
            dataKey="activityCount"
            fill="hsl(var(--primary))"
            name="Activities"
            radius={[4, 4, 0, 0]}
          />
          <Bar
            yAxisId="right"
            dataKey="dealValue"
            fill="hsl(var(--chart-2))"
            name="Deal Value"
            radius={[4, 4, 0, 0]}
          />
          <Bar
            yAxisId="left"
            dataKey="dealCount"
            fill="hsl(var(--chart-3))"
            name="Deals"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

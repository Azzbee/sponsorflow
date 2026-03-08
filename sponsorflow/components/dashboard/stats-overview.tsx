'use client';

import { StatsCard } from '@/components/shared/stats-card';
import { DollarSign, TrendingUp, Target, BarChart3 } from 'lucide-react';
import { Deal } from '@/types/pipeline';
import {
  calculateMetrics,
  compareMetricsToPreviousPeriod,
  formatCurrency,
  formatPercentage,
  TimePeriod,
} from '@/lib/analytics';

interface StatsOverviewProps {
  deals: Deal[];
  period: TimePeriod;
}

export function StatsOverview({ deals, period }: StatsOverviewProps) {
  const metrics = calculateMetrics(deals, period);

  // Calculate trends
  const pipelineComparison = compareMetricsToPreviousPeriod(deals, period, 'totalPipelineValue');
  const dealsComparison = compareMetricsToPreviousPeriod(deals, period, 'dealsInProgress');
  const conversionComparison = compareMetricsToPreviousPeriod(deals, period, 'conversionRate');
  const avgDealComparison = compareMetricsToPreviousPeriod(deals, period, 'averageDealSize');

  const getPeriodLabel = () => {
    switch (period) {
      case 'week':
        return 'vs last week';
      case 'month':
        return 'vs last month';
      case 'quarter':
        return 'vs last quarter';
      default:
        return 'vs previous period';
    }
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatsCard
        title="Total Pipeline Value"
        value={formatCurrency(metrics.totalPipelineValue)}
        icon={DollarSign}
        trend={{
          value: Math.round(pipelineComparison.percentageChange),
          label: getPeriodLabel(),
          direction: pipelineComparison.percentageChange > 0 ? 'up' :
                    pipelineComparison.percentageChange < 0 ? 'down' : 'neutral',
        }}
      />
      <StatsCard
        title="Deals in Progress"
        value={metrics.dealsInProgress}
        icon={TrendingUp}
        trend={{
          value: Math.round(dealsComparison.percentageChange),
          label: getPeriodLabel(),
          direction: dealsComparison.percentageChange > 0 ? 'up' :
                    dealsComparison.percentageChange < 0 ? 'down' : 'neutral',
        }}
      />
      <StatsCard
        title="Conversion Rate"
        value={formatPercentage(metrics.conversionRate)}
        icon={Target}
        trend={{
          value: Math.round(conversionComparison.percentageChange),
          label: getPeriodLabel(),
          direction: conversionComparison.percentageChange > 0 ? 'up' :
                    conversionComparison.percentageChange < 0 ? 'down' : 'neutral',
        }}
      />
      <StatsCard
        title="Average Deal Size"
        value={formatCurrency(metrics.averageDealSize)}
        icon={BarChart3}
        trend={{
          value: Math.round(avgDealComparison.percentageChange),
          label: getPeriodLabel(),
          direction: avgDealComparison.percentageChange > 0 ? 'up' :
                    avgDealComparison.percentageChange < 0 ? 'down' : 'neutral',
        }}
      />
    </div>
  );
}

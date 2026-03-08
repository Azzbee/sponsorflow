import { Deal, PipelineStage } from '@/types/pipeline';

export interface DashboardMetrics {
  totalPipelineValue: number;
  dealsInProgress: number;
  conversionRate: number;
  averageDealSize: number;
  weightedPipelineValue: number;
}

export interface PeriodComparison {
  current: number;
  previous: number;
  percentageChange: number;
}

export interface DealsByStage {
  stage: PipelineStage;
  count: number;
  value: number;
  percentage: number;
}

export interface DealsByProbability {
  range: string;
  count: number;
  value: number;
  percentage: number;
}

export interface CompanyMetrics {
  companyName: string;
  dealValue: number;
  stage: PipelineStage;
  probability: number;
}

export interface TeamMemberMetrics {
  name: string;
  dealsCount: number;
  totalValue: number;
  avgDealSize: number;
  conversionRate: number;
}

export type TimePeriod = 'week' | 'month' | 'quarter' | 'all';

// Calculate if a deal is within a time period
export function isDealInPeriod(deal: Deal, period: TimePeriod): boolean {
  const now = new Date();
  const dealDate = new Date(deal.createdAt);

  switch (period) {
    case 'week':
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return dealDate >= weekAgo;
    case 'month':
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      return dealDate >= monthAgo;
    case 'quarter':
      const quarterAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      return dealDate >= quarterAgo;
    case 'all':
      return true;
  }
}

// Calculate main dashboard metrics
export function calculateMetrics(deals: Deal[], period: TimePeriod = 'all'): DashboardMetrics {
  const filteredDeals = deals.filter(deal => isDealInPeriod(deal, period));

  // Total pipeline value (excluding lost and paid)
  const activeDealValues = filteredDeals
    .filter(d => d.stage !== 'lost' && d.stage !== 'paid')
    .map(d => d.amountAsked);

  const totalPipelineValue = activeDealValues.reduce((sum, val) => sum + val, 0);

  // Deals in progress (not lost or paid)
  const dealsInProgress = filteredDeals.filter(
    d => d.stage !== 'lost' && d.stage !== 'paid'
  ).length;

  // Conversion rate (paid / total deals)
  const paidDeals = filteredDeals.filter(d => d.stage === 'paid').length;
  const totalDeals = filteredDeals.length;
  const conversionRate = totalDeals > 0 ? (paidDeals / totalDeals) * 100 : 0;

  // Average deal size (all deals)
  const averageDealSize = totalDeals > 0
    ? filteredDeals.reduce((sum, d) => sum + d.amountAsked, 0) / totalDeals
    : 0;

  // Weighted pipeline value (probability-adjusted)
  const weightedPipelineValue = filteredDeals
    .filter(d => d.stage !== 'lost' && d.stage !== 'paid')
    .reduce((sum, d) => sum + (d.amountAsked * (d.probability / 100)), 0);

  return {
    totalPipelineValue,
    dealsInProgress,
    conversionRate,
    averageDealSize,
    weightedPipelineValue,
  };
}

// Compare metrics between periods
export function compareMetricsToPreviousPeriod(
  deals: Deal[],
  period: TimePeriod,
  metric: keyof DashboardMetrics
): PeriodComparison {
  const currentMetrics = calculateMetrics(deals, period);

  // Calculate previous period deals
  const now = new Date();
  let periodStart: Date;
  let previousPeriodStart: Date;

  switch (period) {
    case 'week':
      periodStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      previousPeriodStart = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
      break;
    case 'month':
      periodStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      previousPeriodStart = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
      break;
    case 'quarter':
      periodStart = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      previousPeriodStart = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
      break;
    default:
      // For 'all', compare to first half vs second half
      const allDeals = deals.sort((a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      const midpoint = Math.floor(allDeals.length / 2);
      const previousDeals = allDeals.slice(0, midpoint);
      const previousMetrics = calculateMetrics(previousDeals, 'all');

      const current = currentMetrics[metric];
      const previous = previousMetrics[metric];
      const percentageChange = previous > 0
        ? ((current - previous) / previous) * 100
        : 0;

      return { current, previous, percentageChange };
  }

  const previousDeals = deals.filter(d => {
    const dealDate = new Date(d.createdAt);
    return dealDate >= previousPeriodStart && dealDate < periodStart;
  });

  const previousMetrics = calculateMetrics(previousDeals, 'all');

  const current = currentMetrics[metric];
  const previous = previousMetrics[metric];
  const percentageChange = previous > 0
    ? ((current - previous) / previous) * 100
    : 0;

  return { current, previous, percentageChange };
}

// Group deals by stage
export function getDealsByStage(deals: Deal[], period: TimePeriod = 'all'): DealsByStage[] {
  const filteredDeals = deals.filter(deal => isDealInPeriod(deal, period));
  const totalDeals = filteredDeals.length;

  const stages: PipelineStage[] = [
    'identified',
    'contacted',
    'meeting',
    'negotiation',
    'committed',
    'paid',
    'lost',
  ];

  return stages.map(stage => {
    const stageDeals = filteredDeals.filter(d => d.stage === stage);
    const count = stageDeals.length;
    const value = stageDeals.reduce((sum, d) => sum + d.amountAsked, 0);
    const percentage = totalDeals > 0 ? (count / totalDeals) * 100 : 0;

    return { stage, count, value, percentage };
  });
}

// Group deals by probability ranges
export function getDealsByProbability(deals: Deal[], period: TimePeriod = 'all'): DealsByProbability[] {
  const filteredDeals = deals
    .filter(deal => isDealInPeriod(deal, period))
    .filter(d => d.stage !== 'lost' && d.stage !== 'paid'); // Only active deals

  const totalDeals = filteredDeals.length;

  const ranges = [
    { min: 0, max: 30, label: '0-30%' },
    { min: 31, max: 50, label: '31-50%' },
    { min: 51, max: 70, label: '51-70%' },
    { min: 71, max: 90, label: '71-90%' },
    { min: 91, max: 100, label: '91-100%' },
  ];

  return ranges.map(({ min, max, label }) => {
    const rangeDeals = filteredDeals.filter(
      d => d.probability >= min && d.probability <= max
    );
    const count = rangeDeals.length;
    const value = rangeDeals.reduce((sum, d) => sum + d.amountAsked, 0);
    const percentage = totalDeals > 0 ? (count / totalDeals) * 100 : 0;

    return { range: label, count, value, percentage };
  });
}

// Get top companies by deal value
export function getTopCompaniesByValue(deals: Deal[], limit: number = 5, period: TimePeriod = 'all'): CompanyMetrics[] {
  const filteredDeals = deals
    .filter(deal => isDealInPeriod(deal, period))
    .filter(d => d.stage !== 'lost'); // Exclude lost deals

  const companyMap = new Map<string, CompanyMetrics>();

  filteredDeals.forEach(deal => {
    const existing = companyMap.get(deal.companyName);
    if (existing) {
      existing.dealValue += deal.amountAsked;
    } else {
      companyMap.set(deal.companyName, {
        companyName: deal.companyName,
        dealValue: deal.amountAsked,
        stage: deal.stage,
        probability: deal.probability,
      });
    }
  });

  return Array.from(companyMap.values())
    .sort((a, b) => b.dealValue - a.dealValue)
    .slice(0, limit);
}

// Get team member performance metrics
export function getTeamPerformance(deals: Deal[], period: TimePeriod = 'all'): TeamMemberMetrics[] {
  const filteredDeals = deals.filter(deal => isDealInPeriod(deal, period));

  const teamMap = new Map<string, {
    deals: Deal[];
    paidCount: number;
  }>();

  filteredDeals.forEach(deal => {
    const assignee = deal.assignee || 'Unassigned';
    const existing = teamMap.get(assignee);

    if (existing) {
      existing.deals.push(deal);
      if (deal.stage === 'paid') {
        existing.paidCount++;
      }
    } else {
      teamMap.set(assignee, {
        deals: [deal],
        paidCount: deal.stage === 'paid' ? 1 : 0,
      });
    }
  });

  return Array.from(teamMap.entries()).map(([name, data]) => {
    const dealsCount = data.deals.length;
    const totalValue = data.deals.reduce((sum, d) => sum + d.amountAsked, 0);
    const avgDealSize = dealsCount > 0 ? totalValue / dealsCount : 0;
    const conversionRate = dealsCount > 0 ? (data.paidCount / dealsCount) * 100 : 0;

    return {
      name,
      dealsCount,
      totalValue,
      avgDealSize,
      conversionRate,
    };
  }).sort((a, b) => b.totalValue - a.totalValue);
}

// Format currency
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Format percentage
export function formatPercentage(value: number, decimals: number = 1): string {
  return `${value.toFixed(decimals)}%`;
}

// Format number with commas
export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(Math.round(value));
}

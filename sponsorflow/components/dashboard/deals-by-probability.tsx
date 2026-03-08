'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Deal } from '@/types/pipeline';
import { getDealsByProbability, formatCurrency, TimePeriod } from '@/lib/analytics';

interface DealsByProbabilityProps {
  deals: Deal[];
  period: TimePeriod;
}

const PROBABILITY_COLORS = [
  '#ef4444', // red-500
  '#f97316', // orange-500
  '#eab308', // yellow-500
  '#22c55e', // green-500
  '#10b981', // emerald-500
];

export function DealsByProbability({ deals, period }: DealsByProbabilityProps) {
  const dealsByProbability = getDealsByProbability(deals, period);
  const totalValue = dealsByProbability.reduce((sum, p) => sum + p.value, 0);

  // Calculate cumulative percentages for pie chart
  let cumulativePercentage = 0;
  const segments = dealsByProbability.map((prob, index) => {
    const percentage = totalValue > 0 ? (prob.value / totalValue) * 100 : 0;
    const startPercentage = cumulativePercentage;
    cumulativePercentage += percentage;

    return {
      ...prob,
      percentage,
      startPercentage,
      color: PROBABILITY_COLORS[index],
    };
  });

  // Create conic gradient for pie chart
  const createConicGradient = () => {
    if (totalValue === 0) return 'conic-gradient(#e5e7eb 0% 100%)';

    let gradient = 'conic-gradient(';
    segments.forEach((segment, index) => {
      gradient += `${segment.color} ${segment.startPercentage}% ${segment.startPercentage + segment.percentage}%`;
      if (index < segments.length - 1) {
        gradient += ', ';
      }
    });
    gradient += ')';
    return gradient;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Deals by Probability</CardTitle>
        <CardDescription>Active deals grouped by win probability</CardDescription>
      </CardHeader>
      <CardContent>
        {totalValue === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No active deals in this period
          </div>
        ) : (
          <div className="space-y-6">
            {/* Pie Chart */}
            <div className="flex items-center justify-center">
              <div
                className="w-40 h-40 rounded-full"
                style={{
                  background: createConicGradient(),
                }}
              />
            </div>

            {/* Legend */}
            <div className="space-y-3">
              {segments.map((segment) => (
                <div key={segment.range} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded"
                      style={{ backgroundColor: segment.color }}
                    />
                    <span className="text-sm font-medium">{segment.range}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="text-muted-foreground">{segment.count} deals</span>
                    <span className="font-medium min-w-[100px] text-right">
                      {formatCurrency(segment.value)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="pt-3 border-t">
              <div className="flex items-center justify-between text-sm font-medium">
                <span>Total Active Pipeline</span>
                <span>{formatCurrency(totalValue)}</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

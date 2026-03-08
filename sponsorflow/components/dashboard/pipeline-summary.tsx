'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Deal, PipelineStage } from '@/types/pipeline';
import { getDealsByStage, formatCurrency, TimePeriod } from '@/lib/analytics';

interface PipelineSummaryProps {
  deals: Deal[];
  period: TimePeriod;
}

const STAGE_COLORS: Record<PipelineStage, string> = {
  identified: 'bg-gray-400',
  contacted: 'bg-blue-400',
  meeting: 'bg-purple-400',
  negotiation: 'bg-yellow-400',
  committed: 'bg-orange-400',
  paid: 'bg-green-500',
  lost: 'bg-red-400',
};

const STAGE_LABELS: Record<PipelineStage, string> = {
  identified: 'Identified',
  contacted: 'Contacted',
  meeting: 'Meeting',
  negotiation: 'Negotiation',
  committed: 'Committed',
  paid: 'Paid',
  lost: 'Lost',
};

export function PipelineSummary({ deals, period }: PipelineSummaryProps) {
  const dealsByStage = getDealsByStage(deals, period);
  const maxCount = Math.max(...dealsByStage.map(s => s.count), 1);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pipeline Summary</CardTitle>
        <CardDescription>Deals distribution across stages</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {dealsByStage.map((stage) => (
            <div key={stage.stage} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded ${STAGE_COLORS[stage.stage]}`} />
                  <span className="font-medium">{STAGE_LABELS[stage.stage]}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-muted-foreground">{stage.count} deals</span>
                  <span className="font-medium min-w-[100px] text-right">
                    {formatCurrency(stage.value)}
                  </span>
                </div>
              </div>
              <div className="relative h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`absolute h-full ${STAGE_COLORS[stage.stage]} transition-all duration-500`}
                  style={{ width: `${(stage.count / maxCount) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {dealsByStage.every(s => s.count === 0) && (
          <div className="text-center py-8 text-muted-foreground">
            No deals in this period
          </div>
        )}
      </CardContent>
    </Card>
  );
}

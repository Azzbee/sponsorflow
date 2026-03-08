'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Deal, PipelineStage } from '@/types/pipeline';
import { getTopCompaniesByValue, formatCurrency, TimePeriod } from '@/lib/analytics';
import { Building2 } from 'lucide-react';

interface TopCompaniesProps {
  deals: Deal[];
  period: TimePeriod;
  limit?: number;
}

const STAGE_COLORS: Record<PipelineStage, string> = {
  identified: 'bg-gray-100 text-gray-800',
  contacted: 'bg-blue-100 text-blue-800',
  meeting: 'bg-purple-100 text-purple-800',
  negotiation: 'bg-yellow-100 text-yellow-800',
  committed: 'bg-orange-100 text-orange-800',
  paid: 'bg-green-100 text-green-800',
  lost: 'bg-red-100 text-red-800',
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

export function TopCompanies({ deals, period, limit = 5 }: TopCompaniesProps) {
  const topCompanies = getTopCompaniesByValue(deals, limit, period);
  const maxValue = topCompanies.length > 0 ? topCompanies[0].dealValue : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Companies</CardTitle>
        <CardDescription>Highest value opportunities</CardDescription>
      </CardHeader>
      <CardContent>
        {topCompanies.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No companies in this period
          </div>
        ) : (
          <div className="space-y-4">
            {topCompanies.map((company, index) => (
              <div key={company.companyName} className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 flex-1">
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center">
                      <Building2 className="h-4 w-4 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium truncate">
                          {index + 1}. {company.companyName}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge
                          variant="outline"
                          className={STAGE_COLORS[company.stage]}
                        >
                          {STAGE_LABELS[company.stage]}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {company.probability}% probability
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-right">
                    {formatCurrency(company.dealValue)}
                  </div>
                </div>

                {/* Value bar */}
                <div className="relative h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="absolute h-full bg-blue-500 rounded-full transition-all duration-500"
                    style={{
                      width: `${maxValue > 0 ? (company.dealValue / maxValue) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

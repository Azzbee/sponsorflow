'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { RefreshCw, TrendingUp, DollarSign, Target, Activity, Users, Calendar, FileDown, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { exportToCSV, exportToJSON, formatCurrency, formatDate, formatPercentage } from '@/lib/export-utils';
import { DealFunnelChart } from '@/components/analytics/deal-funnel-chart';
import { RevenueForecastChart } from '@/components/analytics/revenue-forecast-chart';
import { ActivityTrendsChart } from '@/components/analytics/activity-trends-chart';
import { ConversionRateChart } from '@/components/analytics/conversion-rate-chart';
import { DealVelocityChart } from '@/components/analytics/deal-velocity-chart';
import { CompanyEngagementChart } from '@/components/analytics/company-engagement-chart';
import { useDeals } from '@/hooks/use-deals-supabase';
import { useActivities } from '@/hooks/use-activities';
import { useCompanies } from '@/hooks/use-companies';
import { StatsSkeleton } from '@/components/skeletons';
import { Skeleton } from '@/components/ui/skeleton';

type TimePeriod = 'week' | 'month' | 'quarter' | 'year' | 'all';

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<TimePeriod>('month');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { deals, loading: dealsLoading } = useDeals();
  const { activities, loading: activitiesLoading } = useActivities();
  const { companies, loading: companiesLoading } = useCompanies();

  const handleRefresh = async () => {
    setIsRefreshing(true);
    // Data refreshes automatically via real-time subscriptions
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsRefreshing(false);
  };

  const handleExportDeals = () => {
    if (!deals || deals.length === 0) return;

    const companyMap = new Map(companies?.map((c) => [c.id, c.name]));

    exportToCSV(
      deals.map((d) => ({
        ...d,
        companyName: companyMap.get(d.companyId) || 'Unknown',
      })),
      [
        { key: 'title', label: 'Deal Title' },
        { key: 'companyName', label: 'Company' },
        { key: 'stage', label: 'Stage' },
        { key: 'amount', label: 'Amount', format: (v) => formatCurrency(v || 0) },
        { key: 'probability', label: 'Probability', format: (v) => formatPercentage(v || 0) },
        { key: 'expectedCloseDate', label: 'Expected Close', format: formatDate },
        { key: 'createdAt', label: 'Created', format: formatDate },
      ],
      `analytics-deals-${period}-${new Date().toISOString().split('T')[0]}`
    );
  };

  const handleExportActivities = () => {
    if (!activities || activities.length === 0) return;

    exportToCSV(
      activities,
      [
        { key: 'type', label: 'Activity Type' },
        { key: 'subject', label: 'Subject' },
        { key: 'dealId', label: 'Deal ID' },
        { key: 'duration', label: 'Duration (min)' },
        { key: 'notes', label: 'Notes' },
        { key: 'createdAt', label: 'Date', format: formatDate },
      ],
      `analytics-activities-${period}-${new Date().toISOString().split('T')[0]}`
    );
  };

  const handleExportMetrics = () => {
    const metrics = {
      period,
      generatedAt: new Date().toISOString(),
      summary: {
        totalDeals,
        totalValue,
        closedDeals,
        conversionRate: parseFloat(conversionRate),
        totalActivities,
        activeCompanies,
        averageDealSize: totalDeals > 0 ? totalValue / totalDeals : 0,
      },
      deals: deals?.map((d) => ({
        title: d.title,
        stage: d.stage,
        amount: d.amount,
        probability: d.probability,
        expectedCloseDate: d.expectedCloseDate,
      })),
      activities: activities?.map((a) => ({
        type: a.type,
        subject: a.subject,
        createdAt: a.createdAt,
      })),
    };

    exportToJSON(metrics, `analytics-full-${period}-${new Date().toISOString().split('T')[0]}`);
  };

  const isLoading = dealsLoading || activitiesLoading || companiesLoading;

  // Calculate key metrics
  const totalDeals = deals?.length || 0;
  const totalValue = deals?.reduce((sum, deal) => sum + (deal.amount || 0), 0) || 0;
  const closedDeals = deals?.filter((d) => d.stage === 'closed').length || 0;
  const totalActivities = activities?.length || 0;
  const activeCompanies = companies?.filter((c) =>
    deals?.some((d) => d.companyId === c.id && d.stage !== 'closed')
  ).length || 0;

  const conversionRate = totalDeals > 0 ? ((closedDeals / totalDeals) * 100).toFixed(1) : '0';

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-6">
          <div className="max-w-[1600px] mx-auto">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Analytics</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Detailed insights and performance metrics for your sponsorship pipeline
                </p>
              </div>
            </div>
          </div>
        </header>
        <main className="max-w-[1600px] mx-auto px-6 py-8">
          <div className="space-y-6">
            <StatsSkeleton count={6} />
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-48 mt-2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-64 w-full" />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-48 mt-2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-64 w-full" />
                </CardContent>
              </Card>
            </div>
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-48 mt-2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-64 w-full" />
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-6 sticky top-0 z-10">
        <div className="max-w-[1600px] mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Analytics</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Detailed insights and performance metrics for your sponsorship pipeline
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Time Period Selector */}
              <Tabs value={period} onValueChange={(value) => setPeriod(value as TimePeriod)}>
                <TabsList>
                  <TabsTrigger value="week">This Week</TabsTrigger>
                  <TabsTrigger value="month">This Month</TabsTrigger>
                  <TabsTrigger value="quarter">Quarter</TabsTrigger>
                  <TabsTrigger value="year">Year</TabsTrigger>
                  <TabsTrigger value="all">All Time</TabsTrigger>
                </TabsList>
              </Tabs>

              {/* Export Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">
                    <FileDown className="h-4 w-4 mr-2" />
                    Export
                    <ChevronDown className="h-4 w-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Export Data</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleExportDeals}>
                    <FileDown className="mr-2 h-4 w-4" />
                    Export Deals (CSV)
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExportActivities}>
                    <FileDown className="mr-2 h-4 w-4" />
                    Export Activities (CSV)
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleExportMetrics}>
                    <FileDown className="mr-2 h-4 w-4" />
                    Export All Metrics (JSON)
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Refresh Button */}
              <Button
                variant="outline"
                size="icon"
                onClick={handleRefresh}
                disabled={isRefreshing}
              >
                <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1600px] mx-auto px-6 py-8">
        <div className="space-y-6">
          {/* Key Metrics Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Deals</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalDeals}</div>
                <p className="text-xs text-muted-foreground">
                  {closedDeals} closed
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Value</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${(totalValue / 1000).toFixed(1)}k
                </div>
                <p className="text-xs text-muted-foreground">
                  Pipeline value
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{conversionRate}%</div>
                <p className="text-xs text-muted-foreground">
                  Deal success rate
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Activities</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalActivities}</div>
                <p className="text-xs text-muted-foreground">
                  Total interactions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Companies</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{activeCompanies}</div>
                <p className="text-xs text-muted-foreground">
                  In pipeline
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Deal Size</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${totalDeals > 0 ? Math.round(totalValue / totalDeals / 1000) : 0}k
                </div>
                <p className="text-xs text-muted-foreground">
                  Per deal
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Deal Funnel & Revenue Forecast */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Deal Funnel</CardTitle>
                <CardDescription>
                  Deals distribution across pipeline stages
                </CardDescription>
              </CardHeader>
              <CardContent>
                <DealFunnelChart deals={deals || []} period={period} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Revenue Forecast</CardTitle>
                <CardDescription>
                  Projected revenue based on deal probability
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RevenueForecastChart deals={deals || []} period={period} />
              </CardContent>
            </Card>
          </div>

          {/* Activity Trends */}
          <Card>
            <CardHeader>
              <CardTitle>Activity Trends</CardTitle>
              <CardDescription>
                Engagement patterns over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ActivityTrendsChart activities={activities || []} period={period} />
            </CardContent>
          </Card>

          {/* Conversion Rate & Deal Velocity */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Conversion Rates by Stage</CardTitle>
                <CardDescription>
                  Stage-to-stage conversion performance
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ConversionRateChart deals={deals || []} period={period} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Deal Velocity</CardTitle>
                <CardDescription>
                  Average time spent in each stage
                </CardDescription>
              </CardHeader>
              <CardContent>
                <DealVelocityChart deals={deals || []} period={period} />
              </CardContent>
            </Card>
          </div>

          {/* Company Engagement */}
          <Card>
            <CardHeader>
              <CardTitle>Top Company Engagement</CardTitle>
              <CardDescription>
                Companies with most activity and highest deal values
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CompanyEngagementChart
                deals={deals || []}
                activities={activities || []}
                companies={companies || []}
                period={period}
              />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

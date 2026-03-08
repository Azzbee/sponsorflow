'use client';

import { useDashboard } from '@/hooks/use-dashboard';
import { Card } from '@/components/ui/card';
import {
  TrendingUp,
  Building2,
  DollarSign,
  Target,
  Calendar,
  RefreshCw,
  Users,
  BarChart3
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CyberLoader } from '@/components/shared/cyber-loader';
import { formatCurrency } from '@/lib/utils';

export function DashboardContent() {
  const { data, loading, error, refreshData } = useDashboard();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <CyberLoader size="lg" text="Loading dashboard..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive">{error}</p>
        <Button onClick={refreshData} variant="outline" className="mt-4">
          <RefreshCw className="w-4 h-4 mr-2" />
          Retry
        </Button>
      </div>
    );
  }

  const { stats, recentActivity, dealsByStage, revenueByMonth, topCompanies } = data;

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6 glass border-border/50 hover:border-primary/30 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-gradient-to-br from-cyan-400/20 to-cyan-600/20 rounded-lg">
              <Building2 className="w-5 h-5 text-cyan-500" />
            </div>
            <span className="text-xs text-muted-foreground">+12%</span>
          </div>
          <h3 className="text-2xl font-bold">{stats.totalCompanies}</h3>
          <p className="text-sm text-muted-foreground">Total Companies</p>
        </Card>

        <Card className="p-6 glass border-border/50 hover:border-primary/30 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-gradient-to-br from-pink-400/20 to-pink-600/20 rounded-lg">
              <Target className="w-5 h-5 text-pink-500" />
            </div>
            <span className="text-xs text-muted-foreground">+5%</span>
          </div>
          <h3 className="text-2xl font-bold">{stats.activeDeals}</h3>
          <p className="text-sm text-muted-foreground">Active Deals</p>
        </Card>

        <Card className="p-6 glass border-border/50 hover:border-primary/30 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-gradient-to-br from-lime-400/20 to-lime-600/20 rounded-lg">
              <DollarSign className="w-5 h-5 text-lime-500" />
            </div>
            <span className="text-xs text-muted-foreground">+24%</span>
          </div>
          <h3 className="text-2xl font-bold">{formatCurrency(stats.totalValue)}</h3>
          <p className="text-sm text-muted-foreground">Pipeline Value</p>
        </Card>

        <Card className="p-6 glass border-border/50 hover:border-primary/30 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-gradient-to-br from-purple-400/20 to-purple-600/20 rounded-lg">
              <TrendingUp className="w-5 h-5 text-purple-500" />
            </div>
            <span className="text-xs text-green-500">+8%</span>
          </div>
          <h3 className="text-2xl font-bold">{stats.conversionRate}%</h3>
          <p className="text-sm text-muted-foreground">Conversion Rate</p>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pipeline Overview */}
        <Card className="lg:col-span-2 p-6 glass border-border/50">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              Pipeline Overview
            </h3>
            <Button variant="ghost" size="sm" onClick={refreshData}>
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>

          <div className="space-y-4">
            {dealsByStage.map((stage) => (
              <div key={stage.stage} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="capitalize">{stage.stage.replace('_', ' ')}</span>
                  <span className="text-muted-foreground">
                    {stage.count} deals • {formatCurrency(stage.value)}
                  </span>
                </div>
                <div className="w-full bg-muted/30 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-cyan-400 to-pink-400 h-2 rounded-full transition-all"
                    style={{ width: `${(stage.value / stats.totalValue) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Activity */}
        <Card className="p-6 glass border-border/50">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Recent Activity
          </h3>
          <div className="space-y-3">
            {recentActivity.length > 0 ? (
              recentActivity.slice(0, 5).map((activity) => (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-gradient-to-r from-cyan-400 to-pink-400 mt-2" />
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium">{activity.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {activity.description}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(activity.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No recent activity</p>
            )}
          </div>
        </Card>
      </div>

      {/* Revenue Chart */}
      <Card className="p-6 glass border-border/50">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          Revenue Trend
        </h3>
        <div className="h-64 flex items-end gap-2">
          {revenueByMonth.map((month, index) => (
            <div key={month.month} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full bg-muted/30 rounded-t relative flex items-end">
                <div
                  className="w-full bg-gradient-to-t from-cyan-400 to-pink-400 rounded-t transition-all"
                  style={{
                    height: `${(month.revenue / Math.max(...revenueByMonth.map(m => m.revenue))) * 200}px`
                  }}
                />
              </div>
              <span className="text-xs text-muted-foreground">{month.month.slice(0, 3)}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Top Companies */}
      <Card className="p-6 glass border-border/50">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          Top Companies
        </h3>
        <div className="space-y-3">
          {topCompanies.length > 0 ? (
            topCompanies.slice(0, 5).map((company, index) => (
              <div key={company.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-pink-400 flex items-center justify-center text-xs font-bold text-white">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium">{company.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {company.deals} deals
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatCurrency(company.value)}</p>
                  <p className="text-xs text-muted-foreground">{company.status}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No companies yet</p>
          )}
        </div>
      </Card>
    </div>
  );
}
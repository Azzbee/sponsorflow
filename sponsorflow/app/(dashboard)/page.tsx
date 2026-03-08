'use client';

import { useState, useEffect } from 'react';
import { StatsOverview } from '@/components/dashboard/stats-overview';
import { PipelineSummary } from '@/components/dashboard/pipeline-summary';
import { RecentActivities } from '@/components/dashboard/recent-activities';
import { UpcomingReminders } from '@/components/dashboard/upcoming-reminders';
import { DealsByProbability } from '@/components/dashboard/deals-by-probability';
import { TopCompanies } from '@/components/dashboard/top-companies';
import { TeamPerformance } from '@/components/dashboard/team-performance';
import { QuickActions } from '@/components/dashboard/quick-actions';
import { DashboardSkeleton } from '@/components/dashboard/dashboard-skeleton';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { sampleDeals, sampleActivities, sampleReminders } from '@/lib/sample-data';
import { TimePeriod } from '@/lib/analytics';
import { RefreshCw, Zap, Activity, TrendingUp, Sparkles } from 'lucide-react';
import { CyberPageLoader } from '@/components/shared/cyber-loader';

export default function DashboardPage() {
  const [period, setPeriod] = useState<TimePeriod>('month');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Load period from localStorage on mount
  useEffect(() => {
    setMounted(true);
    const savedPeriod = localStorage.getItem('dashboard-period') as TimePeriod;
    if (savedPeriod) {
      setPeriod(savedPeriod);
    }
    // Simulate initial data load
    setTimeout(() => setIsLoading(false), 800);

    // Mouse tracking for animated effects
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Save period to localStorage when it changes
  const handlePeriodChange = (newPeriod: TimePeriod) => {
    setPeriod(newPeriod);
    localStorage.setItem('dashboard-period', newPeriod);
  };

  // Handle refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsRefreshing(false);
  };

  if (!mounted || isLoading) {
    return <CyberPageLoader />;
  }

  return (
    <div className="min-h-screen relative overflow-x-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 -z-10">
        {/* Floating orbs */}
        <div
          className="absolute top-20 left-20 w-[600px] h-[600px] bg-cyan-400/5 rounded-full blur-3xl"
          style={{ transform: `translate(${mousePos.x}px, ${mousePos.y}px)` }}
        />
        <div
          className="absolute bottom-20 right-20 w-[600px] h-[600px] bg-pink-400/5 rounded-full blur-3xl"
          style={{ transform: `translate(${-mousePos.x}px, ${-mousePos.y}px)` }}
        />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-lime-400/3 rounded-full blur-3xl" />

        {/* Animated grid */}
        <div className="absolute inset-0 opacity-[0.02]">
          <div className="h-full w-full"
            style={{
              backgroundImage: `
                linear-gradient(0deg, transparent 24%, hsl(187 92% 69% / 0.05) 25%, hsl(187 92% 69% / 0.05) 26%, transparent 27%, transparent 74%, hsl(187 92% 69% / 0.05) 75%, hsl(187 92% 69% / 0.05) 76%, transparent 77%, transparent),
                linear-gradient(90deg, transparent 24%, hsl(330 85% 65% / 0.05) 25%, hsl(330 85% 65% / 0.05) 26%, transparent 27%, transparent 74%, hsl(330 85% 65% / 0.05) 75%, hsl(330 85% 65% / 0.05) 76%, transparent 77%, transparent)
              `,
              backgroundSize: '100px 100px',
              animation: 'gridMove 30s linear infinite'
            }}
          />
        </div>
      </div>

      {/* Header with glass effect */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/80 border-b border-border/50">
        <div className="relative">
          {/* Header glow effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/5 via-pink-400/5 to-lime-400/5" />

          <div className="relative max-w-[1600px] mx-auto px-6 py-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-pink-400 blur-xl opacity-50 animate-pulse" />
                    <Activity className="h-8 w-8 text-cyan-400 relative" />
                  </div>
                  <h1 className="text-4xl font-bold">
                    <span className="bg-gradient-to-r from-cyan-400 via-pink-400 to-lime-400 bg-clip-text text-transparent animate-gradientShift bg-[length:200%_auto]">
                      Command Center
                    </span>
                  </h1>
                </div>
                <p className="text-muted-foreground flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-pink-400 animate-pulse" />
                  Real-time sponsorship intelligence and analytics
                </p>
              </div>

              <div className="flex items-center gap-4">
                {/* Time Period Selector with cyberpunk styling */}
                <div className="relative">
                  <div className="absolute -inset-1 bg-gradient-to-r from-cyan-400/20 to-pink-400/20 rounded-lg blur opacity-50" />
                  <Tabs value={period} onValueChange={(value) => handlePeriodChange(value as TimePeriod)} className="relative">
                    <TabsList className="bg-card/50 backdrop-blur-sm border border-border/50">
                      <TabsTrigger value="week" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500/20 data-[state=active]:to-blue-500/20">
                        7D
                      </TabsTrigger>
                      <TabsTrigger value="month" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500/20 data-[state=active]:to-blue-500/20">
                        30D
                      </TabsTrigger>
                      <TabsTrigger value="quarter" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500/20 data-[state=active]:to-blue-500/20">
                        90D
                      </TabsTrigger>
                      <TabsTrigger value="all" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500/20 data-[state=active]:to-blue-500/20">
                        ALL
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>

                {/* Refresh Button with neon effect */}
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="relative group overflow-hidden border-primary/30 hover:border-primary/50"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/10 to-pink-400/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <RefreshCw className={`h-4 w-4 relative z-10 ${isRefreshing ? 'animate-spin text-cyan-400' : ''}`} />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1600px] mx-auto px-6 py-8">
        <div className="space-y-8">
          {/* Live Status Indicators */}
          <div className="flex items-center gap-6 animate-slideInUp">
            {[
              { label: 'System Status', status: 'Online', color: 'from-green-400 to-lime-400' },
              { label: 'Data Sync', status: 'Live', color: 'from-cyan-400 to-blue-400' },
              { label: 'AI Analysis', status: 'Active', color: 'from-pink-400 to-purple-400' }
            ].map((item, index) => (
              <div
                key={item.label}
                className="flex items-center gap-2"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="relative">
                  <div className={`absolute inset-0 bg-gradient-to-r ${item.color} blur-md animate-pulse`} />
                  <div className={`relative w-2 h-2 rounded-full bg-gradient-to-r ${item.color}`} />
                </div>
                <span className="text-xs text-muted-foreground">
                  {item.label}: <span className={`font-semibold bg-gradient-to-r ${item.color} bg-clip-text text-transparent`}>{item.status}</span>
                </span>
              </div>
            ))}
          </div>

          {/* Stats Overview with enhanced styling */}
          <div className="relative animate-slideInUp" style={{ animationDelay: '0.1s' }}>
            <div className="absolute -inset-1 bg-gradient-to-r from-cyan-400/10 via-pink-400/10 to-lime-400/10 rounded-xl blur-xl" />
            <div className="relative">
              <StatsOverview deals={sampleDeals} period={period} />
            </div>
          </div>

          {/* Two Column Layout with glass cards */}
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="relative animate-slideInUp" style={{ animationDelay: '0.2s' }}>
              <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-400/10 to-blue-400/10 rounded-xl blur-lg" />
              <div className="relative bg-card/50 backdrop-blur-sm rounded-xl border border-border/50 overflow-hidden">
                <PipelineSummary deals={sampleDeals} period={period} />
              </div>
            </div>
            <div className="relative animate-slideInUp" style={{ animationDelay: '0.3s' }}>
              <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-400/10 to-purple-400/10 rounded-xl blur-lg" />
              <div className="relative bg-card/50 backdrop-blur-sm rounded-xl border border-border/50 overflow-hidden">
                <RecentActivities activities={sampleActivities} limit={5} />
              </div>
            </div>
          </div>

          {/* Three Column Layout with enhanced cards */}
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            <div className="relative animate-slideInUp" style={{ animationDelay: '0.4s' }}>
              <div className="absolute -inset-0.5 bg-gradient-to-r from-lime-400/10 to-green-400/10 rounded-xl blur-lg" />
              <div className="relative bg-card/50 backdrop-blur-sm rounded-xl border border-border/50 overflow-hidden">
                <DealsByProbability deals={sampleDeals} period={period} />
              </div>
            </div>
            <div className="relative animate-slideInUp" style={{ animationDelay: '0.5s' }}>
              <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-400/10 to-pink-400/10 rounded-xl blur-lg" />
              <div className="relative bg-card/50 backdrop-blur-sm rounded-xl border border-border/50 overflow-hidden">
                <TopCompanies deals={sampleDeals} period={period} limit={5} />
              </div>
            </div>
            <div className="space-y-8">
              <div className="relative animate-slideInUp" style={{ animationDelay: '0.6s' }}>
                <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-400/10 to-lime-400/10 rounded-xl blur-lg" />
                <div className="relative bg-card/50 backdrop-blur-sm rounded-xl border border-border/50 overflow-hidden">
                  <QuickActions />
                </div>
              </div>
              <div className="relative animate-slideInUp" style={{ animationDelay: '0.7s' }}>
                <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-400/10 to-orange-400/10 rounded-xl blur-lg" />
                <div className="relative bg-card/50 backdrop-blur-sm rounded-xl border border-border/50 overflow-hidden">
                  <UpcomingReminders reminders={sampleReminders} limit={3} />
                </div>
              </div>
            </div>
          </div>

          {/* Full Width Team Performance with enhanced styling */}
          <div className="relative animate-slideInUp" style={{ animationDelay: '0.8s' }}>
            <div className="absolute -inset-1 bg-gradient-to-r from-purple-400/10 via-pink-400/10 to-cyan-400/10 rounded-xl blur-xl" />
            <div className="relative bg-card/50 backdrop-blur-sm rounded-xl border border-border/50 overflow-hidden">
              <TeamPerformance deals={sampleDeals} period={period} />
            </div>
          </div>
        </div>
      </main>

      {/* Floating Action Indicators */}
      <div className="fixed bottom-8 right-8 flex flex-col gap-3">
        <div className="relative group cursor-pointer">
          <div className="absolute -inset-1 bg-gradient-to-r from-cyan-400 to-pink-400 rounded-full blur opacity-50 group-hover:opacity-75 animate-pulse transition-opacity" />
          <div className="relative bg-gradient-to-r from-cyan-500 to-pink-500 p-4 rounded-full shadow-2xl">
            <TrendingUp className="h-6 w-6 text-white" />
          </div>
        </div>
      </div>
    </div>
  );
}
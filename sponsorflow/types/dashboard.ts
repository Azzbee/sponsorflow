export interface DashboardStats {
  totalCompanies: number;
  totalDeals: number;
  totalValue: number;
  conversionRate: number;
  avgDealSize: number;
  wonDeals: number;
  lostDeals: number;
  activeDeals: number;
}

export interface ActivityItem {
  id: string;
  type: 'contact' | 'deal' | 'note' | 'meeting';
  title: string;
  description?: string;
  timestamp: Date;
  user: string;
}

export interface DealsByStage {
  stage: string;
  count: number;
  value: number;
}

export interface RevenueByMonth {
  month: string;
  revenue: number;
  deals: number;
}

export interface TopCompany {
  id: string;
  name: string;
  value: number;
  deals: number;
  status: string;
}

export interface UpcomingTask {
  id: string;
  title: string;
  description?: string;
  dueDate: Date;
  priority: 'low' | 'medium' | 'high';
  assignee?: string;
}

export interface DashboardData {
  stats: DashboardStats;
  recentActivity: ActivityItem[];
  dealsByStage: DealsByStage[];
  revenueByMonth: RevenueByMonth[];
  topCompanies: TopCompany[];
  upcomingTasks: UpcomingTask[];
}
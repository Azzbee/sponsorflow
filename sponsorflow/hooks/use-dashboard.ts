'use client';

import { useState, useEffect } from 'react';
import { DashboardData } from '@/types/dashboard';

export function useDashboard() {
  const [data, setData] = useState<DashboardData>({
    stats: {
      totalCompanies: 0,
      totalDeals: 0,
      totalValue: 0,
      conversionRate: 0,
      avgDealSize: 0,
      wonDeals: 0,
      lostDeals: 0,
      activeDeals: 0
    },
    recentActivity: [],
    dealsByStage: [],
    revenueByMonth: [],
    topCompanies: [],
    upcomingTasks: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Fetch overview stats
        const statsResponse = await fetch('/api/stats?type=overview');
        if (!statsResponse.ok) throw new Error('Failed to fetch stats');
        const statsData = await statsResponse.json();

        // Fetch pipeline data
        const pipelineResponse = await fetch('/api/stats?type=pipeline');
        if (!pipelineResponse.ok) throw new Error('Failed to fetch pipeline');
        const pipelineData = await pipelineResponse.json();

        // Fetch timeline data for revenue chart
        const timelineResponse = await fetch('/api/stats?type=timeline&months=6');
        if (!timelineResponse.ok) throw new Error('Failed to fetch timeline');
        const timelineData = await timelineResponse.json();

        // Transform the data
        const dashboardData: DashboardData = {
          stats: statsData.summary || {
            totalCompanies: 0,
            totalDeals: 0,
            totalValue: 0,
            conversionRate: 0,
            avgDealSize: 0,
            wonDeals: 0,
            lostDeals: 0,
            activeDeals: 0
          },
          recentActivity: statsData.recentContacts?.map((contact: any) => ({
            id: contact.id,
            type: 'contact' as const,
            title: `Contacted ${contact.name}`,
            description: contact.company || 'Unknown company',
            timestamp: new Date(contact.last_contact_at || contact.created_at),
            user: contact.user_name || 'Unknown user'
          })) || [],
          dealsByStage: Object.entries(pipelineData.pipeline || {}).map(([stage, deals]: [string, any]) => ({
            stage,
            count: deals.length,
            value: deals.reduce((sum: number, d: any) => sum + (d.amount || 0), 0)
          })),
          revenueByMonth: timelineData.map((item: any) => ({
            month: item.month,
            revenue: item.total_value || 0,
            deals: item.deal_count || 0
          })),
          topCompanies: statsData.companies?.top?.map((company: any) => ({
            id: company.id,
            name: company.name,
            value: company.total_value || 0,
            deals: company.deal_count || 0,
            status: company.status || 'lead'
          })) || [],
          upcomingTasks: [] // Can be implemented later
        };

        setData(dashboardData);
        setError(null);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setError('Failed to load dashboard data');
        // Set some default data to prevent the dashboard from breaking
        setData({
          stats: {
            totalCompanies: 0,
            totalDeals: 0,
            totalValue: 0,
            conversionRate: 0,
            avgDealSize: 0,
            wonDeals: 0,
            lostDeals: 0,
            activeDeals: 0
          },
          recentActivity: [],
          dealsByStage: [],
          revenueByMonth: [],
          topCompanies: [],
          upcomingTasks: []
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();

    // Refresh dashboard data every 30 seconds
    const interval = setInterval(fetchDashboardData, 30000);

    return () => clearInterval(interval);
  }, []);

  const refreshData = async () => {
    setLoading(true);
    // Re-trigger the useEffect by changing state
    const fetchDashboardData = async () => {
      try {
        const statsResponse = await fetch('/api/stats?type=overview');
        if (!statsResponse.ok) throw new Error('Failed to fetch stats');
        const statsData = await statsResponse.json();

        const pipelineResponse = await fetch('/api/stats?type=pipeline');
        if (!pipelineResponse.ok) throw new Error('Failed to fetch pipeline');
        const pipelineData = await pipelineResponse.json();

        const timelineResponse = await fetch('/api/stats?type=timeline&months=6');
        if (!timelineResponse.ok) throw new Error('Failed to fetch timeline');
        const timelineData = await timelineResponse.json();

        const dashboardData: DashboardData = {
          stats: statsData.summary || {
            totalCompanies: 0,
            totalDeals: 0,
            totalValue: 0,
            conversionRate: 0,
            avgDealSize: 0,
            wonDeals: 0,
            lostDeals: 0,
            activeDeals: 0
          },
          recentActivity: statsData.recentContacts?.map((contact: any) => ({
            id: contact.id,
            type: 'contact' as const,
            title: `Contacted ${contact.name}`,
            description: contact.company || 'Unknown company',
            timestamp: new Date(contact.last_contact_at || contact.created_at),
            user: contact.user_name || 'Unknown user'
          })) || [],
          dealsByStage: Object.entries(pipelineData.pipeline || {}).map(([stage, deals]: [string, any]) => ({
            stage,
            count: deals.length,
            value: deals.reduce((sum: number, d: any) => sum + (d.amount || 0), 0)
          })),
          revenueByMonth: timelineData.map((item: any) => ({
            month: item.month,
            revenue: item.total_value || 0,
            deals: item.deal_count || 0
          })),
          topCompanies: statsData.companies?.top?.map((company: any) => ({
            id: company.id,
            name: company.name,
            value: company.total_value || 0,
            deals: company.deal_count || 0,
            status: company.status || 'lead'
          })) || [],
          upcomingTasks: []
        };

        setData(dashboardData);
        setError(null);
      } catch (error) {
        console.error('Error refreshing dashboard data:', error);
        setError('Failed to refresh dashboard data');
      } finally {
        setLoading(false);
      }
    };

    await fetchDashboardData();
  };

  return {
    data,
    loading,
    error,
    refreshData
  };
}
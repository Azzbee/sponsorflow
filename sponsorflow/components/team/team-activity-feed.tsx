'use client';

import { useState } from 'react';
import { TeamActivity, TeamMember, ActivityFilter } from '@/types/team';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MemberActivity } from './member-activity';
import { Activity, Filter, Search, RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface TeamActivityFeedProps {
  activities: TeamActivity[];
  members: TeamMember[];
  onRefresh?: () => Promise<void>;
  autoRefresh?: boolean;
  refreshInterval?: number; // in seconds
}

export function TeamActivityFeed({
  activities,
  members,
  onRefresh,
  autoRefresh = false,
  refreshInterval = 30,
}: TeamActivityFeedProps) {
  const [filters, setFilters] = useState<ActivityFilter>({});
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  // Auto-refresh logic (mock polling)
  useState(() => {
    if (autoRefresh && onRefresh) {
      const interval = setInterval(async () => {
        await handleRefresh();
      }, refreshInterval * 1000);
      return () => clearInterval(interval);
    }
  });

  const handleRefresh = async () => {
    if (!onRefresh) return;

    setIsRefreshing(true);
    try {
      await onRefresh();
      setLastRefresh(new Date());
    } finally {
      setIsRefreshing(false);
    }
  };

  const filteredActivities = activities.filter((activity) => {
    // Filter by member
    if (filters.memberIds && filters.memberIds.length > 0) {
      if (!filters.memberIds.includes(activity.memberId)) return false;
    }

    // Filter by action type
    if (filters.types && filters.types.length > 0) {
      if (!filters.types.includes(activity.action)) return false;
    }

    // Filter by target type
    if (filters.targetTypes && filters.targetTypes.length > 0) {
      if (!filters.targetTypes.includes(activity.targetType)) return false;
    }

    // Filter by date range
    if (filters.dateFrom) {
      if (new Date(activity.createdAt) < filters.dateFrom) return false;
    }
    if (filters.dateTo) {
      if (new Date(activity.createdAt) > filters.dateTo) return false;
    }

    // Filter by search
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesName = activity.memberName.toLowerCase().includes(searchLower);
      const matchesTarget = activity.targetName.toLowerCase().includes(searchLower);
      if (!matchesName && !matchesTarget) return false;
    }

    return true;
  });

  const updateFilter = (key: keyof ActivityFilter, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({});
  };

  const hasActiveFilters =
    (filters.memberIds && filters.memberIds.length > 0) ||
    (filters.types && filters.types.length > 0) ||
    (filters.targetTypes && filters.targetTypes.length > 0) ||
    filters.search ||
    filters.dateFrom ||
    filters.dateTo;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Team Activity Feed
            </CardTitle>
            <CardDescription>
              Real-time updates from your team
              {autoRefresh && ` • Auto-refresh every ${refreshInterval}s`}
            </CardDescription>
          </div>
          {onRefresh && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search activities..."
              value={filters.search || ''}
              onChange={(e) => updateFilter('search', e.target.value)}
              className="pl-9"
            />
          </div>

          <Select
            value={
              filters.memberIds && filters.memberIds.length > 0
                ? filters.memberIds[0]
                : 'all'
            }
            onValueChange={(value) =>
              updateFilter('memberIds', value === 'all' ? undefined : [value])
            }
          >
            <SelectTrigger className="w-[180px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="All Members" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Members</SelectItem>
              {members.map((member) => (
                <SelectItem key={member.id} value={member.id}>
                  {member.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={
              filters.types && filters.types.length > 0 ? filters.types[0] : 'all'
            }
            onValueChange={(value) =>
              updateFilter('types', value === 'all' ? undefined : [value])
            }
          >
            <SelectTrigger className="w-[180px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="All Actions" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Actions</SelectItem>
              <SelectItem value="created">Created</SelectItem>
              <SelectItem value="updated">Updated</SelectItem>
              <SelectItem value="deleted">Deleted</SelectItem>
              <SelectItem value="assigned">Assigned</SelectItem>
              <SelectItem value="commented">Commented</SelectItem>
              <SelectItem value="mentioned">Mentioned</SelectItem>
              <SelectItem value="moved">Moved</SelectItem>
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear
            </Button>
          )}
        </div>

        {/* Filter Summary */}
        {hasActiveFilters && (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-500">Active filters:</span>
            {filters.memberIds && filters.memberIds.length > 0 && (
              <Badge variant="secondary">
                {members.find((m) => m.id === filters.memberIds![0])?.name}
              </Badge>
            )}
            {filters.types && filters.types.length > 0 && (
              <Badge variant="secondary">{filters.types[0]}</Badge>
            )}
            {filters.search && (
              <Badge variant="secondary">Search: {filters.search}</Badge>
            )}
          </div>
        )}

        {/* Results Count */}
        <div className="text-sm text-gray-500">
          Showing {filteredActivities.length} of {activities.length} activities
        </div>

        {/* Activity List */}
        <MemberActivity activities={filteredActivities} limit={50} />
      </CardContent>
    </Card>
  );
}

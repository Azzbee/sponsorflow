'use client';

import { useState } from 'react';
import { Company, CompanySize } from '@/types/company';
import { CompanyCard } from './company-card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Filter } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';

interface CompanyListProps {
  companies: Company[];
  contactCounts?: Record<string, number>;
  dealCounts?: Record<string, number>;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  industryFilter?: string;
  onIndustryChange?: (industry: string) => void;
  sizeFilter?: CompanySize;
  onSizeChange?: (size: CompanySize | undefined) => void;
  industries?: string[];
  onEdit?: (company: Company) => void;
  onDelete?: (companyId: string) => void;
}

export function CompanyList({
  companies,
  contactCounts = {},
  dealCounts = {},
  searchQuery = '',
  onSearchChange,
  industryFilter,
  onIndustryChange,
  sizeFilter,
  onSizeChange,
  industries = [],
  onEdit,
  onDelete,
}: CompanyListProps) {
  const [localSearch, setLocalSearch] = useState(searchQuery);

  const handleSearchChange = (value: string) => {
    setLocalSearch(value);
    onSearchChange?.(value);
  };

  if (companies.length === 0 && !searchQuery && !industryFilter && !sizeFilter) {
    return (
      <EmptyState
        icon={Search}
        title="No companies yet"
        description="Start by adding your first company to begin tracking sponsorship opportunities."
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search companies..."
            value={localSearch}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Industry Filter */}
        {industries.length > 0 && (
          <Select
            value={industryFilter || 'all'}
            onValueChange={(value) => onIndustryChange?.(value === 'all' ? '' : value)}
          >
            <SelectTrigger className="w-full sm:w-[180px]">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="All Industries" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Industries</SelectItem>
              {industries.map((industry) => (
                <SelectItem key={industry} value={industry}>
                  {industry}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {/* Size Filter */}
        <Select
          value={sizeFilter || 'all'}
          onValueChange={(value) =>
            onSizeChange?.(value === 'all' ? undefined : (value as CompanySize))
          }
        >
          <SelectTrigger className="w-full sm:w-[180px]">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="All Sizes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sizes</SelectItem>
            <SelectItem value={CompanySize.STARTUP}>Startup</SelectItem>
            <SelectItem value={CompanySize.SME}>SME</SelectItem>
            <SelectItem value={CompanySize.ENTERPRISE}>Enterprise</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Results Count */}
      <div className="text-sm text-gray-600">
        {companies.length} {companies.length === 1 ? 'company' : 'companies'}
        {(searchQuery || industryFilter || sizeFilter) && ' found'}
      </div>

      {/* Company Grid */}
      {companies.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {companies.map((company) => (
            <CompanyCard
              key={company.id}
              company={company}
              contactCount={contactCounts[company.id] || 0}
              dealCount={dealCounts[company.id] || 0}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Search}
          title="No companies found"
          description="Try adjusting your search or filters to find what you're looking for."
        />
      )}
    </div>
  );
}

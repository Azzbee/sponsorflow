'use client';

import Link from 'next/link';
import { Company, CompanySize, CompanyRelationship } from '@/types/company';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Building2,
  MapPin,
  Globe,
  MoreVertical,
  Edit,
  Trash2,
  ExternalLink,
  Users,
  Clock,
  UserCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatDistanceToNow } from 'date-fns';

interface CompanyCardProps {
  company: Company;
  contactCount?: number;
  dealCount?: number;
  relationship?: CompanyRelationship;
  onEdit?: (company: Company) => void;
  onDelete?: (companyId: string) => void;
}

const sizeLabels: Record<CompanySize, string> = {
  [CompanySize.STARTUP]: 'Startup',
  [CompanySize.SME]: 'SME',
  [CompanySize.ENTERPRISE]: 'Enterprise',
};

const sizeColors: Record<CompanySize, string> = {
  [CompanySize.STARTUP]: 'bg-green-100 text-green-700',
  [CompanySize.SME]: 'bg-blue-100 text-blue-700',
  [CompanySize.ENTERPRISE]: 'bg-purple-100 text-purple-700',
};

export function CompanyCard({
  company,
  contactCount = 0,
  dealCount = 0,
  relationship,
  onEdit,
  onDelete,
}: CompanyCardProps) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Card className="group hover:shadow-md transition-shadow duration-200">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1">
            {/* Company Icon */}
            <div className="p-2 bg-blue-100 rounded-lg flex-shrink-0">
              <Building2 className="w-5 h-5 text-blue-600" />
            </div>

            {/* Company Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <Link href={`/companies/${company.id}`}>
                  <h3 className="font-semibold text-gray-900 hover:text-blue-600 transition-colors line-clamp-1">
                    {company.name}
                  </h3>
                </Link>
                {/* Assigned Owner Avatar */}
                {relationship?.assigned_to && (
                  <Avatar className="h-5 w-5 ring-2 ring-white">
                    <AvatarImage
                      src={relationship.assigned_to_avatar}
                      alt={relationship.assigned_to_name || 'Owner'}
                    />
                    <AvatarFallback className="text-[8px] bg-blue-100 text-blue-700">
                      {getInitials(relationship.assigned_to_name || 'UN')}
                    </AvatarFallback>
                  </Avatar>
                )}
              </div>
              {company.industry && (
                <p className="text-sm text-gray-500 mt-0.5">{company.industry}</p>
              )}
            </div>
          </div>

          {/* Actions Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-gray-100 rounded">
              <MoreVertical className="w-4 h-4 text-gray-500" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {onEdit && (
                <DropdownMenuItem onClick={() => onEdit(company)}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </DropdownMenuItem>
              )}
              <DropdownMenuItem asChild>
                <Link href={`/companies/${company.id}`}>
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View Details
                </Link>
              </DropdownMenuItem>
              {onDelete && (
                <DropdownMenuItem
                  onClick={() => {
                    if (
                      window.confirm(
                        `Are you sure you want to delete ${company.name}? This will also delete all associated contacts.`
                      )
                    ) {
                      onDelete(company.id);
                    }
                  }}
                  className="text-red-600"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Company Size Badge */}
        {company.size && (
          <div>
            <Badge
              variant="secondary"
              className={cn('text-xs', sizeColors[company.size])}
            >
              {sizeLabels[company.size]}
            </Badge>
          </div>
        )}

        {/* Location */}
        {company.location && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <MapPin className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{company.location}</span>
          </div>
        )}

        {/* Website */}
        {company.website && (
          <div className="flex items-center gap-2 text-sm">
            <Globe className="w-4 h-4 flex-shrink-0 text-gray-600" />
            <a
              href={company.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline truncate"
              onClick={(e) => e.stopPropagation()}
            >
              {company.website.replace(/^https?:\/\//, '')}
            </a>
          </div>
        )}

        {/* Description */}
        {company.description && (
          <p className="text-sm text-gray-600 line-clamp-2">
            {company.description}
          </p>
        )}

        {/* Last Contact Info */}
        {relationship?.last_contact_at && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground bg-green-50 border border-green-200 rounded-lg p-2">
            <Clock className="w-4 h-4 text-green-600 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs truncate">
                Last contact:{' '}
                <span className="font-medium text-green-700">
                  {formatDistanceToNow(new Date(relationship.last_contact_at), {
                    addSuffix: true,
                  })}
                </span>
                {relationship.last_contact_by_name && (
                  <span className="text-muted-foreground">
                    {' '}
                    by {relationship.last_contact_by_name}
                  </span>
                )}
              </p>
            </div>
          </div>
        )}

        {/* Relationship Owner */}
        {relationship?.assigned_to && (
          <div className="flex items-center gap-2 text-sm">
            <UserCheck className="w-4 h-4 text-blue-600 flex-shrink-0" />
            <span className="text-xs text-muted-foreground">
              Owner: <span className="font-medium text-foreground">{relationship.assigned_to_name}</span>
            </span>
          </div>
        )}

        {/* Stats */}
        <div className="flex items-center gap-4 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-1.5 text-sm text-gray-600">
            <Users className="w-4 h-4" />
            <span>
              {contactCount} {contactCount === 1 ? 'contact' : 'contacts'}
            </span>
          </div>
          {dealCount > 0 && (
            <div className="flex items-center gap-1.5 text-sm text-gray-600">
              <Building2 className="w-4 h-4" />
              <span>
                {dealCount} {dealCount === 1 ? 'deal' : 'deals'}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

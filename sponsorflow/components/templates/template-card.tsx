'use client';

import { EmailTemplate } from '@/types/email';
import { getCategoryLabel, getCategoryColor } from '@/lib/merge-fields';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { MoreVertical, Edit, Trash2, Copy, Mail, Star } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface TemplateCardProps {
  template: EmailTemplate;
  onEdit?: (template: EmailTemplate) => void;
  onDelete?: (templateId: string) => void;
  onDuplicate?: (template: EmailTemplate) => void;
  onUse?: (template: EmailTemplate) => void;
}

export function TemplateCard({
  template,
  onEdit,
  onDelete,
  onDuplicate,
  onUse,
}: TemplateCardProps) {
  return (
    <Card className="p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-gray-900">{template.name}</h3>
            {template.is_default && (
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            )}
          </div>
          <Badge
            variant="secondary"
            className={getCategoryColor(template.category)}
          >
            {getCategoryLabel(template.category)}
          </Badge>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {onUse && (
              <>
                <DropdownMenuItem onClick={() => onUse(template)}>
                  <Mail className="w-4 h-4 mr-2" />
                  Use Template
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}
            {onEdit && (
              <DropdownMenuItem onClick={() => onEdit(template)}>
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </DropdownMenuItem>
            )}
            {onDuplicate && (
              <DropdownMenuItem onClick={() => onDuplicate(template)}>
                <Copy className="w-4 h-4 mr-2" />
                Duplicate
              </DropdownMenuItem>
            )}
            {onDelete && !template.is_default && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => {
                    if (
                      window.confirm(
                        `Are you sure you want to delete "${template.name}"?`
                      )
                    ) {
                      onDelete(template.id);
                    }
                  }}
                  className="text-red-600"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="space-y-2">
        <div>
          <p className="text-xs font-medium text-gray-500 mb-1">Subject:</p>
          <p className="text-sm text-gray-900 line-clamp-1">{template.subject}</p>
        </div>

        <div>
          <p className="text-xs font-medium text-gray-500 mb-1">Preview:</p>
          <p className="text-sm text-gray-600 line-clamp-3">{template.body}</p>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
        <span>Used {template.usage_count} times</span>
        {onUse && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onUse(template)}
            className="h-7 text-xs"
          >
            <Mail className="w-3 h-3 mr-1" />
            Use Template
          </Button>
        )}
      </div>
    </Card>
  );
}

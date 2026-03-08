'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export interface MobileTableColumn {
  key: string;
  label: string;
  render?: (value: any, item: any) => React.ReactNode;
  badge?: boolean;
  primary?: boolean;
}

export interface MobileTableAction {
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  onClick: (item: any) => void;
  variant?: 'default' | 'destructive';
}

interface MobileTableProps<T> {
  data: T[];
  columns: MobileTableColumn[];
  actions?: MobileTableAction[];
  keyExtractor: (item: T) => string;
}

export function MobileTable<T>({
  data,
  columns,
  actions,
  keyExtractor,
}: MobileTableProps<T>) {
  const primaryColumn = columns.find((c) => c.primary) || columns[0];
  const otherColumns = columns.filter((c) => c !== primaryColumn);

  return (
    <div className="space-y-3 md:hidden">
      {data.map((item) => (
        <Card key={keyExtractor(item)}>
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0 space-y-2">
                {/* Primary field */}
                <div>
                  <p className="font-medium truncate">
                    {primaryColumn.render
                      ? primaryColumn.render((item as any)[primaryColumn.key], item)
                      : (item as any)[primaryColumn.key]}
                  </p>
                </div>

                {/* Other fields */}
                <div className="space-y-1">
                  {otherColumns.map((column) => {
                    const value = (item as any)[column.key];
                    if (!value && value !== 0) return null;

                    return (
                      <div key={column.key} className="flex items-center gap-2 text-sm">
                        <span className="text-muted-foreground">{column.label}:</span>
                        {column.badge ? (
                          <Badge variant="secondary" className="text-xs">
                            {column.render ? column.render(value, item) : value}
                          </Badge>
                        ) : (
                          <span className="font-medium">
                            {column.render ? column.render(value, item) : value}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Actions */}
              {actions && actions.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="flex-shrink-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {actions.map((action, idx) => {
                      const Icon = action.icon;
                      return (
                        <DropdownMenuItem
                          key={idx}
                          onClick={() => action.onClick(item)}
                          className={action.variant === 'destructive' ? 'text-destructive' : ''}
                        >
                          {Icon && <Icon className="mr-2 h-4 w-4" />}
                          {action.label}
                        </DropdownMenuItem>
                      );
                    })}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

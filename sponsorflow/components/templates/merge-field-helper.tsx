'use client';

import { useState } from 'react';
import { ChevronDown, Plus } from 'lucide-react';
import { AVAILABLE_MERGE_FIELDS } from '@/lib/merge-fields';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface MergeFieldHelperProps {
  onInsert: (field: string) => void;
}

export function MergeFieldHelper({ onInsert }: MergeFieldHelperProps) {
  const [open, setOpen] = useState(false);

  const handleInsert = (fieldName: string) => {
    onInsert(`{{${fieldName}}}`);
    setOpen(false);
  };

  return (
    <div className="space-y-2">
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <Plus className="w-4 h-4" />
            Insert Merge Field
            <ChevronDown className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-80">
          {AVAILABLE_MERGE_FIELDS.map((field) => (
            <DropdownMenuItem
              key={field.field}
              onClick={() => handleInsert(field.field)}
              className="flex flex-col items-start py-3"
            >
              <div className="font-medium text-sm">
                {`{{${field.field}}}`}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {field.description}
              </div>
              <div className="text-xs text-gray-400 mt-1 italic">
                Example: {field.example}
              </div>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <p className="text-xs text-blue-800 font-medium mb-2">
          Available Merge Fields:
        </p>
        <div className="flex flex-wrap gap-2">
          {AVAILABLE_MERGE_FIELDS.map((field) => (
            <button
              key={field.field}
              onClick={() => handleInsert(field.field)}
              className="text-xs bg-white border border-blue-200 rounded px-2 py-1 hover:bg-blue-50 transition-colors"
              title={field.description}
            >
              {`{{${field.field}}}`}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

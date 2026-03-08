'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { MoreVertical, Edit, Trash2, User, TrendingUp, Mail } from 'lucide-react';
import { Deal } from '@/types';
import { cn } from '@/lib/utils';
import { memo, useState } from 'react';

// Helper functions
function getDaysInStage(stageEnteredAt: string | Date | undefined): number {
  if (!stageEnteredAt) return 0;
  const enteredDate = new Date(stageEnteredAt);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - enteredDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

function formatCurrency(amount: number | undefined): string {
  if (!amount) return '$0';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(amount);
}

function getProbabilityColor(probability: number | undefined): string {
  if (!probability) return 'text-gray-500';
  if (probability >= 70) return 'text-green-500';
  if (probability >= 40) return 'text-yellow-500';
  return 'text-red-500';
}

interface DealCardProps {
  deal: Deal;
  onClick?: () => void;
  onEdit?: (deal: Deal) => void;
  onDelete?: (dealId: string) => void;
  isDragging?: boolean;
}

const DealCard = memo(function DealCard({ deal, onEdit, onDelete }: DealCardProps) {

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: deal.id,
    data: {
      type: 'Deal',
      deal,
    }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const daysInStage = getDaysInStage(deal.stage_changed_at);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "bg-white rounded-lg border border-gray-200 p-4 mb-3 cursor-grab active:cursor-grabbing",
        "hover:shadow-md transition-shadow duration-200",
        "group relative",
        isDragging && "opacity-50 shadow-xl rotate-2 ring-2 ring-blue-400"
      )}
    >
      {/* Card Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 text-sm mb-1 line-clamp-1">
            {deal.company_name || 'Untitled Deal'}
          </h3>
          <p className="text-xs text-gray-500 flex items-center gap-1">
            <User className="w-3 h-3" />
            {deal.contact_name || 'No contact'}
          </p>
        </div>
        
        {/* Quick Actions Menu */}
        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
            }}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <MoreVertical className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      </div>

      {/* Amount */}
      <div className="mb-3">
        <p className="text-lg font-bold text-gray-900">
          {formatCurrency(deal.amount)}
        </p>
      </div>

      {/* Metadata Row */}
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1">
          <TrendingUp className={cn("w-3 h-3", getProbabilityColor(deal.probability))} />
          <span className={getProbabilityColor(deal.probability)}>
            {deal.probability}% likely
          </span>
        </div>
        
        <div className="text-gray-500">
          {daysInStage} {daysInStage === 1 ? 'day' : 'days'}
        </div>
      </div>

      {/* Assignee Badge */}
      {deal.assignee_name && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
              <span className="text-xs font-medium text-blue-700">
                {deal.assignee_name.charAt(0).toUpperCase()}
              </span>
            </div>
            <span className="text-xs text-gray-600">{deal.assignee_name}</span>
          </div>
        </div>
      )}

      {/* Hidden action buttons for accessibility */}
      <div className="hidden group-hover:flex absolute top-2 right-2 gap-1 bg-white rounded shadow-sm border border-gray-200 p-1">
        {onEdit && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(deal);
            }}
            className="p-1.5 hover:bg-blue-50 rounded text-blue-600"
            aria-label="Edit deal"
          >
            <Edit className="w-3.5 h-3.5" />
          </button>
        )}
        {onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (window.confirm(`Delete deal with ${deal.companyName}?`)) {
                onDelete(deal.id);
              }
            }}
            className="p-1.5 hover:bg-red-50 rounded text-red-600"
            aria-label="Delete deal"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
});

export { DealCard };

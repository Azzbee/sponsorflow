'use client';

import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { Deal, PipelineStage, ColumnStats } from '@/types/pipeline';
import { DealCard } from './deal-card';
import { cn, formatCurrency } from '@/lib/utils';
import { memo, useMemo } from 'react';

interface ColumnProps {
  id: PipelineStage;
  title: string;
  color: string;
  deals: Deal[];
  onAddDeal?: (stage: PipelineStage) => void;
  onEditDeal?: (deal: Deal) => void;
  onDeleteDeal?: (dealId: string) => void;
}

const Column = memo(function Column({
  id,
  title,
  color,
  deals,
  onAddDeal,
  onEditDeal,
  onDeleteDeal,
}: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id,
    data: {
      type: 'Column',
      stage: id,
    },
  });

  // Calculate column statistics
  const stats: ColumnStats = useMemo(() => {
    return deals.reduce(
      (acc, deal) => ({
        count: acc.count + 1,
        totalValue: acc.totalValue + deal.amountAsked,
        weightedValue: acc.weightedValue + (deal.amountAsked * deal.probability / 100),
      }),
      { count: 0, totalValue: 0, weightedValue: 0 }
    );
  }, [deals]);

  const dealIds = useMemo(() => deals.map(deal => deal.id), [deals]);

  return (
    <div className="flex flex-col h-full min-w-[320px] max-w-[320px]">
      {/* Column Header */}
      <div className="mb-4 sticky top-0 bg-gray-50 z-10 pb-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div 
              className={cn("w-3 h-3 rounded-full", color)}
              aria-hidden="true"
            />
            <h2 className="font-semibold text-gray-900">{title}</h2>
            <span className="text-sm text-gray-500 bg-gray-200 px-2 py-0.5 rounded-full">
              {stats.count}
            </span>
          </div>
          
          {onAddDeal && (
            <button
              onClick={() => onAddDeal(id)}
              className="p-1.5 hover:bg-gray-200 rounded-md transition-colors"
              aria-label={`Add deal to ${title}`}
            >
              <Plus className="w-4 h-4 text-gray-600" />
            </button>
          )}
        </div>

        {/* Column Stats */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-600">Total:</span>
            <span className="font-semibold text-gray-900">
              {formatCurrency(stats.totalValue)}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-600">Weighted:</span>
            <span className="font-semibold text-blue-600">
              {formatCurrency(stats.weightedValue)}
            </span>
          </div>
        </div>
      </div>

      {/* Droppable Area */}
      <div
        ref={setNodeRef}
        className={cn(
          "flex-1 rounded-lg p-3 transition-all duration-200",
          "bg-gray-100/50 border-2 border-dashed border-transparent",
          isOver && "bg-blue-50 border-blue-300 shadow-inner"
        )}
      >
        <SortableContext items={dealIds} strategy={verticalListSortingStrategy}>
          {deals.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-gray-400">
              <p className="text-sm">No deals yet</p>
              {onAddDeal && (
                <button
                  onClick={() => onAddDeal(id)}
                  className="mt-2 text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  Add first deal
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-0">
              {deals.map((deal) => (
                <DealCard
                  key={deal.id}
                  deal={deal}
                  onEdit={onEditDeal}
                  onDelete={onDeleteDeal}
                />
              ))}
            </div>
          )}
        </SortableContext>
      </div>
    </div>
  );
});

export default Column;

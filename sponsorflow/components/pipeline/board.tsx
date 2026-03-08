'use client';

import { useState, useCallback, useMemo } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { Deal, PipelineStage, PipelineColumn } from '@/types/pipeline';
import Column from './column';
import { DealCard } from './deal-card';
import { Search, Filter } from 'lucide-react';

interface BoardProps {
  initialDeals?: Deal[];
  onDealMoved?: (dealId: string, fromStage: PipelineStage, toStage: PipelineStage) => Promise<void>;
  onDealCreated?: (deal: Partial<Deal>) => Promise<void>;
  onDealUpdated?: (dealId: string, updates: Partial<Deal>) => Promise<void>;
  onDealDeleted?: (dealId: string) => Promise<void>;
}

const PIPELINE_STAGES: PipelineColumn[] = [
  { id: 'identified', title: 'Identified', color: 'bg-gray-400', deals: [] },
  { id: 'contacted', title: 'Contacted', color: 'bg-blue-400', deals: [] },
  { id: 'meeting', title: 'Meeting', color: 'bg-indigo-400', deals: [] },
  { id: 'negotiation', title: 'Negotiation', color: 'bg-purple-400', deals: [] },
  { id: 'committed', title: 'Committed', color: 'bg-green-400', deals: [] },
  { id: 'paid', title: 'Paid', color: 'bg-emerald-400', deals: [] },
  { id: 'lost', title: 'Lost', color: 'bg-red-400', deals: [] },
];

export default function Board({
  initialDeals = [],
  onDealMoved,
  onDealCreated,
  onDealUpdated,
  onDealDeleted,
}: BoardProps) {
  const [deals, setDeals] = useState<Deal[]>(initialDeals);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAssignee, setSelectedAssignee] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Filter and organize deals by stage
  const filteredDeals = useMemo(() => {
    return deals.filter((deal) => {
      const matchesSearch = searchQuery === '' || 
        deal.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        deal.contactPerson.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesAssignee = selectedAssignee === '' || 
        deal.assignee === selectedAssignee;

      return matchesSearch && matchesAssignee;
    });
  }, [deals, searchQuery, selectedAssignee]);

  const columns = useMemo(() => {
    return PIPELINE_STAGES.map((stage) => ({
      ...stage,
      deals: filteredDeals.filter((deal) => deal.stage === stage.id),
    }));
  }, [filteredDeals]);

  // Get unique assignees for filter
  const assignees = useMemo(() => {
    const unique = new Set(deals.map(d => d.assignee).filter(Boolean));
    return Array.from(unique) as string[];
  }, [deals]);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  }, []);

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) {
      setActiveId(null);
      return;
    }

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeDeal = deals.find((d) => d.id === activeId);
    if (!activeDeal) {
      setActiveId(null);
      return;
    }

    // Check if dropped over a column or another deal
    const overData = over.data.current;
    const targetStage = overData?.stage || overData?.deal?.stage;

    if (!targetStage) {
      setActiveId(null);
      return;
    }

    // If stage changed, update the deal
    if (activeDeal.stage !== targetStage) {
      const previousDeals = [...deals];
      
      // Optimistic update
      setDeals((prevDeals) =>
        prevDeals.map((deal) =>
          deal.id === activeId
            ? {
                ...deal,
                stage: targetStage,
                stageEnteredAt: new Date(),
                updatedAt: new Date(),
              }
            : deal
        )
      );

      // Call the API
      try {
        setIsLoading(true);
        await onDealMoved?.(activeId, activeDeal.stage, targetStage);
      } catch (error) {
        console.error('Failed to move deal:', error);
        // Revert on error
        setDeals(previousDeals);
        alert('Failed to move deal. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }

    setActiveId(null);
  }, [deals, onDealMoved]);

  const handleAddDeal = useCallback((stage: PipelineStage) => {
    // This would typically open a modal/form
    console.log('Add deal to stage:', stage);
    // For demo purposes, create a dummy deal
    const newDeal: Deal = {
      id: `deal-${Date.now()}`,
      companyName: 'New Company',
      amountAsked: 50000,
      contactPerson: 'Contact Person',
      stage,
      probability: 50,
      createdAt: new Date(),
      updatedAt: new Date(),
      stageEnteredAt: new Date(),
    };
    
    setDeals((prev) => [...prev, newDeal]);
    onDealCreated?.(newDeal);
  }, [onDealCreated]);

  const handleEditDeal = useCallback((deal: Deal) => {
    console.log('Edit deal:', deal);
    // This would typically open a modal/form with the deal data
  }, []);

  const handleDeleteDeal = useCallback(async (dealId: string) => {
    const previousDeals = [...deals];
    
    // Optimistic delete
    setDeals((prev) => prev.filter((d) => d.id !== dealId));

    try {
      setIsLoading(true);
      await onDealDeleted?.(dealId);
    } catch (error) {
      console.error('Failed to delete deal:', error);
      // Revert on error
      setDeals(previousDeals);
      alert('Failed to delete deal. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [deals, onDealDeleted]);

  const activeDeal = activeId ? deals.find((d) => d.id === activeId) : null;

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="mb-6 bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
        <div className="flex items-center gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search deals..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Assignee Filter */}
          {assignees.length > 0 && (
            <div className="relative min-w-[200px]">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={selectedAssignee}
                onChange={(e) => setSelectedAssignee(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white"
              >
                <option value="">All assignees</option>
                {assignees.map((assignee) => (
                  <option key={assignee} value={assignee}>
                    {assignee}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex-1 overflow-x-auto">
          <div className="flex gap-4 h-full pb-4 min-w-min">
            {columns.map((column) => (
              <Column
                key={column.id}
                id={column.id}
                title={column.title}
                color={column.color}
                deals={column.deals}
                onAddDeal={handleAddDeal}
                onEditDeal={handleEditDeal}
                onDeleteDeal={handleDeleteDeal}
              />
            ))}
          </div>
        </div>

        <DragOverlay>
          {activeDeal ? (
            <div className="rotate-3 cursor-grabbing">
              <DealCard deal={activeDeal} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black/10 flex items-center justify-center z-50">
          <div className="bg-white px-6 py-3 rounded-lg shadow-lg">
            <p className="text-sm text-gray-600">Saving...</p>
          </div>
        </div>
      )}
    </div>
  );
}

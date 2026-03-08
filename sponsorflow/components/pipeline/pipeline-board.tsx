'use client'

import { useState, useEffect } from 'react'
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  UniqueIdentifier,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { DealStage, Deal } from '@/types'
import { PipelineColumn } from './pipeline-column'
import { DealCard } from './deal-card'
import { Button } from '@/components/ui/button'
import { Plus, Filter, Download, RefreshCw } from 'lucide-react'
import { CyberLoader } from '@/components/shared/cyber-loader'

const STAGES: { id: DealStage; title: string; color: string }[] = [
  { id: 'lead', title: 'Lead', color: 'from-gray-400 to-gray-500' },
  { id: 'contacted', title: 'Contacted', color: 'from-blue-400 to-cyan-400' },
  { id: 'negotiation', title: 'Negotiation', color: 'from-yellow-400 to-orange-400' },
  { id: 'proposal', title: 'Proposal', color: 'from-purple-400 to-pink-400' },
  { id: 'closed_won', title: 'Won', color: 'from-green-400 to-lime-400' },
  { id: 'closed_lost', title: 'Lost', color: 'from-red-400 to-pink-400' },
]

interface PipelineBoardProps {
  onDealClick?: (deal: Deal) => void
  onCreateDeal?: () => void
}

export function PipelineBoard({ onDealClick, onCreateDeal }: PipelineBoardProps) {
  const [deals, setDeals] = useState<Record<DealStage, Deal[]>>({
    lead: [],
    contacted: [],
    negotiation: [],
    proposal: [],
    closed_won: [],
    closed_lost: [],
  })
  const [activeDealId, setActiveDealId] = useState<UniqueIdentifier | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  // Fetch deals from API
  const fetchDeals = async (showLoader = true) => {
    if (showLoader) setIsLoading(true)
    else setIsRefreshing(true)

    try {
      const response = await fetch('/api/deals?view=pipeline')
      if (response.ok) {
        const data = await response.json()
        // Transform the pipeline data into the format we need
        const transformedDeals: Record<DealStage, Deal[]> = {
          lead: data.lead || [],
          contacted: data.contacted || [],
          negotiation: data.negotiation || [],
          proposal: data.proposal || [],
          closed_won: data.closed_won || [],
          closed_lost: data.closed_lost || []
        }
        setDeals(transformedDeals)
      }
    } catch (error) {
      console.error('Failed to fetch deals:', error)
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }

  useEffect(() => {
    fetchDeals()
  }, [])

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDealId(event.active.id)
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return

    const activeContainer = findContainer(active.id)
    const overContainer = findContainer(over.id) || over.id

    if (!activeContainer || !overContainer || activeContainer === overContainer) {
      return
    }

    setDeals((prev) => {
      const activeDeal = prev[activeContainer as DealStage].find(
        (d) => d.id === active.id
      )
      if (!activeDeal) return prev

      return {
        ...prev,
        [activeContainer]: prev[activeContainer as DealStage].filter(
          (d) => d.id !== active.id
        ),
        [overContainer]: [...prev[overContainer as DealStage], activeDeal],
      }
    })
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    if (!over) {
      setActiveDealId(null)
      return
    }

    const activeContainer = findContainer(active.id)
    const overContainer = findContainer(over.id) || over.id

    if (!activeContainer || !overContainer) {
      setActiveDealId(null)
      return
    }

    if (activeContainer !== overContainer) {
      // Update the deal stage in the backend
      try {
        await fetch(`/api/deals?id=${active.id}&action=move-stage`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stage: overContainer }),
        })
      } catch (error) {
        console.error('Failed to update deal stage:', error)
        // Revert the change on error
        fetchDeals(false)
      }
    }

    setActiveDealId(null)
  }

  const findContainer = (id: UniqueIdentifier) => {
    if (id in deals) {
      return id as DealStage
    }

    return Object.keys(deals).find((key) =>
      deals[key as DealStage].find((deal) => deal.id === id)
    ) as DealStage | undefined
  }

  const getActiveDeal = () => {
    if (!activeDealId) return null
    for (const stage of Object.keys(deals)) {
      const deal = deals[stage as DealStage].find((d) => d.id === activeDealId)
      if (deal) return deal
    }
    return null
  }

  const getTotalValue = (stage: DealStage) => {
    return deals[stage].reduce((sum, deal) => sum + (deal.amount || 0), 0)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(amount)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <CyberLoader size="lg" text="Loading Pipeline" />
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button
            onClick={onCreateDeal}
            className="relative group overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/20 to-pink-400/20 opacity-0 group-hover:opacity-100 transition-opacity" />
            <Plus className="h-4 w-4 mr-2" />
            New Deal
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => fetchDeals(false)}
            disabled={isRefreshing}
            className="border-primary/30 hover:border-primary/50"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Pipeline Board */}
      <div className="flex-1 overflow-x-auto">
        <div className="min-w-max h-full">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <div className="grid grid-cols-6 gap-4 h-full">
              {STAGES.map((stage) => (
                <PipelineColumn
                  key={stage.id}
                  id={stage.id}
                  title={stage.title}
                  color={stage.color}
                  count={deals[stage.id].length}
                  value={getTotalValue(stage.id)}
                >
                  <SortableContext
                    id={stage.id}
                    items={deals[stage.id].map(d => d.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-3 p-3 min-h-[400px]">
                      {deals[stage.id].map((deal) => (
                        <DealCard
                          key={deal.id}
                          deal={deal}
                          onClick={() => onDealClick?.(deal)}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </PipelineColumn>
              ))}
            </div>

            <DragOverlay>
              {activeDealId && getActiveDeal() && (
                <div className="rotate-3 scale-105">
                  <DealCard deal={getActiveDeal()!} isDragging />
                </div>
              )}
            </DragOverlay>
          </DndContext>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="mt-6 grid grid-cols-4 gap-4">
        <div className="bg-card/50 backdrop-blur-sm rounded-lg p-4 border border-border/50">
          <div className="text-sm text-muted-foreground">Total Deals</div>
          <div className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-pink-400 bg-clip-text text-transparent">
            {Object.values(deals).flat().length}
          </div>
        </div>
        <div className="bg-card/50 backdrop-blur-sm rounded-lg p-4 border border-border/50">
          <div className="text-sm text-muted-foreground">Pipeline Value</div>
          <div className="text-2xl font-bold bg-gradient-to-r from-pink-400 to-lime-400 bg-clip-text text-transparent">
            {formatCurrency(
              Object.values(deals)
                .flat()
                .reduce((sum, deal) => sum + (deal.amount || 0), 0)
            )}
          </div>
        </div>
        <div className="bg-card/50 backdrop-blur-sm rounded-lg p-4 border border-border/50">
          <div className="text-sm text-muted-foreground">Won Deals</div>
          <div className="text-2xl font-bold bg-gradient-to-r from-green-400 to-lime-400 bg-clip-text text-transparent">
            {deals.closed_won.length}
          </div>
        </div>
        <div className="bg-card/50 backdrop-blur-sm rounded-lg p-4 border border-border/50">
          <div className="text-sm text-muted-foreground">Conversion Rate</div>
          <div className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            {deals.closed_won.length + deals.closed_lost.length > 0
              ? Math.round(
                  (deals.closed_won.length /
                    (deals.closed_won.length + deals.closed_lost.length)) *
                    100
                )
              : 0}
            %
          </div>
        </div>
      </div>
    </div>
  )
}
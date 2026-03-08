'use client'

import { useDroppable } from '@dnd-kit/core'
import { cn } from '@/lib/utils'
import { DealStage } from '@/types'

interface PipelineColumnProps {
  id: DealStage
  title: string
  color: string
  count: number
  value: number
  children: React.ReactNode
}

export function PipelineColumn({
  id,
  title,
  color,
  count,
  value,
  children,
}: PipelineColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id,
  })

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(amount)
  }

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'relative flex flex-col h-full rounded-xl transition-all duration-300',
        isOver && 'scale-[1.02]'
      )}
    >
      {/* Glow effect when dragging over */}
      {isOver && (
        <div className={`absolute -inset-1 bg-gradient-to-r ${color} rounded-xl blur-xl opacity-30 animate-pulse`} />
      )}

      <div className="relative bg-card/50 backdrop-blur-sm rounded-xl border border-border/50 overflow-hidden h-full flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-border/50">
          <div className="flex items-center justify-between mb-2">
            <h3 className={`font-semibold text-lg bg-gradient-to-r ${color} bg-clip-text text-transparent`}>
              {title}
            </h3>
            <span className="text-sm text-muted-foreground bg-muted/50 px-2 py-1 rounded-full">
              {count}
            </span>
          </div>
          <div className="text-sm text-muted-foreground">
            {formatCurrency(value)}
          </div>

          {/* Progress bar */}
          <div className="mt-2 h-1 bg-muted/30 rounded-full overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${color} transition-all duration-500`}
              style={{ width: `${Math.min((count / 10) * 100, 100)}%` }}
            />
          </div>
        </div>

        {/* Cards container */}
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          {children}
        </div>
      </div>
    </div>
  )
}
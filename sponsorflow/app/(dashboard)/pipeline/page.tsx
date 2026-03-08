'use client';

import { useState } from 'react';
import { PipelineBoard } from '@/components/pipeline/pipeline-board';
import { DealModal } from '@/components/deals/deal-modal';
import { Deal } from '@/types';

export default function PipelinePage() {
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [showCreateDeal, setShowCreateDeal] = useState(false);

  const handleDealClick = (deal: Deal) => {
    setSelectedDeal(deal);
  };

  const handleCreateDeal = () => {
    setShowCreateDeal(true);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold gradient-text">Pipeline</h1>
        <p className="text-muted-foreground mt-1">
          Manage your sponsorship deals through every stage
        </p>
      </div>

      {/* Pipeline Board */}
      <div className="flex-1 overflow-hidden">
        <PipelineBoard
          onDealClick={handleDealClick}
          onCreateDeal={handleCreateDeal}
        />
      </div>

      {/* Deal Modal */}
      {selectedDeal && (
        <DealModal
          deal={selectedDeal}
          isOpen={!!selectedDeal}
          onClose={() => setSelectedDeal(null)}
        />
      )}

      {/* Create Deal Modal */}
      {showCreateDeal && (
        <DealModal
          isOpen={showCreateDeal}
          onClose={() => setShowCreateDeal(false)}
        />
      )}
    </div>
  );
}
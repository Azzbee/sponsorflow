export type PipelineStage = 
  | 'identified'
  | 'contacted'
  | 'meeting'
  | 'negotiation'
  | 'committed'
  | 'paid'
  | 'lost';

export interface Deal {
  id: string;
  companyId?: string; // Link to company
  companyName: string;
  amountAsked: number;
  contactPerson: string;
  contactId?: string; // Link to contact
  stage: PipelineStage;
  probability: number;
  assignee?: string;
  createdAt: Date;
  updatedAt: Date;
  stageEnteredAt: Date;
  notes?: string;
}

export interface PipelineColumn {
  id: PipelineStage;
  title: string;
  color: string;
  deals: Deal[];
}

export interface DragEventData {
  dealId: string;
  sourceStage: PipelineStage;
  destinationStage: PipelineStage;
}

export interface PipelineFilters {
  assignee?: string;
  searchQuery?: string;
}

export interface ColumnStats {
  count: number;
  totalValue: number;
  weightedValue: number;
}

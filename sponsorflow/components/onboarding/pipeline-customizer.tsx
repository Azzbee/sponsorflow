'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PipelineStage, DEFAULT_PIPELINE_STAGES } from '@/types/onboarding';
import { GripVertical, Plus, X, Info } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface PipelineCustomizerProps {
  initialStages?: PipelineStage[];
  onSubmit: (stages: PipelineStage[]) => void;
  onBack?: () => void;
}

export function PipelineCustomizer({
  initialStages = DEFAULT_PIPELINE_STAGES,
  onSubmit,
  onBack,
}: PipelineCustomizerProps) {
  const [stages, setStages] = useState<PipelineStage[]>(initialStages);
  const [editingId, setEditingId] = useState<string | null>(null);

  const addStage = () => {
    const newStage: PipelineStage = {
      id: `custom-${Date.now()}`,
      name: 'New Stage',
      probability: 50,
      order: stages.length,
      color: '#3B82F6',
    };
    setStages([...stages, newStage]);
    setEditingId(newStage.id);
  };

  const updateStage = (id: string, updates: Partial<PipelineStage>) => {
    setStages(stages.map((stage) => (stage.id === id ? { ...stage, ...updates } : stage)));
  };

  const removeStage = (id: string) => {
    const updatedStages = stages.filter((stage) => stage.id !== id);
    // Update order
    setStages(updatedStages.map((stage, index) => ({ ...stage, order: index })));
  };

  const moveStage = (id: string, direction: 'up' | 'down') => {
    const index = stages.findIndex((s) => s.id === id);
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === stages.length - 1)
    ) {
      return;
    }

    const newStages = [...stages];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newStages[index], newStages[targetIndex]] = [newStages[targetIndex], newStages[index]];

    // Update order
    setStages(newStages.map((stage, idx) => ({ ...stage, order: idx })));
  };

  const resetToDefault = () => {
    setStages(DEFAULT_PIPELINE_STAGES);
  };

  const handleSubmit = () => {
    onSubmit(stages);
  };

  return (
    <div className="space-y-6">
      {/* Information */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <Info className="w-5 h-5 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-medium text-blue-900 mb-1">
              Customize Your Pipeline
            </h4>
            <p className="text-sm text-blue-700">
              These stages represent your sponsorship workflow. Each stage has a probability
              that helps track deal progress. You can add, edit, or remove stages to match your
              process.
            </p>
          </div>
        </div>
      </div>

      {/* Stages List */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Pipeline Stages</h3>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={resetToDefault}>
              Reset to Default
            </Button>
            <Button type="button" size="sm" onClick={addStage}>
              <Plus className="w-4 h-4 mr-2" />
              Add Stage
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          {stages.map((stage, index) => (
            <div
              key={stage.id}
              className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200"
            >
              {/* Drag handle */}
              <div className="cursor-move">
                <GripVertical className="w-5 h-5 text-gray-400" />
              </div>

              {/* Order badge */}
              <Badge variant="outline" className="w-8 h-8 rounded-full flex items-center justify-center">
                {index + 1}
              </Badge>

              {/* Stage details */}
              <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label className="text-xs text-gray-600">Stage Name</Label>
                  {editingId === stage.id ? (
                    <Input
                      value={stage.name}
                      onChange={(e) => updateStage(stage.id, { name: e.target.value })}
                      onBlur={() => setEditingId(null)}
                      autoFocus
                      className="mt-1 h-8"
                    />
                  ) : (
                    <p
                      className="text-sm font-medium text-gray-900 mt-1 cursor-pointer hover:text-blue-600"
                      onClick={() => setEditingId(stage.id)}
                    >
                      {stage.name}
                    </p>
                  )}
                </div>

                <div>
                  <Label className="text-xs text-gray-600">Probability (%)</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={stage.probability}
                      onChange={(e) =>
                        updateStage(stage.id, {
                          probability: Math.min(100, Math.max(0, parseInt(e.target.value) || 0)),
                        })
                      }
                      className="h-8"
                    />
                    <span className="text-sm text-gray-600">%</span>
                  </div>
                </div>

                <div>
                  <Label className="text-xs text-gray-600">Color</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="color"
                      value={stage.color || '#3B82F6'}
                      onChange={(e) => updateStage(stage.id, { color: e.target.value })}
                      className="h-8 w-16 rounded border border-gray-300"
                    />
                    <div
                      className="h-8 w-8 rounded border border-gray-300"
                      style={{ backgroundColor: stage.color }}
                    />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => moveStage(stage.id, 'up')}
                  disabled={index === 0}
                  className="h-6 px-2"
                >
                  ↑
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => moveStage(stage.id, 'down')}
                  disabled={index === stages.length - 1}
                  className="h-6 px-2"
                >
                  ↓
                </Button>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeStage(stage.id)}
                disabled={stages.length <= 2}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>

        {stages.length < 2 && (
          <p className="text-sm text-red-600 mt-4">
            You need at least 2 stages in your pipeline.
          </p>
        )}
      </div>

      {/* Preview */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Preview</h3>
        <div className="flex flex-wrap gap-2">
          {stages.map((stage) => (
            <div
              key={stage.id}
              className="px-4 py-2 rounded-lg text-white text-sm font-medium"
              style={{ backgroundColor: stage.color }}
            >
              {stage.name} ({stage.probability}%)
            </div>
          ))}
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-between pt-6 border-t border-gray-200">
        {onBack ? (
          <Button type="button" variant="outline" onClick={onBack}>
            Back
          </Button>
        ) : (
          <div />
        )}
        <Button type="button" onClick={handleSubmit} disabled={stages.length < 2}>
          Continue
        </Button>
      </div>
    </div>
  );
}

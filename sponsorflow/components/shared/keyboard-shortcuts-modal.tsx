'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Keyboard } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface Shortcut {
  keys: string[];
  description: string;
  category?: string;
}

const shortcuts: Shortcut[] = [
  // Navigation
  { keys: ['Cmd', 'K'], description: 'Open search', category: 'Navigation' },
  { keys: ['?'], description: 'Show keyboard shortcuts', category: 'Navigation' },
  { keys: ['Esc'], description: 'Close modal or dialog', category: 'Navigation' },

  // Actions
  { keys: ['N'], description: 'New deal', category: 'Actions' },
  { keys: ['C'], description: 'New company', category: 'Actions' },
  { keys: ['T'], description: 'New template', category: 'Actions' },
  { keys: ['R'], description: 'New reminder', category: 'Actions' },

  // Editing
  { keys: ['Cmd', 'S'], description: 'Save', category: 'Editing' },
  { keys: ['Cmd', 'Enter'], description: 'Submit form', category: 'Editing' },
  { keys: ['Cmd', 'Z'], description: 'Undo', category: 'Editing' },
  { keys: ['Cmd', 'Shift', 'Z'], description: 'Redo', category: 'Editing' },
];

const categories = Array.from(new Set(shortcuts.map(s => s.category).filter(Boolean)));

export function KeyboardShortcutsModal({ open, onOpenChange }: KeyboardShortcutsModalProps) {
  const isMac = typeof navigator !== 'undefined' && navigator.platform.toUpperCase().indexOf('MAC') >= 0;

  const formatKey = (key: string) => {
    if (key === 'Cmd') return isMac ? '⌘' : 'Ctrl';
    if (key === 'Shift') return '⇧';
    if (key === 'Alt') return isMac ? '⌥' : 'Alt';
    if (key === 'Enter') return '↵';
    return key;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Keyboard className="h-5 w-5" />
            <DialogTitle>Keyboard Shortcuts</DialogTitle>
          </div>
          <DialogDescription>
            Speed up your workflow with these keyboard shortcuts
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {categories.map((category) => (
            <div key={category}>
              <h3 className="text-sm font-semibold mb-3 text-muted-foreground">
                {category}
              </h3>
              <div className="space-y-2">
                {shortcuts
                  .filter(s => s.category === category)
                  .map((shortcut, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between py-2 px-3 rounded-md hover:bg-accent/50 transition-colors"
                    >
                      <span className="text-sm">{shortcut.description}</span>
                      <div className="flex items-center gap-1">
                        {shortcut.keys.map((key, i) => (
                          <span key={i} className="flex items-center gap-1">
                            <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono min-w-[2rem] text-center">
                              {formatKey(key)}
                            </kbd>
                            {i < shortcut.keys.length - 1 && (
                              <span className="text-muted-foreground text-xs">+</span>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
              {category !== categories[categories.length - 1] && (
                <Separator className="mt-4" />
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-muted rounded-md">
          <p className="text-xs text-muted-foreground">
            <strong>Tip:</strong> Press <kbd className="px-1.5 py-0.5 bg-background rounded text-xs">?</kbd> at any time to view this list.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

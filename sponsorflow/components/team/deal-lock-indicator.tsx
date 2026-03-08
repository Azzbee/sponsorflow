'use client';

import { DealLock } from '@/types/team';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Lock, Clock } from 'lucide-react';
import { formatDistanceToNow } from '@/lib/utils';

interface DealLockIndicatorProps {
  lock: DealLock | null;
  compact?: boolean;
}

export function DealLockIndicator({ lock, compact = false }: DealLockIndicatorProps) {
  if (!lock) return null;

  const isExpiringSoon = new Date(lock.expiresAt).getTime() - Date.now() < 5 * 60 * 1000;

  if (compact) {
    return (
      <Badge variant="outline" className="gap-1">
        <Lock className="h-3 w-3" />
        <span>{lock.lockedByName} is editing</span>
      </Badge>
    );
  }

  return (
    <Alert className={isExpiringSoon ? 'border-yellow-200 bg-yellow-50' : 'border-blue-200 bg-blue-50'}>
      <Lock className="h-4 w-4" />
      <AlertDescription>
        <p className="font-medium">
          {lock.lockedByName} is currently editing this deal
        </p>
        <div className="flex items-center gap-1 text-xs text-gray-600 mt-1">
          <Clock className="h-3 w-3" />
          <span>Lock expires {formatDistanceToNow(lock.expiresAt)}</span>
        </div>
      </AlertDescription>
    </Alert>
  );
}

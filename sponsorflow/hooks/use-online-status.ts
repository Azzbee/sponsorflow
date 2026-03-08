'use client';

import { useEffect, useState } from 'react';
import { onConnectionChange, isOnline } from '@/lib/error-handler';

/**
 * Hook to track online/offline status
 */
export function useOnlineStatus() {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    setOnline(isOnline());

    const unsubscribe = onConnectionChange((status) => {
      setOnline(status);
    });

    return unsubscribe;
  }, []);

  return online;
}

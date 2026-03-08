'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

interface SuccessAnimationProps {
  message?: string;
  duration?: number;
  onComplete?: () => void;
}

export function SuccessAnimation({
  message = 'Success!',
  duration = 2000,
  onComplete
}: SuccessAnimationProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onComplete?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onComplete]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
      <div className="bg-green-500 text-white px-6 py-4 rounded-lg shadow-lg animate-in fade-in zoom-in duration-300">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="h-6 w-6 animate-in zoom-in duration-500" />
          <p className="font-medium">{message}</p>
        </div>
      </div>
    </div>
  );
}

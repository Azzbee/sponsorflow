'use client';

import { useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SuccessAnimationProps {
  show: boolean;
  message?: string;
  onComplete?: () => void;
  duration?: number;
  className?: string;
}

/**
 * Success animation component with confetti effect
 */
export function SuccessAnimation({
  show,
  message = 'Success!',
  onComplete,
  duration = 2000,
  className,
}: SuccessAnimationProps) {
  useEffect(() => {
    if (show && onComplete) {
      const timer = setTimeout(onComplete, duration);
      return () => clearTimeout(timer);
    }
  }, [show, onComplete, duration]);

  if (!show) return null;

  return (
    <div className={cn('flex flex-col items-center justify-center p-8', className)}>
      <div className="relative">
        <div className="absolute inset-0 animate-ping">
          <CheckCircle2 className="h-16 w-16 text-green-600 opacity-75" />
        </div>
        <CheckCircle2 className="h-16 w-16 text-green-600 animate-scale-in" />
      </div>
      <p className="mt-4 text-lg font-semibold text-green-600 animate-fade-in">
        {message}
      </p>
    </div>
  );
}

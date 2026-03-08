'use client';

import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

export interface ProgressToastProps {
  status: 'loading' | 'success' | 'error';
  message: string;
  description?: string;
}

export function ProgressToast({ status, message, description }: ProgressToastProps) {
  const icons = {
    loading: <Loader2 className="h-5 w-5 animate-spin" />,
    success: <CheckCircle2 className="h-5 w-5 text-green-500" />,
    error: <AlertCircle className="h-5 w-5 text-red-500" />,
  };

  const colors = {
    loading: 'border-blue-500',
    success: 'border-green-500',
    error: 'border-red-500',
  };

  return (
    <div className={`flex items-start gap-3 p-4 border-l-4 ${colors[status]} bg-background rounded-lg shadow-lg`}>
      <div className="flex-shrink-0 mt-0.5">
        {icons[status]}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm">{message}</p>
        {description && (
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        )}
      </div>
    </div>
  );
}

export function showProgressToast(props: ProgressToastProps) {
  // This would integrate with your toast system
  // For now, it returns the component for manual use
  return <ProgressToast {...props} />;
}

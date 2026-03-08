'use client';

import { ReactNode } from 'react';

interface LoadingWrapperProps {
  loading: boolean;
  skeleton: ReactNode;
  children: ReactNode;
  error?: Error | null;
  errorFallback?: ReactNode;
}

/**
 * Wrapper component to handle loading, error, and success states
 */
export function LoadingWrapper({
  loading,
  skeleton,
  children,
  error,
  errorFallback,
}: LoadingWrapperProps) {
  if (error && errorFallback) {
    return <>{errorFallback}</>;
  }

  if (loading) {
    return <>{skeleton}</>;
  }

  return <>{children}</>;
}

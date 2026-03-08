/**
 * Onboarding check utilities
 * Check if user has completed onboarding and redirect if necessary
 */

import { OnboardingProgress } from '@/types/onboarding';

const STORAGE_KEY = 'sponsorflow_onboarding';

/**
 * Check if onboarding is complete
 */
export function isOnboardingComplete(): boolean {
  if (typeof window === 'undefined') return true;

  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return false;

  try {
    const data = JSON.parse(stored);
    return data.progress?.isComplete === true;
  } catch {
    return false;
  }
}

/**
 * Get current onboarding progress
 */
export function getOnboardingProgress(): OnboardingProgress | null {
  if (typeof window === 'undefined') return null;

  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return null;

  try {
    const data = JSON.parse(stored);
    return data.progress;
  } catch {
    return null;
  }
}

/**
 * Check if user should be redirected to onboarding
 */
export function shouldRedirectToOnboarding(): boolean {
  return !isOnboardingComplete();
}

/**
 * Get the URL to redirect to based on onboarding progress
 */
export function getOnboardingRedirectUrl(): string {
  const progress = getOnboardingProgress();

  if (!progress) {
    return '/onboarding/welcome';
  }

  if (progress.isComplete) {
    return '/dashboard';
  }

  // Return to current step
  return `/onboarding/${progress.currentStep}`;
}

/**
 * Mark onboarding as skipped (user can access dashboard but reminder shown)
 */
export function skipOnboarding(): void {
  if (typeof window === 'undefined') return;

  const stored = localStorage.getItem(STORAGE_KEY);
  const data = stored ? JSON.parse(stored) : { progress: {}, settings: {} };

  data.progress = {
    ...data.progress,
    isComplete: true,
    skipped: true,
    completedAt: new Date().toISOString(),
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/**
 * Clear onboarding data (for testing or resetting)
 */
export function clearOnboardingData(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

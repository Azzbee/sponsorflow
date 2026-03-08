'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  OnboardingProgress,
  OnboardingStep,
  OnboardingSettings,
  OnboardingAnalytics,
  ONBOARDING_STEPS,
  DEFAULT_PIPELINE_STAGES,
} from '@/types/onboarding';

const STORAGE_KEY = 'sponsorflow_onboarding';
const ANALYTICS_KEY = 'sponsorflow_onboarding_analytics';

export function useOnboarding() {
  const [progress, setProgress] = useState<OnboardingProgress>({
    currentStep: 'welcome',
    completedSteps: [],
    skippedSteps: [],
    startedAt: new Date().toISOString(),
    isComplete: false,
  });

  const [settings, setSettings] = useState<OnboardingSettings>({
    useSampleData: false,
    pipelineStages: DEFAULT_PIPELINE_STAGES,
    teamMembers: [],
    organizationDetails: {
      name: '',
    },
  });

  // Load progress from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setProgress(parsed.progress);
        setSettings(parsed.settings);
      } catch (error) {
        console.error('Failed to parse onboarding data:', error);
      }
    }
  }, []);

  // Save progress to localStorage
  const saveProgress = useCallback((newProgress: OnboardingProgress, newSettings: OnboardingSettings) => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        progress: newProgress,
        settings: newSettings,
      })
    );
  }, []);

  // Track analytics
  const trackAnalytics = useCallback((event: OnboardingAnalytics) => {
    const stored = localStorage.getItem(ANALYTICS_KEY);
    const analytics = stored ? JSON.parse(stored) : [];
    analytics.push(event);
    localStorage.setItem(ANALYTICS_KEY, JSON.stringify(analytics));
  }, []);

  const goToStep = useCallback(
    (step: OnboardingStep) => {
      const stepIndex = ONBOARDING_STEPS.findIndex((s) => s.id === step);
      const currentIndex = ONBOARDING_STEPS.findIndex((s) => s.id === progress.currentStep);

      // Track the transition
      trackAnalytics({
        step: progress.currentStep,
        action: stepIndex > currentIndex ? 'completed' : 'started',
        timestamp: new Date().toISOString(),
      });

      const newProgress = {
        ...progress,
        currentStep: step,
      };

      setProgress(newProgress);
      saveProgress(newProgress, settings);
    },
    [progress, settings, saveProgress, trackAnalytics]
  );

  const completeStep = useCallback(
    (step: OnboardingStep) => {
      if (!progress.completedSteps.includes(step)) {
        trackAnalytics({
          step,
          action: 'completed',
          timestamp: new Date().toISOString(),
        });

        const newProgress = {
          ...progress,
          completedSteps: [...progress.completedSteps, step],
          skippedSteps: progress.skippedSteps.filter((s) => s !== step),
        };

        setProgress(newProgress);
        saveProgress(newProgress, settings);
      }
    },
    [progress, settings, saveProgress, trackAnalytics]
  );

  const skipStep = useCallback(
    (step: OnboardingStep) => {
      const stepConfig = ONBOARDING_STEPS.find((s) => s.id === step);
      if (stepConfig?.required) {
        console.warn(`Cannot skip required step: ${step}`);
        return;
      }

      trackAnalytics({
        step,
        action: 'skipped',
        timestamp: new Date().toISOString(),
      });

      const newProgress = {
        ...progress,
        skippedSteps: [...progress.skippedSteps, step],
      };

      setProgress(newProgress);
      saveProgress(newProgress, settings);
    },
    [progress, settings, saveProgress, trackAnalytics]
  );

  const nextStep = useCallback(() => {
    const currentIndex = ONBOARDING_STEPS.findIndex((s) => s.id === progress.currentStep);
    if (currentIndex < ONBOARDING_STEPS.length - 1) {
      const nextStep = ONBOARDING_STEPS[currentIndex + 1];
      completeStep(progress.currentStep);
      goToStep(nextStep.id);
    }
  }, [progress.currentStep, completeStep, goToStep]);

  const previousStep = useCallback(() => {
    const currentIndex = ONBOARDING_STEPS.findIndex((s) => s.id === progress.currentStep);
    if (currentIndex > 0) {
      const prevStep = ONBOARDING_STEPS[currentIndex - 1];
      goToStep(prevStep.id);
    }
  }, [progress.currentStep, goToStep]);

  const updateSettings = useCallback(
    (updates: Partial<OnboardingSettings>) => {
      const newSettings = {
        ...settings,
        ...updates,
      };
      setSettings(newSettings);
      saveProgress(progress, newSettings);
    },
    [settings, progress, saveProgress]
  );

  const completeOnboarding = useCallback(() => {
    trackAnalytics({
      step: 'complete',
      action: 'completed',
      timestamp: new Date().toISOString(),
    });

    const newProgress = {
      ...progress,
      isComplete: true,
      completedAt: new Date().toISOString(),
    };

    setProgress(newProgress);
    saveProgress(newProgress, settings);
  }, [progress, settings, saveProgress, trackAnalytics]);

  const resetOnboarding = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(ANALYTICS_KEY);
    setProgress({
      currentStep: 'welcome',
      completedSteps: [],
      skippedSteps: [],
      startedAt: new Date().toISOString(),
      isComplete: false,
    });
    setSettings({
      useSampleData: false,
      pipelineStages: DEFAULT_PIPELINE_STAGES,
      teamMembers: [],
      organizationDetails: {
        name: '',
      },
    });
  }, []);

  const getStepIndex = useCallback((step: OnboardingStep) => {
    return ONBOARDING_STEPS.findIndex((s) => s.id === step);
  }, []);

  const getCurrentStepIndex = useCallback(() => {
    return getStepIndex(progress.currentStep);
  }, [progress.currentStep, getStepIndex]);

  const getProgressPercentage = useCallback(() => {
    return (progress.completedSteps.length / ONBOARDING_STEPS.length) * 100;
  }, [progress.completedSteps.length]);

  const isStepCompleted = useCallback(
    (step: OnboardingStep) => {
      return progress.completedSteps.includes(step);
    },
    [progress.completedSteps]
  );

  const isStepSkipped = useCallback(
    (step: OnboardingStep) => {
      return progress.skippedSteps.includes(step);
    },
    [progress.skippedSteps]
  );

  return {
    progress,
    settings,
    goToStep,
    completeStep,
    skipStep,
    nextStep,
    previousStep,
    updateSettings,
    completeOnboarding,
    resetOnboarding,
    getStepIndex,
    getCurrentStepIndex,
    getProgressPercentage,
    isStepCompleted,
    isStepSkipped,
  };
}

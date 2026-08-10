"use client";

import { useState, useEffect, useCallback } from "react";
import {
  getOnboardingState,
  updateOnboardingState,
  completeOnboarding,
  initializeOnboarding,
  OnboardingState,
  DEFAULT_ONBOARDING_STATE,
} from "@/lib/firebase/onboarding";
import { useAuthContext } from "@/context/AuthContext";

export interface OnboardingStepConfig {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  skippable: boolean;
}

export const ONBOARDING_STEPS: OnboardingStepConfig[] = [
  {
    id: "welcome",
    title: "Welcome to CareTrack",
    subtitle: "Let's set up your children's home center",
    emoji: "👋",
    skippable: false,
  },
  {
    id: "center-info",
    title: "Center Information",
    subtitle: "Tell us about your center — this appears on all reports",
    emoji: "🏠",
    skippable: true,
  },
  {
    id: "logo",
    title: "Upload Your Logo",
    subtitle: "Add your center's logo for professional reports",
    emoji: "🖼️",
    skippable: true,
  },
  {
    id: "add-staff",
    title: "Add First Staff Member",
    subtitle: "Create an assistant account for your staff",
    emoji: "👤",
    skippable: true,
  },
  {
    id: "add-child",
    title: "Add First Child",
    subtitle: "Add your first child profile to the system",
    emoji: "👶",
    skippable: true,
  },
  {
    id: "report-template",
    title: "Upload Report Template",
    subtitle: "Upload a template for monthly report generation",
    emoji: "📄",
    skippable: true,
  },
  {
    id: "complete",
    title: "You're All Set!",
    subtitle: "CareTrack is ready to manage your center",
    emoji: "🎉",
    skippable: false,
  },
];

export interface UseOnboardingReturn {
  state: OnboardingState;
  loading: boolean;
  currentStep: number;
  currentStepConfig: OnboardingStepConfig;
  totalSteps: number;
  progressPercent: number;
  isComplete: boolean;

  nextStep: () => Promise<void>;
  prevStep: () => void;
  skipStep: () => Promise<void>;
  goToStep: (n: number) => void;

  markStepComplete: (stepId: string) => Promise<void>;
  finishOnboarding: () => Promise<void>;
}

export function useOnboarding(): UseOnboardingReturn {
  const { user } = useAuthContext();
  const [state, setState] = useState<OnboardingState>(DEFAULT_ONBOARDING_STATE);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);

  const totalSteps = ONBOARDING_STEPS.length;

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        let existing = await getOnboardingState();

        if (!existing) {
          await initializeOnboarding();
          existing = {
            ...DEFAULT_ONBOARDING_STATE,
            started: true,
          };
        }

        if (!cancelled) {
          setState(existing);
          setCurrentStep(
            Math.min(existing.currentStep, totalSteps - 1)
          );
        }
      } catch (err) {
        console.error("Failed to load onboarding:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user, totalSteps]);

  const currentStepConfig = ONBOARDING_STEPS[currentStep];

  const completedAndSkipped = new Set(
    state.completedSteps.concat(state.skippedSteps)
  );

  const contentSteps = ONBOARDING_STEPS.slice(1, -1);
  const completedContent = contentSteps.filter((s) =>
    completedAndSkipped.has(s.id)
  ).length;
  const progressPercent = Math.round(
    (completedContent / contentSteps.length) * 100
  );

  const persistStep = useCallback(async (step: number) => {
    await updateOnboardingState({
      currentStep: step,
    });
  }, []);

  const markStepComplete = useCallback(
    async (stepId: string) => {
      const updated = Array.from(
        new Set([...state.completedSteps, stepId])
      );
      setState((prev) => ({
        ...prev,
        completedSteps: updated,
      }));
      await updateOnboardingState({
        completedSteps: updated,
      });
    },
    [state.completedSteps]
  );

  const nextStep = useCallback(async () => {
    const next = Math.min(currentStep + 1, totalSteps - 1);
    setCurrentStep(next);
    await persistStep(next);
  }, [currentStep, totalSteps, persistStep]);

  const prevStep = useCallback(() => {
    const prev = Math.max(currentStep - 1, 0);
    setCurrentStep(prev);
    persistStep(prev);
  }, [currentStep, persistStep]);

  const skipStep = useCallback(async () => {
    const stepId = currentStepConfig.id;
    const updated = Array.from(
      new Set([...state.skippedSteps, stepId])
    );
    setState((prev) => ({
      ...prev,
      skippedSteps: updated,
    }));
    await updateOnboardingState({
      skippedSteps: updated,
    });
    await nextStep();
  }, [currentStepConfig, state.skippedSteps, nextStep]);

  const goToStep = useCallback(
    (n: number) => {
      const clamped = Math.max(0, Math.min(n, totalSteps - 1));
      setCurrentStep(clamped);
      persistStep(clamped);
    },
    [totalSteps, persistStep]
  );

  const finishOnboarding = useCallback(async () => {
    await completeOnboarding();
    setState((prev) => ({
      ...prev,
      completed: true,
      completedAt: new Date().toISOString(),
    }));
  }, []);

  return {
    state,
    loading,
    currentStep,
    currentStepConfig,
    totalSteps,
    progressPercent,
    isComplete: state.completed,
    nextStep,
    prevStep,
    skipStep,
    goToStep,
    markStepComplete,
    finishOnboarding,
  };
}

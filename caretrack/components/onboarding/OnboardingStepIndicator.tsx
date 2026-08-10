"use client";

import { Check } from "lucide-react";
import { ONBOARDING_STEPS } from "@/hooks/useOnboarding";
import { cn } from "@/lib/utils";

interface OnboardingStepIndicatorProps {
  currentStep: number;
  completedSteps: string[];
  skippedSteps: string[];
  onStepClick?: (index: number) => void;
}

export default function OnboardingStepIndicator({
  currentStep,
  completedSteps,
  skippedSteps,
  onStepClick,
}: OnboardingStepIndicatorProps) {
  const contentSteps = ONBOARDING_STEPS.slice(1, -1);

  return (
    <div className="flex items-center justify-center gap-2">
      {contentSteps.map((step, i) => {
        const actualIndex = i + 1;
        const isCompleted = completedSteps.includes(step.id);
        const isSkipped = skippedSteps.includes(step.id);
        const isCurrent = currentStep === actualIndex;
        const isPast = currentStep > actualIndex;

        return (
          <div key={step.id} className="flex items-center gap-2">
            <button
              onClick={() => onStepClick?.(actualIndex)}
              disabled={!onStepClick || (!isPast && !isCompleted)}
              title={step.title}
              className={cn(
                "w-7 h-7 rounded-full flex items-center justify-center",
                "text-[10px] font-bold transition-all duration-200 border-2 select-none",
                isCompleted
                  ? "bg-brand-600 border-brand-600 text-white"
                  : isSkipped
                  ? "bg-gray-300 border-gray-300 text-white"
                  : isCurrent
                  ? "bg-white border-brand-600 text-brand-600 shadow-sm"
                  : "bg-white border-gray-200 text-gray-400",
                onStepClick &&
                  (isPast || isCompleted) &&
                  "cursor-pointer hover:scale-110"
              )}
            >
              {isCompleted ? (
                <Check className="w-3.5 h-3.5" />
              ) : isSkipped ? (
                "−"
              ) : (
                actualIndex
              )}
            </button>

            {i < contentSteps.length - 1 && (
              <div
                className={cn(
                  "h-0.5 w-4 rounded-full transition-colors duration-300",
                  isCompleted || isSkipped ? "bg-brand-300" : "bg-gray-200"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

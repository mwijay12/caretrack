"use client";

import { ArrowLeft, SkipForward, LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface OnboardingStepWrapperProps {
  title: string;
  subtitle: string;
  emoji?: string;
  icon?: LucideIcon;
  children: React.ReactNode;
  onBack?: () => void;
  onSkip?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  nextLoading?: boolean;
  skippable?: boolean;
  showBack?: boolean;
  className?: string;
}

export default function OnboardingStepWrapper({
  title,
  subtitle,
  emoji,
  icon: Icon,
  children,
  onBack,
  onSkip,
  onNext,
  nextLabel = "Continue",
  nextDisabled,
  nextLoading,
  skippable = true,
  showBack = true,
  className,
}: OnboardingStepWrapperProps) {
  return (
    <div className={cn("flex flex-col h-full", className)}>
      <div className="text-center mb-6">
        {Icon ? (
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mx-auto mb-3 text-blue-600 shadow-xs">
            <Icon className="w-6 h-6" />
          </div>
        ) : null}
        <h2 className="text-xl font-black text-gray-900 mb-1">{title}</h2>
        <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
          {subtitle}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-1">{children}</div>

      <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
        {showBack ? (
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-gray-700 transition-colors font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-3">
          {skippable && onSkip && (
            <button
              onClick={onSkip}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-gray-600 transition-colors font-medium"
            >
              <SkipForward className="w-3.5 h-3.5" />
              Skip
            </button>
          )}

          {onNext && (
            <Button
              onClick={onNext}
              disabled={nextDisabled || nextLoading}
              className="bg-brand-600 hover:bg-brand-700 text-white font-semibold h-9 px-5 text-xs"
            >
              {nextLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </div>
              ) : (
                nextLabel
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

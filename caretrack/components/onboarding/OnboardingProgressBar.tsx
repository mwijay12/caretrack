"use client";

import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface OnboardingProgressBarProps {
  percent: number;
  className?: string;
}

export default function OnboardingProgressBar({
  percent,
  className,
}: OnboardingProgressBarProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between text-[11px] text-muted-foreground font-medium">
        <span>Setup Progress</span>
        <span className="font-bold text-brand-700">{percent}%</span>
      </div>
      <Progress
        value={percent}
        className="h-2 [&>div]:bg-brand-600 [&>div]:transition-all [&>div]:duration-500"
      />
    </div>
  );
}

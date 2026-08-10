"use client";

import { Trophy, TrendingUp, TrendingDown, Minus, BarChart3, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PerformanceStats } from "@/lib/charts/educationChartData";
import { cn } from "@/lib/utils";

interface PerformanceSummaryCardProps {
  stats: PerformanceStats;
}

const GRADE_CONFIG: Record<string, { color: string; bg: string; label: string }> = {
  A: { color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200", label: "Excellent" },
  B: { color: "text-blue-700", bg: "bg-blue-50 border-blue-200", label: "Good" },
  C: { color: "text-amber-700", bg: "bg-amber-50 border-amber-200", label: "Average" },
  D: { color: "text-orange-700", bg: "bg-orange-50 border-orange-200", label: "Below Average" },
  F: { color: "text-red-700", bg: "bg-red-50 border-red-200", label: "Fail" },
};

export default function PerformanceSummaryCard({ stats }: PerformanceSummaryCardProps) {
  const {
    averageScore,
    bestScore,
    bestTermLabel,
    latestScore,
    latestTermLabel,
    trend,
    trendDelta,
    totalTerms,
  } = stats;

  const avgGrade =
    averageScore >= 80 ? "A" : averageScore >= 70 ? "B" : averageScore >= 60 ? "C" : averageScore >= 50 ? "D" : "F";

  const avgGradeConfig = GRADE_CONFIG[avgGrade];

  const trendConfig = {
    improving: {
      icon: TrendingUp,
      color: "text-emerald-600",
      bg: "bg-emerald-50 border-emerald-200",
      label: `+${trendDelta}% Improving`,
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    declining: {
      icon: TrendingDown,
      color: "text-red-600",
      bg: "bg-red-50 border-red-200",
      label: `${trendDelta}% Declining`,
      badgeClass: "bg-red-50 text-red-700 border-red-200",
    },
    stable: {
      icon: Minus,
      color: "text-blue-600",
      bg: "bg-blue-50 border-blue-200",
      label: "Stable",
      badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    },
    insufficient: {
      icon: BarChart3,
      color: "text-gray-500",
      bg: "bg-gray-50 border-gray-200",
      label: "Add more terms",
      badgeClass: "bg-gray-100 text-gray-600 border-gray-200",
    },
  }[trend];

  const TrendIcon = trendConfig.icon;

  const statsItems = [
    {
      label: "Average Score",
      value: `${averageScore}%`,
      sub: `Grade ${avgGrade}`,
      icon: Star,
      color: avgGradeConfig?.color || "text-gray-600",
      bg: avgGradeConfig?.bg || "bg-gray-50 border-gray-200",
    },
    {
      label: "Best Term",
      value: `${bestScore}%`,
      sub: bestTermLabel,
      icon: Trophy,
      color: "text-amber-600",
      bg: "bg-amber-50 border-amber-200",
    },
    {
      label: "Latest Term",
      value: `${latestScore}%`,
      sub: latestTermLabel,
      icon: BarChart3,
      color: "text-brand-600",
      bg: "bg-brand-50 border-brand-200",
    },
    {
      label: "Trend",
      value: (
        <div className="flex items-center gap-1 mt-0.5">
          <TrendIcon className={cn("w-3.5 h-3.5", trendConfig.color)} />
          <Badge variant="outline" className={cn("text-[10px] font-semibold", trendConfig.badgeClass)}>
            {trendConfig.label}
          </Badge>
        </div>
      ),
      sub: `${totalTerms} term${totalTerms === 1 ? "" : "s"} recorded`,
      icon: TrendIcon,
      color: trendConfig.color,
      bg: trendConfig.bg,
      isJSX: true,
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {statsItems.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.label} className={cn("border shadow-sm", item.bg)}>
            <CardContent className="p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <Icon className={cn("w-3.5 h-3.5 shrink-0", item.color)} />
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
                  {item.label}
                </span>
              </div>
              {item.isJSX ? (
                item.value
              ) : (
                <p className={cn("text-lg font-black tracking-tight", item.color)}>{item.value as string}</p>
              )}
              <p className="text-[10px] text-muted-foreground mt-0.5 truncate">{item.sub}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

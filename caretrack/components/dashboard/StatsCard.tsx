import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  description?: string;
  color?: "blue" | "green" | "orange" | "purple";
  loading?: boolean;
}

const colorMap = {
  blue: {
    bg: "bg-brand-50",
    icon: "text-brand-600",
    iconBg: "bg-brand-100",
    value: "text-brand-700",
  },
  green: {
    bg: "bg-emerald-50",
    icon: "text-emerald-600",
    iconBg: "bg-emerald-100",
    value: "text-emerald-700",
  },
  orange: {
    bg: "bg-orange-50",
    icon: "text-orange-600",
    iconBg: "bg-orange-100",
    value: "text-orange-700",
  },
  purple: {
    bg: "bg-violet-50",
    icon: "text-violet-600",
    iconBg: "bg-violet-100",
    value: "text-violet-700",
  },
};

export default function StatsCard({
  title,
  value,
  icon: Icon,
  description,
  color = "blue",
  loading = false,
}: StatsCardProps) {
  const colors = colorMap[color];

  if (loading) {
    return (
      <Card className="border shadow-sm">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-4 bg-gray-200 rounded w-24" />
              <div className="w-10 h-10 bg-gray-200 rounded-lg" />
            </div>
            <div className="h-8 bg-gray-200 rounded w-16" />
            <div className="h-3 bg-gray-200 rounded w-32" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border shadow-sm hover:shadow-md transition-shadow duration-200">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", colors.iconBg)}>
            <Icon className={cn("w-5 h-5", colors.icon)} />
          </div>
        </div>
        <div className="space-y-1">
          <p className={cn("text-3xl font-bold", colors.value)}>
            {value}
          </p>
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

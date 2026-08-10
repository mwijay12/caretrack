"use client";

import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface FilterBadge {
  id: string;
  label: string;
  onRemove: () => void;
}

interface ActiveFilterBadgesProps {
  badges: FilterBadge[];
  onClearAll: () => void;
}

export default function ActiveFilterBadges({
  badges,
  onClearAll,
}: ActiveFilterBadgesProps) {
  if (badges.length === 0) return null;

  return (
    <div className="flex items-center gap-2 flex-wrap pt-2">
      <span className="text-xs font-semibold text-gray-500">
        Active Filters:
      </span>

      {badges.map((badge) => (
        <Badge
          key={badge.id}
          variant="secondary"
          className="bg-blue-50 text-blue-700 border border-blue-200 text-xs gap-1.5 px-2.5 py-1"
        >
          {badge.label}
          <button
            onClick={badge.onRemove}
            className="hover:bg-blue-100 rounded p-0.5 transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        </Badge>
      ))}

      <button
        onClick={onClearAll}
        className="text-xs text-muted-foreground hover:text-gray-700 hover:underline transition-colors ml-1"
      >
        Clear all
      </button>
    </div>
  );
}

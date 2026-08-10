"use client";

import { Clock, Trash2 } from "lucide-react";
import { clearRecentSearches } from "@/lib/search/searchHelpers";

interface RecentSearchesProps {
  searches: string[];
  onSelect: (query: string) => void;
  onClear: () => void;
}

export default function RecentSearches({
  searches,
  onSelect,
  onClear,
}: RecentSearchesProps) {
  if (searches.length === 0) return null;

  return (
    <div className="px-3 py-2">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-1">
          Recent Searches
        </span>
        <button
          onClick={() => {
            clearRecentSearches();
            onClear();
          }}
          className="text-xs text-muted-foreground hover:text-gray-700 flex items-center gap-1 px-1 py-0.5 rounded hover:bg-gray-100 transition-colors"
        >
          <Trash2 className="w-3 h-3" />
          Clear
        </button>
      </div>
      <div className="space-y-0.5">
        {searches.map((search) => (
          <button
            key={search}
            onClick={() => onSelect(search)}
            className="w-full flex items-center gap-2.5 px-2 py-2 text-sm text-gray-700 rounded-lg hover:bg-gray-100 transition-colors text-left"
          >
            <Clock className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <span className="truncate">{search}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

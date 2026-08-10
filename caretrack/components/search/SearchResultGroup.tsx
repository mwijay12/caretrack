import { Badge } from "@/components/ui/badge";
import { Baby, Users, FileText } from "lucide-react";
import SearchResultItem from "./SearchResultItem";
import { SearchResult } from "@/lib/search/searchHelpers";
import { cn } from "@/lib/utils";

interface SearchResultGroupProps {
  label: string;
  type: "child" | "staff" | "report";
  results: SearchResult[];
  query: string;
  totalCount?: number;
  onSelect: (href: string, title: string) => void;
  onViewAll?: () => void;
  focusedIndex?: number;
  indexOffset?: number;
}

const GROUP_ICONS = {
  child: Baby,
  staff: Users,
  report: FileText,
};

const GROUP_COLORS = {
  child: "bg-blue-50 text-blue-700 border-blue-200",
  staff: "bg-purple-50 text-purple-700 border-purple-200",
  report: "bg-amber-50 text-amber-700 border-amber-200",
};

export default function SearchResultGroup({
  label,
  type,
  results,
  query,
  totalCount,
  onSelect,
  onViewAll,
  focusedIndex,
  indexOffset = 0,
}: SearchResultGroupProps) {
  if (results.length === 0) return null;

  const Icon = GROUP_ICONS[type];
  const colorClass = GROUP_COLORS[type];

  return (
    <div className="px-3 py-2">
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <Icon className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            {label}
          </span>
          <Badge
            variant="outline"
            className={cn("text-[10px] h-4 px-1.5", colorClass)}
          >
            {results.length}
          </Badge>
        </div>

        {onViewAll && totalCount && totalCount > results.length && (
          <button
            onClick={onViewAll}
            className="text-[11px] text-brand-600 hover:text-brand-700 font-medium hover:underline"
          >
            +{totalCount - results.length} more
          </button>
        )}
      </div>

      <div className="space-y-0.5">
        {results.map((result, i) => (
          <SearchResultItem
            key={result.id}
            result={result}
            query={query}
            onSelect={onSelect}
            isFocused={focusedIndex === indexOffset + i}
          />
        ))}
      </div>
    </div>
  );
}

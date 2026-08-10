"use client";

import Link from "next/link";
import { Baby, Users, FileText, ArrowRight } from "lucide-react";
import SearchHighlight from "./SearchHighlight";
import { SearchResult } from "@/lib/search/searchHelpers";
import { cn } from "@/lib/utils";

interface SearchResultItemProps {
  result: SearchResult;
  query: string;
  onSelect: (href: string, title: string) => void;
  isFocused?: boolean;
}

const TYPE_ICONS = {
  child: Baby,
  staff: Users,
  report: FileText,
};

const TYPE_COLORS = {
  child: "bg-blue-100 text-blue-600",
  staff: "bg-purple-100 text-purple-600",
  report: "bg-amber-100 text-amber-600",
};

export default function SearchResultItem({
  result,
  query,
  onSelect,
  isFocused,
}: SearchResultItemProps) {
  const Icon = TYPE_ICONS[result.type];
  const colorClass = TYPE_COLORS[result.type];

  return (
    <Link
      href={result.href}
      onClick={() => onSelect(result.href, result.title)}
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 rounded-lg",
        "transition-colors duration-100 cursor-pointer group",
        isFocused
          ? "bg-brand-50 border border-brand-200"
          : "hover:bg-gray-50"
      )}
    >
      <div
        className={cn(
          "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
          colorClass
        )}
      >
        <Icon className="w-4 h-4" />
      </div>

      <div className="flex-1 min-w-0">
        <SearchHighlight
          text={result.title}
          query={query}
          className="text-sm font-medium text-gray-900 block truncate"
        />
        {result.subtitle && (
          <p className="text-xs text-muted-foreground truncate mt-0.5">
            {result.subtitle}
          </p>
        )}
      </div>

      <ArrowRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-gray-500 shrink-0 transition-colors" />
    </Link>
  );
}

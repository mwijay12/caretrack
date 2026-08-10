"use client";

import Link from "next/link";
import { Baby, Users, FileText, ExternalLink } from "lucide-react";
import SearchHighlight from "./SearchHighlight";
import { SearchResult } from "@/lib/search/searchHelpers";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface FullSearchResultCardProps {
  result: SearchResult;
  query: string;
}

const TYPE_ICONS = {
  child: Baby,
  staff: Users,
  report: FileText,
};

const TYPE_BADGES = {
  child: "bg-blue-50 text-blue-700 border-blue-200",
  staff: "bg-purple-50 text-purple-700 border-purple-200",
  report: "bg-amber-50 text-amber-700 border-amber-200",
};

export default function FullSearchResultCard({
  result,
  query,
}: FullSearchResultCardProps) {
  const Icon = TYPE_ICONS[result.type];
  const badgeClass = TYPE_BADGES[result.type];

  return (
    <div className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all group flex items-start gap-4">
      <div className={cn("p-2.5 rounded-xl border shrink-0", badgeClass)}>
        <Icon className="w-5 h-5" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <Badge variant="outline" className={cn("text-[10px] uppercase font-bold", badgeClass)}>
            {result.type}
          </Badge>
          {result.meta && (
            <span className="text-xs text-muted-foreground">
              {result.meta}
            </span>
          )}
        </div>

        <Link href={result.href} className="group-hover:underline">
          <SearchHighlight
            text={result.title}
            query={query}
            className="text-base font-bold text-gray-900 leading-snug block"
          />
        </Link>

        {result.subtitle && (
          <p className="text-xs text-gray-600 mt-1 leading-relaxed">
            {result.subtitle}
          </p>
        )}
      </div>

      <Link
        href={result.href}
        className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-400 group-hover:text-brand-600 shrink-0"
      >
        <ExternalLink className="w-4 h-4" />
      </Link>
    </div>
  );
}

"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ActiveFilterBadges from "./ActiveFilterBadges";
import { ReportsFilterState } from "@/lib/search/searchEngine";

interface ReportsFilterPanelProps {
  filters: ReportsFilterState;
  onFilterChange: <K extends keyof ReportsFilterState>(
    key: K,
    val: ReportsFilterState[K]
  ) => void;
  onReset: () => void;
}

export default function ReportsFilterPanel({
  filters,
  onFilterChange,
  onReset,
}: ReportsFilterPanelProps) {
  const badges = [];

  if (filters.query) {
    badges.push({
      id: "query",
      label: `Search: "${filters.query}"`,
      onRemove: () => onFilterChange("query", ""),
    });
  }
  if (filters.status !== "all") {
    badges.push({
      id: "status",
      label: `Status: ${filters.status}`,
      onRemove: () => onFilterChange("status", "all"),
    });
  }

  return (
    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-3">
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={filters.query}
            onChange={(e) => onFilterChange("query", e.target.value)}
            placeholder="Search by report template or author name..."
            className="pl-9 h-10 text-sm border-gray-200"
          />
        </div>

        <Select
          value={filters.status}
          onValueChange={(val) => onFilterChange("status", val as ReportsFilterState["status"])}
        >
          <SelectTrigger className="w-full md:w-36 h-10 text-xs">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="draft">Drafts Only</SelectItem>
            <SelectItem value="complete">Exported Complete</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.sortBy}
          onValueChange={(val) => onFilterChange("sortBy", val as ReportsFilterState["sortBy"])}
        >
          <SelectTrigger className="w-full md:w-44 h-10 text-xs">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest Generated</SelectItem>
            <SelectItem value="oldest">Oldest Generated</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <ActiveFilterBadges badges={badges} onClearAll={onReset} />
    </div>
  );
}

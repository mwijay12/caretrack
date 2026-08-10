"use client";

import { Search, X, Download, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AuditFilters } from "@/hooks/useAuditLog";
import { CATEGORY_CONFIG, DateRangeFilter } from "@/lib/audit/auditHelpers";
import { AuditCategory } from "@/types";

interface AuditLogFiltersProps {
  filters: AuditFilters;
  onFilterChange: <K extends keyof AuditFilters>(
    key: K,
    value: AuditFilters[K]
  ) => void;
  onReset: () => void;
  onRefresh: () => void;
  onExportCSV: () => void;
  uniqueActors: Array<{ id: string; name: string }>;
  loading?: boolean;
  filteredCount: number;
  totalCount: number;
}

export default function AuditLogFilters({
  filters,
  onFilterChange,
  onReset,
  onRefresh,
  onExportCSV,
  uniqueActors,
  loading,
  filteredCount,
  totalCount,
}: AuditLogFiltersProps) {
  const hasActiveFilters =
    filters.searchQuery ||
    filters.category !== "all" ||
    filters.dateRange !== "all" ||
    filters.actorId !== "";

  return (
    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search bar */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search logs by actor, target name or action..."
            value={filters.searchQuery}
            onChange={(e) => onFilterChange("searchQuery", e.target.value)}
            className="pl-9 pr-8 h-10 text-sm"
          />
          {filters.searchQuery && (
            <button
              onClick={() => onFilterChange("searchQuery", "")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={loading}
            className="h-10 text-xs font-semibold"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onExportCSV}
            disabled={filteredCount === 0}
            className="h-10 text-xs font-semibold border-brand-200 text-brand-700 hover:bg-brand-50"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Filter Selects */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 border-t border-gray-100">
        {/* Category */}
        <div>
          <label className="text-[11px] font-semibold text-gray-500 mb-1 block">
            Category
          </label>
          <Select
            value={filters.category}
            onValueChange={(val) =>
              onFilterChange("category", val as AuditCategory | "all")
            }
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(CATEGORY_CONFIG).map(([key, config]) => (
                <SelectItem key={key} value={key} className="text-xs">
                  {config.emoji} {config.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Date Range */}
        <div>
          <label className="text-[11px] font-semibold text-gray-500 mb-1 block">
            Timeframe
          </label>
          <Select
            value={filters.dateRange}
            onValueChange={(val) =>
              onFilterChange("dateRange", val as DateRangeFilter)
            }
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="All Time" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">
                All Time
              </SelectItem>
              <SelectItem value="today" className="text-xs">
                Today
              </SelectItem>
              <SelectItem value="week" className="text-xs">
                Past 7 Days
              </SelectItem>
              <SelectItem value="month" className="text-xs">
                Past 30 Days
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Actor */}
        <div>
          <label className="text-[11px] font-semibold text-gray-500 mb-1 block">
            Performed By
          </label>
          <Select
            value={filters.actorId || "all"}
            onValueChange={(val) =>
              onFilterChange("actorId", val === "all" ? "" : val)
            }
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="All Users" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">
                All Users
              </SelectItem>
              {uniqueActors.map((actor) => (
                <SelectItem key={actor.id} value={actor.id} className="text-xs">
                  {actor.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Active Filter Bar & Results Count */}
      <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">
            Showing <strong className="text-gray-900">{filteredCount}</strong> of{" "}
            <strong className="text-gray-900">{totalCount}</strong> logs
          </span>
          {hasActiveFilters && (
            <Badge
              variant="secondary"
              className="bg-brand-50 text-brand-700 text-[10px]"
            >
              Filtered
            </Badge>
          )}
        </div>

        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="text-xs text-brand-600 hover:text-brand-700 font-semibold flex items-center gap-1"
          >
            <X className="w-3.5 h-3.5" />
            Clear Filters
          </button>
        )}
      </div>
    </div>
  );
}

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
import { useLanguage } from "@/context/LanguageContext";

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
  const { t, isSwahili } = useLanguage();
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
            placeholder={t("audit_search_placeholder", "Search logs by actor, target name or action...")}
            value={filters.searchQuery}
            onChange={(e) => onFilterChange("searchQuery", e.target.value)}
            className="pl-9 pr-8 h-10 text-sm"
          />
          {filters.searchQuery && (
            <button
              onClick={() => onFilterChange("searchQuery", "")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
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
            className="h-10 text-xs font-semibold cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`}
            />
            {t("audit_btn_refresh", "Refresh")}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onExportCSV}
            disabled={filteredCount === 0}
            className="h-10 text-xs font-semibold border-blue-200 text-blue-700 hover:bg-blue-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            {t("audit_btn_export_csv", "Export CSV")}
          </Button>
        </div>
      </div>

      {/* Filter Selects */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 border-t border-gray-100">
        {/* Category */}
        <div>
          <label className="text-[11px] font-semibold text-gray-500 mb-1 block">
            {t("audit_filter_category", "Category")}
          </label>
          <Select
            value={filters.category}
            onValueChange={(val) =>
              onFilterChange("category", val as AuditCategory | "all")
            }
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder={isSwahili ? "Aina Zote" : "All Categories"} />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(CATEGORY_CONFIG).map(([key, config]) => {
                const label = isSwahili
                  ? key === "all"
                    ? "Aina Zote"
                    : key === "auth"
                    ? "Uthibitishaji & Kuingia"
                    : key === "children"
                    ? "Watoto"
                    : key === "staff"
                    ? "Wafanyakazi"
                    : key === "accounts"
                    ? "Akaunti"
                    : key === "reports"
                    ? "Ripoti"
                    : key === "settings"
                    ? "Mipangilio"
                    : key === "timeline"
                    ? "Matukio ya Mtoto"
                    : key === "careplan"
                    ? "Mpango wa Malezi"
                    : key === "healthcare"
                    ? "Afya & Matibabu"
                    : key === "stock"
                    ? "Stoo ya Vyakula"
                    : config.label
                  : config.label;
                return (
                  <SelectItem key={key} value={key} className="text-xs">
                    {label}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>

        {/* Date Range */}
        <div>
          <label className="text-[11px] font-semibold text-gray-500 mb-1 block">
            {t("audit_filter_timeframe", "Timeframe")}
          </label>
          <Select
            value={filters.dateRange}
            onValueChange={(val) =>
              onFilterChange("dateRange", val as DateRangeFilter)
            }
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder={t("audit_timeframe_all", "All Time")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">
                {t("audit_timeframe_all", "All Time")}
              </SelectItem>
              <SelectItem value="today" className="text-xs">
                {t("audit_timeframe_today", "Today")}
              </SelectItem>
              <SelectItem value="week" className="text-xs">
                {t("audit_timeframe_week", "Past 7 Days")}
              </SelectItem>
              <SelectItem value="month" className="text-xs">
                {t("audit_timeframe_month", "Past 30 Days")}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Actor */}
        <div>
          <label className="text-[11px] font-semibold text-gray-500 mb-1 block">
            {t("audit_filter_actor", "Performed By")}
          </label>
          <Select
            value={filters.actorId || "all"}
            onValueChange={(val) =>
              onFilterChange("actorId", val === "all" ? "" : val)
            }
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder={isSwahili ? "Watumiaji Wote" : "All Users"} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">
                {isSwahili ? "Watumiaji Wote" : "All Users"}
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
            {isSwahili ? (
              <>
                Inaonyesha <strong className="text-gray-900">{filteredCount}</strong> kati ya{" "}
                <strong className="text-gray-900">{totalCount}</strong> {t("audit_showing_logs", "matukio")}
              </>
            ) : (
              <>
                Showing <strong className="text-gray-900">{filteredCount}</strong> of{" "}
                <strong className="text-gray-900">{totalCount}</strong> {t("audit_showing_logs", "logs")}
              </>
            )}
          </span>
          {hasActiveFilters && (
            <Badge
              variant="secondary"
              className="bg-blue-50 text-blue-700 border-blue-200 text-[10px]"
            >
              {t("audit_filtered_badge", "Filtered")}
            </Badge>
          )}
        </div>

        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            {t("audit_clear_filters", "Clear Filters")}
          </button>
        )}
      </div>
    </div>
  );
}

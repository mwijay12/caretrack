"use client";

import { Search, X, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useLanguage } from "@/context/LanguageContext";

export interface StaffFilterState {
  search: string;
  status: string;
  position: string;
  staffType: string;
}

interface StaffFiltersProps {
  filters: StaffFilterState;
  onFiltersChange: (filters: StaffFilterState) => void;
  totalCount: number;
  filteredCount: number;
  positions: string[];
}

export default function StaffFilters({
  filters,
  onFiltersChange,
  totalCount,
  filteredCount,
  positions,
}: StaffFiltersProps) {
  const { t, isSwahili } = useLanguage();

  const hasActiveFilters =
    filters.search ||
    filters.status !== "all" ||
    filters.position !== "all" ||
    (filters.staffType && filters.staffType !== "all");

  const handleReset = () => {
    onFiltersChange({ search: "", status: "all", position: "all", staffType: "all" });
  };

  return (
    <div className="space-y-3">
      {/* Controls row */}
      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder={isSwahili ? "Tafuta kwa jina, cheo, au kituo cha kazi..." : "Search by name, position, or duty station..."}
            value={filters.search}
            onChange={(e) =>
              onFiltersChange({ ...filters, search: e.target.value })
            }
            className="pl-9 h-10"
          />
          {filters.search && (
            <button
              onClick={() => onFiltersChange({ ...filters, search: "" })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Staff Category filter */}
        <Select
          value={filters.staffType || "all"}
          onValueChange={(value) =>
            onFiltersChange({ ...filters, staffType: value })
          }
        >
          <SelectTrigger className="w-full sm:w-44 h-10">
            <SelectValue placeholder={isSwahili ? "Aina za Wafanyakazi" : "All Categories"} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{isSwahili ? "Aina Zote" : "All Categories"}</SelectItem>
            <SelectItem value="permanent">{isSwahili ? "Wafanyakazi wa Kudumu" : "Permanent Staff"}</SelectItem>
            <SelectItem value="volunteer">{isSwahili ? "Wajitoleo" : "Volunteers"}</SelectItem>
            <SelectItem value="intern">{isSwahili ? "Wanafunzi wa Mafunzo" : "Internships"}</SelectItem>
            <SelectItem value="field_worker">{isSwahili ? "Kazi za Nyanjani" : "Field Workers"}</SelectItem>
            <SelectItem value="contract">{isSwahili ? "Mkataba Maalum" : "Fixed Contract"}</SelectItem>
          </SelectContent>
        </Select>

        {/* Position filter */}
        <Select
          value={filters.position}
          onValueChange={(value) =>
            onFiltersChange({ ...filters, position: value })
          }
        >
          <SelectTrigger className="w-full sm:w-40 h-10">
            <SelectValue placeholder={isSwahili ? "Cheo / Wadhifa" : "All Positions"} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{isSwahili ? "Cheo / Wadhifa Wowote" : "All Positions"}</SelectItem>
            {positions.map((pos) => (
              <SelectItem key={pos} value={pos}>
                {pos}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Status filter */}
        <Select
          value={filters.status}
          onValueChange={(value) =>
            onFiltersChange({ ...filters, status: value })
          }
        >
          <SelectTrigger className="w-full sm:w-32 h-10">
            <SelectValue placeholder={isSwahili ? "Hali" : "Status"} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{isSwahili ? "Hali Zote" : "All Status"}</SelectItem>
            <SelectItem value="active">{t("status_active")}</SelectItem>
            <SelectItem value="inactive">{t("status_inactive")}</SelectItem>
          </SelectContent>
        </Select>

        {/* Reset */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="h-10 px-3 text-gray-500 hover:text-gray-700 shrink-0"
          >
            <X className="w-4 h-4 mr-1" />
            {isSwahili ? "Weka Upya" : "Reset"}
          </Button>
        )}
      </div>

      {/* Results count */}
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Filter className="w-3 h-3" />
        <span>
          {isSwahili ? (
            <>
              Inaonyesha{" "}
              <span className="font-medium text-gray-700">{filteredCount}</span>{" "}
              kati ya{" "}
              <span className="font-medium text-gray-700">{totalCount}</span>{" "}
              wafanyakazi
            </>
          ) : (
            <>
              Showing{" "}
              <span className="font-medium text-gray-700">{filteredCount}</span>{" "}
              of{" "}
              <span className="font-medium text-gray-700">{totalCount}</span>{" "}
              staff members
            </>
          )}
        </span>
      </div>
    </div>
  );
}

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
import { StaffFilterState } from "@/lib/search/searchEngine";

interface StaffFilterPanelProps {
  filters: StaffFilterState;
  onFilterChange: <K extends keyof StaffFilterState>(
    key: K,
    val: StaffFilterState[K]
  ) => void;
  onReset: () => void;
  availableRoles: string[];
}

export default function StaffFilterPanel({
  filters,
  onFilterChange,
  onReset,
  availableRoles,
}: StaffFilterPanelProps) {
  const badges = [];

  if (filters.query) {
    badges.push({
      id: "query",
      label: `Search: "${filters.query}"`,
      onRemove: () => onFilterChange("query", ""),
    });
  }
  if (filters.role) {
    badges.push({
      id: "role",
      label: `Role: ${filters.role}`,
      onRemove: () => onFilterChange("role", ""),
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
            placeholder="Search by staff name, role, or phone..."
            className="pl-9 h-10 text-sm border-gray-200"
          />
        </div>

        <Select
          value={filters.role || "all_roles"}
          onValueChange={(val) =>
            onFilterChange("role", val === "all_roles" ? "" : val)
          }
        >
          <SelectTrigger className="w-full md:w-44 h-10 text-xs">
            <SelectValue placeholder="All Roles" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all_roles">All Roles</SelectItem>
            {availableRoles.map((role) => (
              <SelectItem key={role} value={role}>
                {role}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.sortBy}
          onValueChange={(val) => onFilterChange("sortBy", val as StaffFilterState["sortBy"])}
        >
          <SelectTrigger className="w-full md:w-44 h-10 text-xs">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="name_asc">Name (A → Z)</SelectItem>
            <SelectItem value="name_desc">Name (Z → A)</SelectItem>
            <SelectItem value="newest">Newest Added</SelectItem>
            <SelectItem value="oldest">Oldest Added</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <ActiveFilterBadges badges={badges} onClearAll={onReset} />
    </div>
  );
}

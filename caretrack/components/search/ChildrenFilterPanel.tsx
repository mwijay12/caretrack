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
import { ChildrenFilterState } from "@/lib/search/searchEngine";

interface ChildrenFilterPanelProps {
  filters: ChildrenFilterState;
  onFilterChange: <K extends keyof ChildrenFilterState>(
    key: K,
    val: ChildrenFilterState[K]
  ) => void;
  onReset: () => void;
  activeCount?: number;
}

export default function ChildrenFilterPanel({
  filters,
  onFilterChange,
  onReset,
}: ChildrenFilterPanelProps) {
  const badges = [];

  if (filters.query) {
    badges.push({
      id: "query",
      label: `Search: "${filters.query}"`,
      onRemove: () => onFilterChange("query", ""),
    });
  }
  if (filters.gender !== "all") {
    badges.push({
      id: "gender",
      label: `Gender: ${filters.gender}`,
      onRemove: () => onFilterChange("gender", "all"),
    });
  }
  if (filters.educationLevel) {
    badges.push({
      id: "education",
      label: `Education: ${filters.educationLevel}`,
      onRemove: () => onFilterChange("educationLevel", ""),
    });
  }
  if (filters.admissionYear) {
    badges.push({
      id: "year",
      label: `Admitted: ${filters.admissionYear}`,
      onRemove: () => onFilterChange("admissionYear", ""),
    });
  }

  return (
    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-3">
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={filters.query}
            onChange={(e) => onFilterChange("query", e.target.value)}
            placeholder="Search by child name or education..."
            className="pl-9 h-10 text-sm border-gray-200"
          />
        </div>

        {/* Gender Select */}
        <Select
          value={filters.gender}
          onValueChange={(val) => onFilterChange("gender", val as ChildrenFilterState["gender"])}
        >
          <SelectTrigger className="w-full md:w-36 h-10 text-xs">
            <SelectValue placeholder="Gender" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Genders</SelectItem>
            <SelectItem value="male">Male</SelectItem>
            <SelectItem value="female">Female</SelectItem>
          </SelectContent>
        </Select>

        {/* Education Select */}
        <Select
          value={filters.educationLevel || "all_edu"}
          onValueChange={(val) =>
            onFilterChange("educationLevel", val === "all_edu" ? "" : val)
          }
        >
          <SelectTrigger className="w-full md:w-44 h-10 text-xs">
            <SelectValue placeholder="Education Level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all_edu">All Education Levels</SelectItem>
            <SelectItem value="Preschool">Preschool</SelectItem>
            <SelectItem value="Primary">Primary</SelectItem>
            <SelectItem value="Secondary">Secondary</SelectItem>
            <SelectItem value="High School">High School</SelectItem>
            <SelectItem value="Not Enrolled">Not Enrolled</SelectItem>
          </SelectContent>
        </Select>

        {/* Sort Select */}
        <Select
          value={filters.sortBy}
          onValueChange={(val) => onFilterChange("sortBy", val as ChildrenFilterState["sortBy"])}
        >
          <SelectTrigger className="w-full md:w-44 h-10 text-xs">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="admission_newest">Newest Admission</SelectItem>
            <SelectItem value="admission_oldest">Oldest Admission</SelectItem>
            <SelectItem value="name_asc">Name (A → Z)</SelectItem>
            <SelectItem value="name_desc">Name (Z → A)</SelectItem>
            <SelectItem value="age_youngest">Youngest Age</SelectItem>
            <SelectItem value="age_oldest">Oldest Age</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <ActiveFilterBadges badges={badges} onClearAll={onReset} />
    </div>
  );
}

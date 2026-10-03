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
import { useLanguage } from "@/context/LanguageContext";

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
  const { t, isSwahili } = useLanguage();
  const badges = [];

  if (filters.query) {
    badges.push({
      id: "query",
      label: `${isSwahili ? "Tafuta" : "Search"}: "${filters.query}"`,
      onRemove: () => onFilterChange("query", ""),
    });
  }
  if (filters.gender !== "all") {
    const genderText =
      filters.gender === "male"
        ? t("filter_gender_male")
        : filters.gender === "female"
        ? t("filter_gender_female")
        : filters.gender;
    badges.push({
      id: "gender",
      label: `${isSwahili ? "Jinsia" : "Gender"}: ${genderText}`,
      onRemove: () => onFilterChange("gender", "all"),
    });
  }
  if (filters.educationLevel) {
    badges.push({
      id: "education",
      label: `${isSwahili ? "Elimu" : "Education"}: ${filters.educationLevel}`,
      onRemove: () => onFilterChange("educationLevel", ""),
    });
  }
  if (filters.admissionYear) {
    badges.push({
      id: "year",
      label: `${isSwahili ? "Mwaka wa Kupokewa" : "Admitted"}: ${filters.admissionYear}`,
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
            placeholder={t("filter_search_child")}
            className="pl-9 h-10 text-sm border-gray-200"
          />
        </div>

        {/* Gender Select */}
        <Select
          value={filters.gender}
          onValueChange={(val) => onFilterChange("gender", val as ChildrenFilterState["gender"])}
        >
          <SelectTrigger className="w-full md:w-36 h-10 text-xs">
            <SelectValue placeholder={isSwahili ? "Jinsia" : "Gender"} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("filter_gender_all")}</SelectItem>
            <SelectItem value="male">{t("filter_gender_male")}</SelectItem>
            <SelectItem value="female">{t("filter_gender_female")}</SelectItem>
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
            <SelectValue placeholder={t("filter_edu_placeholder")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all_edu">{t("filter_edu_all")}</SelectItem>
            <SelectItem value="Preschool">{t("filter_edu_preschool")}</SelectItem>
            <SelectItem value="Primary">{t("filter_edu_primary")}</SelectItem>
            <SelectItem value="Secondary">{t("filter_edu_secondary")}</SelectItem>
            <SelectItem value="High School">{t("filter_edu_highschool")}</SelectItem>
            <SelectItem value="Not Enrolled">{t("filter_edu_not_enrolled")}</SelectItem>
          </SelectContent>
        </Select>

        {/* Sort Select */}
        <Select
          value={filters.sortBy}
          onValueChange={(val) => onFilterChange("sortBy", val as ChildrenFilterState["sortBy"])}
        >
          <SelectTrigger className="w-full md:w-44 h-10 text-xs">
            <SelectValue placeholder={t("filter_sort_placeholder")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="admission_newest">{t("filter_sort_newest")}</SelectItem>
            <SelectItem value="admission_oldest">{t("filter_sort_oldest")}</SelectItem>
            <SelectItem value="name_asc">{t("filter_sort_name_asc")}</SelectItem>
            <SelectItem value="name_desc">{t("filter_sort_name_desc")}</SelectItem>
            <SelectItem value="age_youngest">{t("filter_sort_age_youngest")}</SelectItem>
            <SelectItem value="age_oldest">{t("filter_sort_age_oldest")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <ActiveFilterBadges badges={badges} onClearAll={onReset} />
    </div>
  );
}

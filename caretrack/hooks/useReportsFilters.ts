"use client";

import { useState, useMemo, useCallback } from "react";
import { GeneratedReport } from "@/types";
import {
  ReportsFilterState,
  applyReportsFilters,
} from "@/lib/search/searchEngine";

export const DEFAULT_REPORTS_FILTERS: ReportsFilterState = {
  query: "",
  status: "all",
  sortBy: "newest",
};

export function useReportsFilters(reports: GeneratedReport[]) {
  const [filters, setFilters] = useState<ReportsFilterState>(
    DEFAULT_REPORTS_FILTERS
  );

  const filteredReports = useMemo(
    () => applyReportsFilters(reports, filters),
    [reports, filters]
  );

  const setFilter = useCallback(
    <K extends keyof ReportsFilterState>(
      key: K,
      value: ReportsFilterState[K]
    ) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_REPORTS_FILTERS);
  }, []);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.query) count++;
    if (filters.status !== "all") count++;
    return count;
  }, [filters]);

  return {
    filters,
    setFilter,
    resetFilters,
    filteredReports,
    activeFilterCount,
  };
}

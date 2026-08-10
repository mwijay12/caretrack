"use client";

import { useState, useMemo, useCallback } from "react";
import { Child } from "@/types";
import {
  ChildrenFilterState,
  applyChildrenFilters,
} from "@/lib/search/searchEngine";

export const DEFAULT_CHILDREN_FILTERS: ChildrenFilterState = {
  query: "",
  gender: "all",
  educationLevel: "",
  admissionYear: "",
  sortBy: "admission_newest",
};

export function useChildrenFilters(children: Child[]) {
  const [filters, setFilters] = useState<ChildrenFilterState>(
    DEFAULT_CHILDREN_FILTERS
  );

  const filteredChildren = useMemo(
    () => applyChildrenFilters(children, filters),
    [children, filters]
  );

  const setFilter = useCallback(
    <K extends keyof ChildrenFilterState>(
      key: K,
      value: ChildrenFilterState[K]
    ) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_CHILDREN_FILTERS);
  }, []);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.query) count++;
    if (filters.gender !== "all") count++;
    if (filters.educationLevel) count++;
    if (filters.admissionYear) count++;
    return count;
  }, [filters]);

  return {
    filters,
    setFilter,
    resetFilters,
    filteredChildren,
    activeFilterCount,
  };
}

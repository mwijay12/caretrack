"use client";

import { useState, useMemo, useCallback } from "react";
import { StaffProfile } from "@/types";
import {
  StaffFilterState,
  applyStaffFilters,
} from "@/lib/search/searchEngine";

export const DEFAULT_STAFF_FILTERS: StaffFilterState = {
  query: "",
  role: "",
  sortBy: "name_asc",
};

export function useStaffFilters(staff: StaffProfile[]) {
  const [filters, setFilters] = useState<StaffFilterState>(DEFAULT_STAFF_FILTERS);

  const filteredStaff = useMemo(
    () => applyStaffFilters(staff, filters),
    [staff, filters]
  );

  const setFilter = useCallback(
    <K extends keyof StaffFilterState>(
      key: K,
      value: StaffFilterState[K]
    ) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_STAFF_FILTERS);
  }, []);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.query) count++;
    if (filters.role) count++;
    return count;
  }, [filters]);

  const availableRoles = useMemo(() => {
    const roles = new Set(staff.map((m) => m.role).filter((r): r is string => Boolean(r)));
    return Array.from(roles).sort();
  }, [staff]);

  return {
    filters,
    setFilter,
    resetFilters,
    filteredStaff,
    activeFilterCount,
    availableRoles,
  };
}

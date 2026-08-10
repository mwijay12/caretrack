"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  collection,
  getDocs,
  query,
  orderBy,
  limit,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { COLLECTIONS, AUDIT_PAGE_SIZE } from "@/constants";
import { AuditLogEntry, AuditCategory } from "@/types";
import { DateRangeFilter, getDateRangeStart } from "@/lib/audit/auditHelpers";

export interface AuditFilters {
  searchQuery: string;
  category: AuditCategory | "all";
  dateRange: DateRangeFilter;
  actorId: string;
}

export const DEFAULT_AUDIT_FILTERS: AuditFilters = {
  searchQuery: "",
  category: "all",
  dateRange: "all",
  actorId: "",
};

export interface UseAuditLogReturn {
  entries: AuditLogEntry[];
  allEntries: AuditLogEntry[];
  loading: boolean;
  error: string | null;
  filters: AuditFilters;
  setFilter: <K extends keyof AuditFilters>(
    key: K,
    value: AuditFilters[K]
  ) => void;
  resetFilters: () => void;
  currentPage: number;
  totalPages: number;
  goToPage: (page: number) => void;
  refresh: () => void;
  uniqueActors: Array<{ id: string; name: string }>;
  totalCount: number;
  filteredCount: number;
}

export function useAuditLog(): UseAuditLogReturn {
  const [allEntries, setAllEntries] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<AuditFilters>(DEFAULT_AUDIT_FILTERS);
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    async function fetchLogs() {
      try {
        setLoading(true);
        setError(null);

        const q = query(
          collection(db, COLLECTIONS.AUDIT_LOGS),
          orderBy("timestamp", "desc"),
          limit(500)
        );

        const snap = await getDocs(q);
        const data = snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as AuditLogEntry[];

        setAllEntries(data);
      } catch (err) {
        const errorObj = err as Error;
        setError(errorObj.message || "Failed to load audit logs.");
      } finally {
        setLoading(false);
      }
    }

    fetchLogs();
  }, [refreshTrigger]);

  const filteredEntries = useMemo<AuditLogEntry[]>(() => {
    let result = [...allEntries];

    if (filters.category !== "all") {
      result = result.filter((e) => e.category === filters.category);
    }

    if (filters.actorId) {
      result = result.filter((e) => e.actorId === filters.actorId);
    }

    if (filters.dateRange !== "all") {
      const start = getDateRangeStart(filters.dateRange);
      if (start) {
        result = result.filter((e) => new Date(e.timestamp) >= start);
      }
    }

    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase().trim();
      result = result.filter(
        (e) =>
          e.actorName.toLowerCase().includes(q) ||
          (e.targetName?.toLowerCase().includes(q) ?? false) ||
          e.description.toLowerCase().includes(q)
      );
    }

    return result;
  }, [allEntries, filters]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredEntries.length / AUDIT_PAGE_SIZE)
  );

  const paginatedEntries = useMemo<AuditLogEntry[]>(
    () =>
      filteredEntries.slice(
        (currentPage - 1) * AUDIT_PAGE_SIZE,
        currentPage * AUDIT_PAGE_SIZE
      ),
    [filteredEntries, currentPage]
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  const uniqueActors = useMemo(() => {
    const map = new Map<string, { id: string; name: string }>();
    allEntries.forEach((e) => {
      if (e.actorId && !map.has(e.actorId)) {
        map.set(e.actorId, {
          id: e.actorId,
          name: e.actorName,
        });
      }
    });
    return Array.from(map.values());
  }, [allEntries]);

  const setFilter = useCallback(
    <K extends keyof AuditFilters>(key: K, value: AuditFilters[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_AUDIT_FILTERS);
  }, []);

  const refresh = useCallback(() => {
    setRefreshTrigger((n) => n + 1);
  }, []);

  return {
    entries: paginatedEntries,
    allEntries: filteredEntries,
    loading,
    error,
    filters,
    setFilter,
    resetFilters,
    currentPage,
    totalPages,
    goToPage: setCurrentPage,
    refresh,
    uniqueActors,
    totalCount: allEntries.length,
    filteredCount: filteredEntries.length,
  };
}

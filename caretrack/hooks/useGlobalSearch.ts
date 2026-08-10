"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { COLLECTIONS, SEARCH_CONFIG } from "@/constants";
import { Child, StaffProfile, GeneratedReport } from "@/types";
import {
  GroupedSearchResults,
  saveRecentSearch,
} from "@/lib/search/searchHelpers";
import { searchAll } from "@/lib/search/searchEngine";

interface DataCache {
  children: Child[];
  staff: StaffProfile[];
  reports: GeneratedReport[];
  fetchedAt: number;
}

let globalCache: DataCache | null = null;

function isCacheValid(): boolean {
  if (!globalCache) return false;
  return Date.now() - globalCache.fetchedAt < SEARCH_CONFIG.CACHE_TTL_MS;
}

export interface UseGlobalSearchReturn {
  query: string;
  setQuery: (q: string) => void;
  results: GroupedSearchResults;
  loading: boolean;
  error: string | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  clearSearch: () => void;
  handleSelect: (href: string, title: string) => void;
  refreshCache: () => void;
}

// Shared global search open state
let sharedIsOpen = false;
const searchOpenListeners = new Set<(open: boolean) => void>();

function setSharedIsOpen(open: boolean | ((prev: boolean) => boolean)) {
  if (typeof open === "function") {
    sharedIsOpen = open(sharedIsOpen);
  } else {
    sharedIsOpen = open;
  }
  searchOpenListeners.forEach((listener) => listener(sharedIsOpen));
}

export function useGlobalSearch(options?: { paletteMode?: boolean }): UseGlobalSearchReturn {
  const paletteMode = options?.paletteMode ?? false;
  const [query, setQueryRaw] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [results, setResults] = useState<GroupedSearchResults>({
    children: [],
    staff: [],
    reports: [],
    total: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpenState] = useState(sharedIsOpen);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const handleOpenChange = (open: boolean) => {
      setIsOpenState(open);
    };
    searchOpenListeners.add(handleOpenChange);
    return () => {
      searchOpenListeners.delete(handleOpenChange);
    };
  }, []);

  const setIsOpen = useCallback((open: boolean | ((prev: boolean) => boolean)) => {
    setSharedIsOpen(open);
  }, []);

  const setQuery = useCallback((q: string) => {
    setQueryRaw(q);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedQuery(q);
    }, SEARCH_CONFIG.DEBOUNCE_MS);
  }, []);

  const fetchData = useCallback(async () => {
    if (isCacheValid()) return globalCache!;

    try {
      const [childrenSnap, staffSnap, reportsSnap] = await Promise.all([
        getDocs(collection(db, COLLECTIONS.CHILDREN)),
        getDocs(collection(db, COLLECTIONS.STAFF)),
        getDocs(collection(db, COLLECTIONS.GENERATED_REPORTS)),
      ]);

      const data: DataCache = {
        children: childrenSnap.docs.map(
          (d) => ({ id: d.id, ...d.data() } as Child)
        ),
        staff: staffSnap.docs.map(
          (d) => ({ id: d.id, ...d.data() } as StaffProfile)
        ),
        reports: reportsSnap.docs.map(
          (d) => ({ id: d.id, ...d.data() } as GeneratedReport)
        ),
        fetchedAt: Date.now(),
      };

      globalCache = data;
      return data;
    } catch (err) {
      const errorObj = err as Error;
      throw new Error(errorObj.message || "Failed to fetch search data.");
    }
  }, []);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults({
        children: [],
        staff: [],
        reports: [],
        total: 0,
      });
      return;
    }

    let cancelled = false;

    async function runSearch() {
      setLoading(true);
      setError(null);

      try {
        const data = await fetchData();
        if (cancelled) return;

        const searchResults = searchAll(data, debouncedQuery, paletteMode);
        setResults(searchResults);
      } catch {
        if (!cancelled) {
          setError("Search failed. Please try again.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    runSearch();
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, fetchData, paletteMode]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSharedIsOpen((prev) => !prev);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const clearSearch = useCallback(() => {
    setQueryRaw("");
    setDebouncedQuery("");
    setResults({
      children: [],
      staff: [],
      reports: [],
      total: 0,
    });
  }, []);

  const handleSelect = useCallback(
    (href: string, title: string) => {
      saveRecentSearch(query || title);
      setSharedIsOpen(false);
      clearSearch();
    },
    [query, clearSearch]
  );

  const refreshCache = useCallback(() => {
    globalCache = null;
  }, []);

  return {
    query,
    setQuery,
    results,
    loading,
    error,
    isOpen,
    setIsOpen,
    clearSearch,
    handleSelect,
    refreshCache,
  };
}

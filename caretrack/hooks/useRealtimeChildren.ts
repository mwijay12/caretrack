"use client";

import { useState, useEffect } from "react";
import { collection, onSnapshot, query, orderBy, limit } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { COLLECTIONS } from "@/constants";
import { Child } from "@/types";
import { formatDemoChildName } from "@/lib/firebase/children";
import { ChildrenFilterState } from "@/lib/search/searchEngine";
import { useChildrenFilters } from "@/hooks/useChildrenFilters";
import { useAuthContext } from "@/context/AuthContext";

export interface UseRealtimeChildrenReturn {
  allChildren: Child[];
  filteredChildren: Child[];
  loading: boolean;
  initialLoad: boolean;
  error: string | null;
  fromCache: boolean;
  filters: ChildrenFilterState;
  setFilter: <K extends keyof ChildrenFilterState>(
    key: K,
    value: ChildrenFilterState[K]
  ) => void;
  resetFilters: () => void;
  activeFilterCount: number;
}

export function useRealtimeChildren(): UseRealtimeChildrenReturn {
  const { user, isDemo } = useAuthContext();
  const [allChildren, setAllChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [initialLoad, setInitialLoad] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState(false);

  useEffect(() => {
    // Guest preview: serve static sample data, never touch Firestore
    // (demo has no Firebase Auth session, so all real queries would 403).
    if (isDemo) {
      import("@/lib/demo/mockData").then(({ DEMO_MOCK_CHILDREN }) => {
        setAllChildren(DEMO_MOCK_CHILDREN);
        setFromCache(false);
        setError(null);
        setLoading(false);
        setInitialLoad(false);
      });
      return;
    }

    if (!user) {
      setLoading(false);
      setInitialLoad(false);
      return;
    }

    const q = query(
      collection(db, COLLECTIONS.CHILDREN),
      orderBy("admissionDate", "desc"),
      limit(500)
    );

    const unsubscribe = onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snapshot) => {
        const data = snapshot.docs.map((doc) => {
          const raw = doc.data();
          const safeName = formatDemoChildName(raw.name || "");
          const safeFullName = raw.fullName ? formatDemoChildName(raw.fullName) : safeName;
          return {
            id: doc.id,
            ...raw,
            name: safeName,
            fullName: safeFullName,
          };
        }) as Child[];

        setAllChildren(data);
        setFromCache(snapshot.metadata.fromCache);

        if (loading) {
          setLoading(false);
          setInitialLoad(false);
        }
        setError(null);
      },
      (err) => {
        console.error("useRealtimeChildren error:", err);
        setError("Failed to load children. " + err.message);
        setLoading(false);
        setInitialLoad(false);
      }
    );

    return () => unsubscribe();
  }, [user, isDemo]);

  const {
    filters,
    setFilter,
    resetFilters,
    filteredChildren,
    activeFilterCount,
  } = useChildrenFilters(allChildren);

  return {
    allChildren,
    filteredChildren,
    loading,
    initialLoad,
    error,
    fromCache,
    filters,
    setFilter,
    resetFilters,
    activeFilterCount,
  };
}

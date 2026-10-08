"use client";

import {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useAuthContext } from "@/context/AuthContext";
import { Alert, Child, StaffProfile, GeneratedReport } from "@/types";
import { computeAllAlerts } from "@/lib/alerts/alertComputers";
import {
  getLastReadAt,
  markAlertsRead,
  getDismissedIds,
  dismissAlert as dismissAlertHelper,
} from "@/lib/alerts/alertHelpers";
import { COLLECTIONS } from "@/constants";

export interface UseAlertsReturn {
  alerts: Alert[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  markAllRead: () => void;
  dismissAlert: (id: string) => void;
  refresh: () => void;
}

export function useAlerts(): UseAlertsReturn {
  const { user, isManager, isDemo } = useAuthContext();

  const [children, setChildren] = useState<Child[]>([]);
  const [staff, setStaff] = useState<StaffProfile[]>([]);
  const [reports, setReports] = useState<GeneratedReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());
  const [lastReadAt, setLastReadAt] = useState<Date | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    setDismissedIds(getDismissedIds());
    setLastReadAt(getLastReadAt());
  }, []);

  const fetchData = useCallback(async () => {
    if (!user) return;

    // Guest preview: compute alerts from static sample data, never Firestore.
    if (isDemo) {
      try {
        setLoading(true);
        setError(null);
        const { DEMO_MOCK_CHILDREN, DEMO_MOCK_STAFF } = await import("@/lib/demo/mockData");
        setChildren(DEMO_MOCK_CHILDREN);
        setStaff(DEMO_MOCK_STAFF);
        setReports([]);
      } catch {
        setChildren([]);
        setStaff([]);
        setReports([]);
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Fetch children
      const childrenSnap = await getDocs(collection(db, COLLECTIONS.CHILDREN));
      const childrenData = childrenSnap.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() } as Child)
      );
      setChildren(childrenData);

      // Fetch staff (manager only)
      if (isManager) {
        const staffSnap = await getDocs(collection(db, COLLECTIONS.STAFF));
        const staffData = staffSnap.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() } as StaffProfile)
        );
        setStaff(staffData);

        // Fetch recent draft reports
        const reportsSnap = await getDocs(
          query(
            collection(db, COLLECTIONS.GENERATED_REPORTS),
            orderBy("generatedAt", "desc"),
            limit(20)
          )
        );
        const reportsData = reportsSnap.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() } as GeneratedReport)
        );
        setReports(reportsData);
      }
    } catch (err) {
      console.error("useAlerts fetch error:", err);
      setError("Could not load alerts.");
    } finally {
      setLoading(false);
    }
  }, [user, isManager, isDemo, refreshTrigger]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const allAlerts = useMemo<Alert[]>(() => {
    if (loading || !user) return [];

    return computeAllAlerts({
      children,
      staff,
      reports,
      isManager,
    }).filter((alert) => !dismissedIds.has(alert.id));
  }, [children, staff, reports, isManager, loading, user, dismissedIds]);

  const unreadCount = useMemo<number>(() => {
    if (!lastReadAt) return allAlerts.length;
    return allAlerts.length;
  }, [allAlerts, lastReadAt]);

  const markAllRead = useCallback(() => {
    markAlertsRead();
    setLastReadAt(new Date());
  }, []);

  const dismissAlert = useCallback((id: string) => {
    dismissAlertHelper(id);
    setDismissedIds((prev) => new Set(prev).add(id));
  }, []);

  const refresh = useCallback(() => {
    setRefreshTrigger((n) => n + 1);
  }, []);

  return {
    alerts: allAlerts,
    unreadCount,
    loading,
    error,
    markAllRead,
    dismissAlert,
    refresh,
  };
}

"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { getDocs, collection, query, limit } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { COLLECTIONS } from "@/constants";
import { Child, StaffProfile, CenterSettings } from "@/types";
import { getCenterSettings } from "@/lib/firebase/settings";
import { useAuthContext } from "@/context/AuthContext";
import { DEMO_CHILDREN_DATA, DEMO_STAFF_DATA } from "@/lib/firebase/seed";
import { DEMO_MOCK_SETTINGS } from "@/lib/demo/mockData";
import { PDFReportData } from "@/components/reports/pdf-builder/CareTrackReportPDF";
import { format } from "date-fns";

export interface PDFFormState {
  reportTitle: string;
  dateFrom: string;
  dateTo: string;
  preparedBy: string;
  notes: string;
  childrenStatusFilter: "all" | "active" | "discharged";
  includeCenterProfile: boolean;
  includeStats: boolean;
  includeCharts: boolean;
  includeChildren: boolean;
  includeStaff: boolean;
  includeNotes: boolean;
}

export interface UsePDFReportReturn {
  children: Child[];
  staff: StaffProfile[];
  centerSettings: CenterSettings | null;
  loading: boolean;
  error: string | null;

  formState: PDFFormState;
  updateForm: <K extends keyof PDFFormState>(
    key: K,
    value: PDFFormState[K]
  ) => void;

  pdfData: PDFReportData;
  refresh: () => void;
}

export function usePDFReport(): UsePDFReportReturn {
  const { user, profile, isDemo, loading: authLoading } = useAuthContext();

  const [children, setChildren] = useState<Child[]>(() => {
    return DEMO_CHILDREN_DATA.map((c, i) => ({ id: `demo-child-${i}`, ...c })) as unknown as Child[];
  });
  const [staff, setStaff] = useState<StaffProfile[]>(() => {
    return DEMO_STAFF_DATA.map((s, i) => ({ id: `demo-staff-${i}`, ...s })) as unknown as StaffProfile[];
  });
  const [centerSettings, setCenterSettings] = useState<CenterSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const today = format(new Date(), "yyyy-MM-dd");
  const firstOfMonth = format(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    "yyyy-MM-dd"
  );

  const [formState, setFormState] = useState<PDFFormState>({
    reportTitle: `Monthly Progress Report — ${format(new Date(), "MMMM yyyy")}`,
    dateFrom: firstOfMonth,
    dateTo: today,
    preparedBy: profile?.name || user?.displayName || user?.email || "David Mwijay (Senior Social Worker)",
    notes: "Children are progressing well in academic attendance at Sunray School and resident health clinics. Annual Jerusalem Marathon Season 5 community preparations are underway.",
    childrenStatusFilter: "all",
    includeCenterProfile: true,
    includeStats: true,
    includeCharts: true,
    includeChildren: true,
    includeStaff: true,
    includeNotes: true,
  });

  useEffect(() => {
    if (profile?.name || user?.displayName || user?.email) {
      setFormState((prev) => ({
        ...prev,
        preparedBy:
          prev.preparedBy || profile?.name || user?.displayName || user?.email || "David Mwijay (Senior Social Worker)",
      }));
    }
  }, [user, profile]);

  const fetchData = useCallback(async () => {
    if (isDemo) {
      setChildren(DEMO_CHILDREN_DATA.map((c, i) => ({ id: `demo-child-${i}`, ...c })) as unknown as Child[]);
      setStaff(DEMO_STAFF_DATA.map((s, i) => ({ id: `demo-staff-${i}`, ...s })) as unknown as StaffProfile[]);
      setCenterSettings(DEMO_MOCK_SETTINGS);
      setError(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const [childrenSnap, staffSnap, settingsData] = await Promise.all([
        getDocs(query(collection(db, COLLECTIONS.CHILDREN), limit(100))),
        getDocs(query(collection(db, COLLECTIONS.STAFF), limit(50))),
        getCenterSettings(),
      ]);

      const liveChildren = childrenSnap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Child[];

      const liveStaff = staffSnap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as StaffProfile[];

      // If Firestore is empty, use the rich 54 children & 12 staff demo dataset
      const effectiveChildren =
        liveChildren.length > 0
          ? liveChildren
          : (DEMO_CHILDREN_DATA.map((c, i) => ({ id: `demo-child-${i}`, ...c })) as unknown as Child[]);

      const effectiveStaff =
        liveStaff.length > 0
          ? liveStaff
          : (DEMO_STAFF_DATA.map((s, i) => ({ id: `demo-staff-${i}`, ...s })) as unknown as StaffProfile[]);

      setChildren(effectiveChildren);
      setStaff(effectiveStaff);
      setCenterSettings(settingsData);
    } catch (err: unknown) {
      const errorObj = err as Error;
      console.error("usePDFReport fetch error:", errorObj);
      // Fallback to rich dataset on network error
      setChildren(DEMO_CHILDREN_DATA.map((c, i) => ({ id: `demo-child-${i}`, ...c })) as unknown as Child[]);
      setStaff(DEMO_STAFF_DATA.map((s, i) => ({ id: `demo-staff-${i}`, ...s })) as unknown as StaffProfile[]);
    } finally {
      setLoading(false);
    }
  }, [isDemo]);

  useEffect(() => {
    if (authLoading) return;
    fetchData();
  }, [authLoading, fetchData, refreshTrigger]);

  const refresh = useCallback(() => {
    setRefreshTrigger((n) => n + 1);
  }, []);

  const updateForm = useCallback(
    <K extends keyof PDFFormState>(key: K, value: PDFFormState[K]) => {
      setFormState((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const pdfData = useMemo<PDFReportData>(() => {
    return {
      reportTitle: formState.reportTitle,
      dateFrom: formState.dateFrom,
      dateTo: formState.dateTo,
      preparedBy: formState.preparedBy,
      notes: formState.notes,
      childrenStatusFilter: formState.childrenStatusFilter,
      includeCenterProfile: formState.includeCenterProfile,
      includeStats: formState.includeStats,
      includeCharts: formState.includeCharts,
      includeChildren: formState.includeChildren,
      includeStaff: formState.includeStaff,
      includeNotes: formState.includeNotes,
      children,
      staff,
      centerSettings,
    };
  }, [formState, children, staff, centerSettings]);

  return {
    children,
    staff,
    centerSettings,
    loading,
    error,
    formState,
    updateForm,
    pdfData,
    refresh,
  };
}

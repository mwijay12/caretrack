"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { COLLECTIONS, LAST_EXPORT_KEYS, ExportType, ExportFormat } from "@/constants";
import { Child, StaffProfile, GeneratedReport } from "@/types";
import {
  getFieldsForType,
  getDefaultSelectedKeys,
  ExportField,
} from "@/lib/export/exportFields";
import {
  transformChild,
  transformStaff,
  transformReport,
  buildHeaderRow,
  ExportRow,
} from "@/lib/export/exportTransformers";
import { exportToCSV } from "@/lib/export/csvExporter";
import { exportToXLSX } from "@/lib/export/xlsxExporter";
import { downloadCenterDossier } from "@/lib/export/centerDocumentExporter";
import { getCenterSettings } from "@/lib/firebase/settings";
import { format } from "date-fns";
import { useAuthContext } from "@/context/AuthContext";
import { logAction } from "@/lib/audit/logger";

export interface UseDataExportReturn {
  rawData: Child[] | StaffProfile[] | GeneratedReport[];
  rows: ExportRow[];
  loading: boolean;
  error: string | null;

  fields: ExportField[];
  selectedKeys: string[];
  toggleField: (key: string) => void;
  selectAll: () => void;
  deselectAll: () => void;

  format: ExportFormat;
  setFormat: (f: ExportFormat) => void;

  exporting: boolean;
  exportNow: () => Promise<void>;

  lastExported: string | null;
  recordCount: number;
  refresh: () => void;
}

export function useDataExport(type: ExportType): UseDataExportReturn {
  const { user, role, profile } = useAuthContext();

  const [rawData, setRawData] = useState<
    Child[] | StaffProfile[] | GeneratedReport[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedKeys, setSelectedKeys] = useState<string[]>(
    getDefaultSelectedKeys(type)
  );
  const [exportFormat, setExportFormat] = useState<ExportFormat>("csv");
  const [exporting, setExporting] = useState(false);
  const [lastExported, setLastExported] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // ── Load last export time from localStorage ───────────────────────────────
  useEffect(() => {
    try {
      const key = LAST_EXPORT_KEYS[type];
      const stored = localStorage.getItem(key);
      setLastExported(stored);
    } catch {}
  }, [type]);

  // ── Fetch data from Firestore ─────────────────────────────────────────────
  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        let collectionName: string;
        switch (type) {
          case "children":
            collectionName = COLLECTIONS.CHILDREN;
            break;
          case "staff":
            collectionName = COLLECTIONS.STAFF;
            break;
          case "reports":
            collectionName = COLLECTIONS.GENERATED_REPORTS;
            break;
        }

        const snap = await getDocs(collection(db, collectionName));
        const data = snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setRawData(data as unknown as Child[] | StaffProfile[] | GeneratedReport[]);
      } catch (err) {
        const errorObj = err as Error;
        setError(errorObj.message || "Failed to load data.");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [type, refreshTrigger]);

  // ── Compute export rows ───────────────────────────────────────────────────
  const rows = useMemo<ExportRow[]>(() => {
    if (!rawData.length || !selectedKeys.length) return [];

    switch (type) {
      case "children":
        return (rawData as Child[]).map((c) => transformChild(c, selectedKeys));
      case "staff":
        return (rawData as StaffProfile[]).map((m) => transformStaff(m, selectedKeys));
      case "reports":
        return (rawData as GeneratedReport[]).map((r) =>
          transformReport(r, selectedKeys)
        );
      default:
        return [];
    }
  }, [rawData, selectedKeys, type]);

  // ── Field management ──────────────────────────────────────────────────────
  const fields = getFieldsForType(type);

  const toggleField = useCallback((key: string) => {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }, []);

  const selectAll = useCallback(() => {
    setSelectedKeys(fields.map((f) => f.key));
  }, [fields]);

  const deselectAll = useCallback(() => {
    // Always keep at least one field selected
    setSelectedKeys([fields[0].key]);
  }, [fields]);

  // ── Export now ────────────────────────────────────────────────────────────
  const exportNow = useCallback(async () => {
    if (!rows.length || !selectedKeys.length) return;

    setExporting(true);
    try {
      const headers = buildHeaderRow(selectedKeys, fields);
      const dateStr = format(new Date(), "yyyy-MM-dd");
      const fileName = `caretrack_${type}_${dateStr}`;
      const sheetName = type.charAt(0).toUpperCase() + type.slice(1);

      if (exportFormat === "csv") {
        exportToCSV(headers, rows, selectedKeys, fileName);
      } else if (exportFormat === "xlsx") {
        exportToXLSX(headers, rows, selectedKeys, fileName, sheetName);
      } else {
        const centerSettings = await getCenterSettings();
        await downloadCenterDossier({
          settings: centerSettings,
          children: type === "children" ? (rawData as Child[]) : undefined,
          staff: type === "staff" ? (rawData as StaffProfile[]) : undefined,
          generatedBy: profile?.name || user?.email || "Manager",
        }, fileName);
      }

      // Save last export time
      const now = new Date().toISOString();
      const key = LAST_EXPORT_KEYS[type];
      localStorage.setItem(key, now);
      setLastExported(now);

      // Log to audit
      if (user) {
        logAction({
          action: "reports.export",
          actorId: user.uid,
          actorName: profile?.name || user.displayName || user.email || "Unknown",
          actorRole: role || "manager",
          description: `Exported ${rows.length} ${type} records as ${exportFormat.toUpperCase()}`,
          metadata: {
            exportType: type,
            exportFormat,
            recordCount: rows.length,
            fieldCount: selectedKeys.length,
          },
        });
      }
    } catch (err) {
      const errorObj = err as Error;
      setError(errorObj.message || "Export failed.");
    } finally {
      setExporting(false);
    }
  }, [rows, selectedKeys, fields, exportFormat, type, user, role, profile]);

  const refresh = useCallback(() => {
    setRefreshTrigger((n) => n + 1);
  }, []);

  return {
    rawData,
    rows,
    loading,
    error,
    fields,
    selectedKeys,
    toggleField,
    selectAll,
    deselectAll,
    format: exportFormat,
    setFormat: setExportFormat,
    exporting,
    exportNow,
    lastExported,
    recordCount: rawData.length,
    refresh,
  };
}

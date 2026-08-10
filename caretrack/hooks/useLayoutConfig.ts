"use client";

import { useState, useEffect, useCallback } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import {
  PDFLayoutConfig,
  DEFAULT_LAYOUT_CONFIG,
  ThemeName,
  applyThemePreset,
} from "@/lib/pdf/layoutConfig";
import { useAuthContext } from "@/context/AuthContext";
import { toast } from "sonner";

const SETTINGS_COLLECTION = "settings";
const LAYOUT_DOC_ID = "pdfLayout";

export interface UseLayoutConfigReturn {
  config: PDFLayoutConfig;
  loading: boolean;
  saving: boolean;
  updateConfig: (updates: Partial<PDFLayoutConfig>) => void;
  applyTheme: (theme: ThemeName) => void;
  saveConfig: () => Promise<void>;
  resetToDefault: () => void;
}

export function useLayoutConfig(): UseLayoutConfigReturn {
  const { user } = useAuthContext();
  const [config, setConfig] = useState<PDFLayoutConfig>(DEFAULT_LAYOUT_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const docRef = doc(db, SETTINGS_COLLECTION, LAYOUT_DOC_ID);
        const snap = await getDoc(docRef);

        if (!cancelled) {
          if (snap.exists()) {
            setConfig({
              ...DEFAULT_LAYOUT_CONFIG,
              ...snap.data(),
            } as PDFLayoutConfig);
          } else {
            setConfig(DEFAULT_LAYOUT_CONFIG);
          }
        }
      } catch (err) {
        console.warn("Failed to load PDF layout config:", err);
        if (!cancelled) {
          setConfig(DEFAULT_LAYOUT_CONFIG);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const updateConfig = useCallback((updates: Partial<PDFLayoutConfig>) => {
    setConfig((prev) => ({ ...prev, ...updates }));
  }, []);

  const applyTheme = useCallback((theme: ThemeName) => {
    setConfig((prev) => applyThemePreset(prev, theme));
  }, []);

  const saveConfig = useCallback(async () => {
    if (!user) return;

    setSaving(true);
    try {
      const docRef = doc(db, SETTINGS_COLLECTION, LAYOUT_DOC_ID);
      await setDoc(
        docRef,
        {
          ...config,
          updatedAt: new Date().toISOString(),
          updatedBy: user.uid,
        },
        { merge: true }
      );
      toast.success("PDF Layout configuration saved!");
    } catch (err: unknown) {
      const errorObj = err as Error;
      toast.error("Failed to save layout: " + errorObj.message);
    } finally {
      setSaving(false);
    }
  }, [config, user]);

  const resetToDefault = useCallback(() => {
    setConfig(DEFAULT_LAYOUT_CONFIG);
    toast.info("Layout reset to default.");
  }, []);

  return {
    config,
    loading,
    saving,
    updateConfig,
    applyTheme,
    saveConfig,
    resetToDefault,
  };
}

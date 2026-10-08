"use client";

import { useState, useEffect, useCallback } from "react";
import {
  getCenterSettings,
  saveCenterSettings,
  uploadCenterLogo,
  subscribeCenterSettings,
  applyCenterPreset,
} from "@/lib/firebase/settings";
import { CenterSettings } from "@/types";
import { useAuthContext } from "@/context/AuthContext";

export interface UseCenterSettingsReturn {
  settings: CenterSettings | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
  save: (data: Partial<CenterSettings>) => Promise<boolean>;
  uploadLogo: (file: File) => Promise<boolean>;
  switchPreset: (presetId: string) => Promise<boolean>;
  refresh: () => void;
}

export function useCenterSettings(): UseCenterSettingsReturn {
  const { user, isDemo } = useAuthContext();
  const [settings, setSettings] = useState<CenterSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    // Guest preview: static sample center profile, no Firestore.
    if (isDemo) {
      let cancelled = false;
      import("@/lib/demo/mockData").then(({ DEMO_MOCK_SETTINGS }) => {
        if (cancelled) return;
        setSettings(DEMO_MOCK_SETTINGS);
        setLoading(false);
        setError(null);
      });
      return () => {
        cancelled = true;
      };
    }

    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe = subscribeCenterSettings(
      (data) => {
        setSettings(data);
        setLoading(false);
      },
      (err) => {
        setError(err.message || "Failed to load settings.");
        setLoading(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [user, isDemo, refreshTrigger]);

  const save = useCallback(
    async (data: Partial<CenterSettings>): Promise<boolean> => {
      // Guest preview is read-only — never write to Firestore.
      if (isDemo) {
        const { blockDemoAction } = await import("@/lib/demo/guard");
        blockDemoAction(true);
        return false;
      }
      if (!user) return false;
      try {
        setSaving(true);
        setError(null);
        await saveCenterSettings(data, user.uid);
        setSettings((prev) => (prev ? { ...prev, ...data } : null));
        return true;
      } catch (err) {
        const errorObj = err as Error;
        setError(errorObj.message || "Failed to save settings.");
        return false;
      } finally {
        setSaving(false);
      }
    },
    [user, isDemo]
  );

  const uploadLogo = useCallback(
    async (file: File): Promise<boolean> => {
      if (isDemo) {
        const { blockDemoAction } = await import("@/lib/demo/guard");
        blockDemoAction(true);
        return false;
      }
      if (!user) return false;
      try {
        setSaving(true);
        setError(null);
        const result = await uploadCenterLogo(
          file,
          settings?.logoStoragePath
        );
        await saveCenterSettings(
          {
            logoURL: result.logoURL,
            logoStoragePath: result.logoStoragePath,
          },
          user.uid
        );
        setSettings((prev) =>
          prev
            ? {
                ...prev,
                logoURL: result.logoURL,
                logoStoragePath: result.logoStoragePath,
              }
            : null
        );
        return true;
      } catch (err) {
        const errorObj = err as Error;
        setError(errorObj.message || "Failed to upload logo.");
        return false;
      } finally {
        setSaving(false);
      }
    },
    [user, isDemo, settings?.logoStoragePath]
  );

  const switchPreset = useCallback(
    async (presetId: string): Promise<boolean> => {
      if (isDemo) {
        const { blockDemoAction } = await import("@/lib/demo/guard");
        blockDemoAction(true);
        return false;
      }
      if (!user) return false;
      try {
        setSaving(true);
        setError(null);
        const newSettings = await applyCenterPreset(presetId, user.uid);
        setSettings(newSettings);
        return true;
      } catch (err) {
        const errorObj = err as Error;
        setError(errorObj.message || "Failed to switch center preset.");
        return false;
      } finally {
        setSaving(false);
      }
    },
    [user, isDemo]
  );

  const refresh = useCallback(() => {
    setRefreshTrigger((n) => n + 1);
  }, []);

  return {
    settings,
    loading,
    saving,
    error,
    save,
    uploadLogo,
    switchPreset,
    refresh,
  };
}

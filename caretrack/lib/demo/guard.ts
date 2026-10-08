"use client";

import { toast } from "sonner";
import { DEMO_BLOCK_MESSAGE } from "./config";

/**
 * Central guard for guest preview.
 * Returns true when the action must be blocked.
 */
export function blockDemoAction(isDemo: boolean, customMessage?: string): boolean {
  if (!isDemo) return false;
  toast.error(customMessage || DEMO_BLOCK_MESSAGE, { duration: 4000 });
  return true;
}

/** LocalStorage check usable outside React (e.g. seed/wipe guards). */
export function isDemoModeActive(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem("caretrack_demo_mode") === "true";
  } catch {
    return false;
  }
}

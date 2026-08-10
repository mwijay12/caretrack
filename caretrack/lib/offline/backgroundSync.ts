const SYNC_TAG = "caretrack-offline-sync";

export async function registerBackgroundSync(): Promise<void> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    if ("sync" in registration) {
      await (registration as unknown as { sync: { register: (tag: string) => Promise<void> } }).sync.register(SYNC_TAG);
      console.log("[BackgroundSync] Registered sync tag:", SYNC_TAG);
    }
  } catch (error) {
    console.warn("[BackgroundSync] Registration skipped:", error);
  }
}

export function isBackgroundSyncSupported(): boolean {
  if (typeof window === "undefined") return false;
  return "serviceWorker" in navigator && "SyncManager" in window;
}

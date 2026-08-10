"use client";

import { useState, useEffect } from "react";
import { Monitor, Smartphone, Download, X, Share } from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/constants";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export default function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    // Check if app is already running as PWA / Standalone mode
    const isAppStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    if (isAppStandalone) {
      setIsStandalone(true);
      return;
    }

    // Check if dismissed recently in localStorage
    const lastDismissed = localStorage.getItem("caretrack_pwa_install_dismissed");
    if (lastDismissed) {
      const dismissedTime = parseInt(lastDismissed, 10);
      // Hide for 3 days after dismissal
      if (Date.now() - dismissedTime < 3 * 24 * 60 * 60 * 1000) {
        return;
      }
    }

    // Detect iOS
    const ua = window.navigator.userAgent;
    const isAppleIOS = /iPad|iPhone|iPod/.test(ua) && !(window as unknown as { MSStream?: unknown }).MSStream;
    setIsIOS(isAppleIOS);

    if (isAppleIOS) {
      setDismissed(false);
    }

    // Listen for beforeinstallprompt event (Chrome, Edge, Opera, Android)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setDismissed(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === "accepted") {
      setDeferredPrompt(null);
      setDismissed(true);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem("caretrack_pwa_install_dismissed", Date.now().toString());
  };

  if (isStandalone || dismissed) return null;

  // Render for Chrome / Edge / Desktop / Android
  if (deferredPrompt) {
    return (
      <div
        className={cn(
          "fixed bottom-4 right-4 z-50 max-w-sm w-full mx-4 sm:mx-0",
          "bg-white dark:bg-gray-900 border border-brand-200 dark:border-gray-800",
          "rounded-2xl shadow-2xl p-4 sm:p-5 text-gray-800 dark:text-gray-100",
          "animate-in slide-in-from-bottom-5 duration-300 backdrop-blur-md"
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center text-white shrink-0 shadow-md">
              <Monitor className="w-5 h-5 hidden sm:block" />
              <Smartphone className="w-5 h-5 sm:hidden" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900 dark:text-white leading-tight">
                Install {APP_NAME} Desktop App
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Install on your PC or mobile device for quick offline access and better performance.
              </p>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Dismiss install prompt"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            onClick={handleDismiss}
            className="px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            Not now
          </button>
          <button
            onClick={handleInstallClick}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-lg shadow-sm flex items-center gap-1.5 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Download className="w-3.5 h-3.5" />
            Install App
          </button>
        </div>
      </div>
    );
  }

  // Render for iOS Safari
  if (isIOS) {
    return (
      <div
        className={cn(
          "fixed bottom-4 left-4 right-4 z-50 max-w-md mx-auto",
          "bg-white dark:bg-gray-900 border border-brand-200 dark:border-gray-800",
          "rounded-2xl shadow-2xl p-4 text-gray-800 dark:text-gray-100",
          "animate-in slide-in-from-bottom-5 duration-300"
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-white shrink-0 shadow-md">
              <Share className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-gray-900 dark:text-white leading-tight">
                Add {APP_NAME} to Home Screen
              </h3>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                Tap <Share className="w-3 h-3 inline mx-0.5 text-brand-600" /> then select <strong>&quot;Add to Home Screen&quot;</strong> for offline app access.
              </p>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="p-1 text-gray-400 hover:text-gray-600 rounded-lg"
            aria-label="Dismiss iOS install banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return null;
}

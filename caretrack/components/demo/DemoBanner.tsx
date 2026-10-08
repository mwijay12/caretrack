"use client";

import { useRouter } from "next/navigation";
import { Eye, LogOut } from "lucide-react";
import { useAuthContext } from "@/context/AuthContext";
import { ROUTES } from "@/constants";

/**
 * Shown on every dashboard page while guest preview is active.
 * Makes read-only state obvious and offers a clean exit.
 */
export default function DemoBanner() {
  const router = useRouter();
  const { isDemo, exitDemoMode } = useAuthContext();

  if (!isDemo) return null;

  const handleExit = () => {
    exitDemoMode();
    router.replace(ROUTES.LOGIN);
  };

  return (
    <div className="mb-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="p-2 bg-emerald-600 text-white rounded-lg shrink-0">
          <Eye className="w-4 h-4" />
        </div>
        <div>
          <p className="text-sm font-bold text-emerald-900">
            Guest Preview — Read Only
          </p>
          <p className="text-xs text-emerald-800 mt-0.5">
            Unaona sampuli za mfumo. Data ni za mfano, si watoto halisi.
            Kuongeza, kuhariri au kufuta kumefungwa.
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={handleExit}
        className="flex items-center justify-center gap-2 px-4 py-2 bg-white hover:bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
      >
        <LogOut className="w-3.5 h-3.5" />
        Toka Preview
      </button>
    </div>
  );
}

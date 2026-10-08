"use client";

import { useEffect, Suspense } from "react";
import { useRouter } from "next/navigation";
import { Eye } from "lucide-react";
import { useAuthContext } from "@/context/AuthContext";
import { DEMO_ENABLED } from "@/lib/demo/config";
import { ROUTES } from "@/constants";

function PreviewContent() {
  const router = useRouter();
  const { isAuthenticated, loading, enterDemoMode } = useAuthContext();

  useEffect(() => {
    if (loading) return;
    if (!DEMO_ENABLED) {
      router.replace(ROUTES.LOGIN);
      return;
    }
    if (!isAuthenticated) {
      enterDemoMode("viewer");
    }
    router.replace(ROUTES.DASHBOARD);
  }, [loading, isAuthenticated, enterDemoMode, router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-emerald-50 px-6 text-center">
      <div className="w-14 h-14 rounded-2xl bg-emerald-600 flex items-center justify-center shadow-lg">
        <Eye className="w-7 h-7 text-white" />
      </div>
      <div>
        <h1 className="text-xl font-bold text-emerald-950">Inafungua Guest Preview…</h1>
        <p className="text-sm text-emerald-800 mt-1">
          Unaelekezwa kwenye sampuli ya read-only. Hakuna data halisi inayoshirikiwa.
        </p>
      </div>
      <div className="w-8 h-8 rounded-full border-2 border-emerald-300 border-t-emerald-700 animate-spin" />
    </div>
  );
}

export default function PreviewPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-emerald-50">
          <div className="w-8 h-8 rounded-full border-2 border-emerald-300 border-t-emerald-700 animate-spin" />
        </div>
      }
    >
      <PreviewContent />
    </Suspense>
  );
}

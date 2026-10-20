"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthContext } from "@/context/AuthContext";
import { getOnboardingState } from "@/lib/firebase/onboarding";

interface OnboardingGuardProps {
  children: React.ReactNode;
}

export default function OnboardingGuard({ children }: OnboardingGuardProps) {
  const { user, isManager, isDemo, loading: authLoading } = useAuthContext();
  const router = useRouter();
  const pathname = usePathname();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (authLoading) return;

    if (!user || !isManager || isDemo) {
      setChecked(true);
      return;
    }

    if (pathname.startsWith("/onboarding")) {
      setChecked(true);
      return;
    }

    async function checkOnboarding() {
      try {
        const state = await getOnboardingState();

        if (!state || !state.completed) {
          router.replace("/onboarding");
        } else {
          setChecked(true);
        }
      } catch (err) {
        console.warn("Onboarding check failed:", err);
        setChecked(true);
      }
    }

    checkOnboarding();
  }, [user, isManager, isDemo, authLoading, router, pathname]);

  if (!checked && !authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-brand-600 flex items-center justify-center shadow-md">
            <span className="text-white font-black text-xl">C</span>
          </div>
          <p className="text-xs text-muted-foreground font-semibold">
            Loading CareTrack...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

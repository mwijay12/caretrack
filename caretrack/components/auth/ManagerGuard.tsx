"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/context/AuthContext";
import LoadingScreen from "./LoadingScreen";
import AccessDenied from "@/components/shared/AccessDenied";
import { ROUTES } from "@/constants";
import { demoUpgradeMessage } from "@/lib/auth/roles";

interface ManagerGuardProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
}

export default function ManagerGuard({
  children,
  title,
  description,
}: ManagerGuardProps) {
  const { isManager, isAuthenticated, isDemo, loading } =
    useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace(ROUTES.LOGIN);
    }
  }, [isAuthenticated, loading, router]);

  // Show loading while auth resolves
  if (loading) {
    return (
      <LoadingScreen message="Checking permissions..." />
    );
  }

  // Not authenticated — redirect handled by useEffect
  if (!isAuthenticated) {
    return (
      <LoadingScreen message="Redirecting to login..." />
    );
  }

  // Demo preview may render a manager-like UI, but manager-only
  // pages and writes remain locked for every demo/evaluator session.
  if (isDemo) {
    return (
      <AccessDenied
        title="Demo Mode — Manager Tools Locked"
        description={demoUpgradeMessage()}
      />
    );
  }

  // Authenticated but not a manager — show access denied
  if (!isManager) {
    return (
      <AccessDenied
        title={title || "Manager Access Required"}
        description={
          description ||
          "This section is restricted to managers only. Contact your manager if you need access to this feature."
        }
      />
    );
  }

  return <>{children}</>;
}

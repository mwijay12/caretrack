"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/context/AuthContext";
import LoadingScreen from "./LoadingScreen";
import { ROUTES } from "@/constants";

interface AuthGuardProps {
  children: React.ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const { isAuthenticated, loading } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace(ROUTES.LOGIN);
    }
  }, [isAuthenticated, loading, router]);

  // Show loading screen while Firebase resolves auth state
  if (loading) {
    return <LoadingScreen message="Authenticating..." />;
  }

  // Not authenticated — show nothing while redirecting
  if (!isAuthenticated) {
    return <LoadingScreen message="Redirecting to login..." />;
  }

  // Authenticated — render children
  return <>{children}</>;
}

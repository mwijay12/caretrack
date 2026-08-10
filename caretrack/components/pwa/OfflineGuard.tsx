"use client";

import React from "react";
import { WifiOff, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { cn } from "@/lib/utils";

interface OfflineGuardProps {
  children: React.ReactNode;
  softMode?: boolean;
  className?: string;
  actionLabel?: string;
}

export default function OfflineGuard({
  children,
  softMode = false,
  className,
  actionLabel = "perform this action",
}: OfflineGuardProps) {
  const { isOnline } = useNetworkStatus();

  if (isOnline) {
    return <>{children}</>;
  }

  // Soft mode — show children but add warning overlay/banner below
  if (softMode) {
    return (
      <div className={cn("relative", className)}>
        {children}
        <div className="mt-4 flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-800">
          <WifiOff className="w-4 h-4 text-amber-600 shrink-0" />
          <p className="text-xs">
            You&apos;re offline. Reconnect to the internet to {actionLabel}.
          </p>
        </div>
      </div>
    );
  }

  // Hard mode — replace content with offline state message
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-12 text-center",
        className
      )}
    >
      <div className="w-14 h-14 rounded-2xl bg-amber-100 border-2 border-amber-200 flex items-center justify-center mb-4">
        <WifiOff className="w-7 h-7 text-amber-600" />
      </div>
      <h3 className="text-sm font-bold text-gray-900 mb-1">
        No Internet Connection
      </h3>
      <p className="text-xs text-muted-foreground max-w-xs mb-5 leading-relaxed">
        You need an active connection to {actionLabel}. Previously loaded data remains viewable.
      </p>
      <Button
        size="sm"
        onClick={() => window.location.reload()}
        variant="outline"
        className="text-xs h-9 gap-2 font-semibold"
      >
        <RefreshCw className="w-3.5 h-3.5" />
        Try Reconnecting
      </Button>
    </div>
  );
}

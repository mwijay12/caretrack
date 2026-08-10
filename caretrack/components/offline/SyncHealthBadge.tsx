"use client";

import Link from "next/link";
import {
  AlertTriangle,
  XCircle,
  Loader2,
} from "lucide-react";
import { useOfflineQueue } from "@/hooks/useOfflineQueue";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";

export default function SyncHealthBadge() {
  const { counts, syncing } = useOfflineQueue();

  if (
    counts.pending === 0 &&
    counts.failed === 0 &&
    counts.conflict === 0 &&
    counts.processing === 0 &&
    !syncing
  ) {
    return null;
  }

  const hasProblems = counts.failed > 0 || counts.conflict > 0;
  const totalIssues = counts.failed + counts.conflict;
  const totalPending = counts.pending + counts.processing;

  return (
    <Link
      href={ROUTES.SYNC}
      title="View offline sync status"
      className={cn(
        "flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-semibold",
        "transition-colors duration-150 border select-none",
        hasProblems
          ? "bg-red-50 text-red-700 border-red-200 hover:bg-red-100"
          : syncing
          ? "bg-blue-50 text-blue-700 border-blue-200"
          : "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
      )}
    >
      {syncing ? (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      ) : hasProblems ? (
        <XCircle className="w-3 h-3 text-red-600" />
      ) : (
        <AlertTriangle className="w-3 h-3 text-amber-600" />
      )}

      <span className="text-[10px]">
        {syncing
          ? "Syncing"
          : hasProblems
          ? `${totalIssues} sync issue${totalIssues === 1 ? "" : "s"}`
          : `${totalPending} pending`}
      </span>
    </Link>
  );
}

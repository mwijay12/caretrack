"use client";

import { useState } from "react";
import { History, ChevronDown, ChevronUp, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import NarrativeCard from "./NarrativeCard";
import { AISummary } from "@/lib/firebase/aiSummaries";

interface NarrativeHistoryProps {
  history: AISummary[];
  loading: boolean;
  error: string | null;
  isManager: boolean;
  deleting: string | null;
  onDelete: (id: string) => Promise<void>;
}

export default function NarrativeHistory({
  history,
  loading,
  error,
  isManager,
  deleting,
  onDelete,
}: NarrativeHistoryProps) {
  const [expanded, setExpanded] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    try {
      await onDelete(deletingId);
      toast.success("Summary deleted.");
    } catch {
      toast.error("Failed to delete summary.");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-5 w-40" />
        {[1, 2].map((i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
    );
  }

  if (history.length === 0) return null;

  return (
    <div className="space-y-3">
      <button
        onClick={() => setExpanded((e) => !e)}
        className="w-full flex items-center justify-between group py-1"
      >
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-bold text-gray-800">
            Saved Summaries History
          </span>
          <Badge
            variant="outline"
            className="text-[10px] bg-gray-100 text-gray-600 border-gray-200"
          >
            {history.length}
          </Badge>
        </div>
        <span className="text-xs text-muted-foreground">
          {expanded ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </span>
      </button>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
          <p className="text-xs text-red-700">{error}</p>
        </div>
      )}

      {expanded && (
        <div className="space-y-3">
          {history.map((summary) => (
            <NarrativeCard
              key={summary.id}
              summary={summary}
              isManager={isManager}
              isDeleting={deleting === summary.id}
              onDelete={setDeletingId}
            />
          ))}
        </div>
      )}

      <AlertDialog open={!!deletingId} onOpenChange={(o) => !o && setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base font-bold">
              Delete AI Progress Summary?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-muted-foreground">
              This action will permanently delete this AI progress note from the child&apos;s record history.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="text-xs h-9">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700 text-white text-xs h-9"
            >
              Delete Summary
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

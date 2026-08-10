"use client";

import { useState } from "react";
import { RefreshCw, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { QueuedOperation } from "@/lib/offline/queuedOperations";
import { updateOperationStatus } from "@/lib/offline/queue";
import { cn } from "@/lib/utils";

interface RetryButtonProps {
  operation: QueuedOperation;
  onRetried: () => void;
  disabled?: boolean;
}

export default function RetryButton({
  operation,
  onRetried,
  disabled,
}: RetryButtonProps) {
  const [retrying, setRetrying] = useState(false);

  const handleRetry = async () => {
    setRetrying(true);
    try {
      await updateOperationStatus(operation.id, {
        status: "pending",
        errorMessage: undefined,
        lastAttemptAt: undefined,
      });

      toast.info(`${operation.entityName} re-queued for sync.`);
      onRetried();
    } catch (err: unknown) {
      const errorObj = err as Error;
      toast.error("Failed to retry: " + errorObj.message);
    } finally {
      setRetrying(false);
    }
  };

  return (
    <button
      onClick={handleRetry}
      disabled={disabled || retrying}
      className={cn(
        "flex items-center gap-1 text-[10px] font-semibold",
        "px-2 py-0.5 rounded border",
        "border-brand-200 text-brand-600 bg-brand-50",
        "hover:bg-brand-100 transition-colors",
        "disabled:opacity-50 disabled:cursor-not-allowed"
      )}
    >
      {retrying ? (
        <Loader2 className="w-2.5 h-2.5 animate-spin" />
      ) : (
        <RefreshCw className="w-2.5 h-2.5" />
      )}
      {retrying ? "Retrying..." : "Retry"}
    </button>
  );
}

"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { enqueueOperation } from "@/lib/offline/queue";
import { registerBackgroundSync } from "@/lib/offline/backgroundSync";
import { OperationType } from "@/lib/offline/queuedOperations";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { useAuthContext } from "@/context/AuthContext";

export interface OfflineWriteOptions {
  type: OperationType;
  collectionPath: string;
  documentId?: string;
  data: Record<string, unknown>;
  entityName: string;
}

export interface UseOfflineWriteReturn {
  executeWrite: <T>(
    onlineAction: () => Promise<T>,
    offlineOptions: OfflineWriteOptions
  ) => Promise<
    | { success: true; result: T; queued: false }
    | { success: true; result: null; queued: true }
    | { success: false; error: string; queued: false }
  >;
  isOnline: boolean;
}

export function useOfflineWrite(): UseOfflineWriteReturn {
  const { isOnline } = useNetworkStatus();
  const { user } = useAuthContext();

  const executeWrite = useCallback(
    async <T>(
      onlineAction: () => Promise<T>,
      offlineOptions: OfflineWriteOptions
    ): Promise<
      | { success: true; result: T; queued: false }
      | { success: true; result: null; queued: true }
      | { success: false; error: string; queued: false }
    > => {
      if (isOnline) {
        try {
          const result = await onlineAction();
          return { success: true, result, queued: false };
        } catch (err: unknown) {
          const errorObj = err as Error;
          return {
            success: false,
            error: errorObj.message || "Operation failed.",
            queued: false,
          };
        }
      } else {
        try {
          await enqueueOperation({
            type: offlineOptions.type,
            collectionPath: offlineOptions.collectionPath,
            documentId: offlineOptions.documentId,
            data: offlineOptions.data,
            queuedAt: new Date().toISOString(),
            queuedBy: user?.uid || "unknown",
            entityName: offlineOptions.entityName,
          });

          await registerBackgroundSync();

          toast.warning(
            `💾 ${offlineOptions.entityName} saved offline. Will sync when network returns.`,
            {
              duration: 6000,
              id: `queued_${offlineOptions.type}_${offlineOptions.entityName}`,
            }
          );

          return {
            success: true,
            result: null,
            queued: true,
          };
        } catch (queueErr: unknown) {
          const errorObj = queueErr as Error;
          console.error("Failed to queue operation:", errorObj);
          return {
            success: false,
            error: "Failed to save offline. Please try again.",
            queued: false,
          };
        }
      }
    },
    [isOnline, user]
  );

  return { executeWrite, isOnline };
}

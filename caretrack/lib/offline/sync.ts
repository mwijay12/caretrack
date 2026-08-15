import {
  doc,
  addDoc,
  updateDoc,
  getDoc,
  collection,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { QueuedOperation, MAX_RETRY_ATTEMPTS } from "./queuedOperations";
import {
  getAllPending,
  markCompleted,
  markFailed,
  markConflict,
  updateOperationStatus,
} from "./queue";

async function applyOperation(operation: QueuedOperation): Promise<void> {
  const { type, collectionPath, documentId, data, queuedAt } = operation;

  // Conflict detection for document updates
  if (documentId && !type.startsWith("ADD_")) {
    const docRef = doc(db, collectionPath, documentId);
    const serverDoc = await getDoc(docRef);

    if (serverDoc.exists()) {
      const serverData = serverDoc.data();
      const serverUpdatedAt = serverData.updatedAt as string | undefined;

      if (serverUpdatedAt && serverUpdatedAt > queuedAt) {
        await markConflict(operation.id, {
          serverUpdatedAt,
          localQueuedAt: queuedAt,
        });
        console.warn(
          `[OfflineSync] Conflict detected for ${operation.id}: server=${serverUpdatedAt}, local=${queuedAt}`
        );
        return;
      }
    }
  }

  const writeData = {
    ...data,
    syncedAt: new Date().toISOString(),
    syncedFromQueue: true,
  };

  if (type.startsWith("ADD_") || type.startsWith("LOG_") || type.startsWith("CREATE_")) {
    await addDoc(collection(db, collectionPath), writeData);
  } else if (documentId) {
    const docRef = doc(db, collectionPath, documentId);
    await updateDoc(docRef, writeData);
  } else {
    throw new Error(`UPDATE operation missing documentId: ${operation.id}`);
  }
}

export interface SyncResult {
  processed: number;
  succeeded: number;
  failed: number;
  conflicts: number;
  skipped: number;
}

export async function processPendingQueue(): Promise<SyncResult> {
  const pending = await getAllPending();

  const result: SyncResult = {
    processed: 0,
    succeeded: 0,
    failed: 0,
    conflicts: 0,
    skipped: 0,
  };

  if (pending.length === 0) {
    return result;
  }

  console.log(
    `[OfflineSync] Processing ${pending.length} pending operation(s)`
  );

  for (const operation of pending) {
    if (operation.status === "conflict") {
      result.skipped++;
      continue;
    }

    if (
      operation.status === "failed" &&
      operation.attempts >= MAX_RETRY_ATTEMPTS
    ) {
      result.skipped++;
      continue;
    }

    result.processed++;

    await updateOperationStatus(operation.id, {
      status: "processing",
      lastAttemptAt: new Date().toISOString(),
    });

    try {
      await applyOperation(operation);

      const checkPending = await getAllPending();
      const afterApply = checkPending.find((o) => o.id === operation.id);

      if (afterApply?.status === "conflict") {
        result.conflicts++;
      } else {
        await markCompleted(operation.id);
        result.succeeded++;
        console.log(
          `[OfflineSync] ✅ ${operation.type} — ${operation.entityName}`
        );
      }
    } catch (err: unknown) {
      const errorObj = err as Error;
      const newAttempts = operation.attempts + 1;
      console.error(
        `[OfflineSync] ❌ ${operation.type} attempt ${newAttempts}:`,
        errorObj.message
      );

      await markFailed(operation.id, errorObj.message || "Unknown error");
      result.failed++;
    }
  }

  console.log("[OfflineSync] Result:", result);
  return result;
}

export async function forceApplyConflict(
  operation: QueuedOperation
): Promise<void> {
  if (!operation.documentId) {
    throw new Error("Cannot force apply — missing document ID");
  }

  const docRef = doc(db, operation.collectionPath, operation.documentId);

  await updateDoc(docRef, {
    ...operation.data,
    updatedAt: new Date().toISOString(),
    syncedFromQueue: true,
    conflictResolved: "overwrote_server",
  });

  await markCompleted(operation.id);
}

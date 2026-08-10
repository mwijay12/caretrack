import { openDB, IDBPDatabase } from "idb";
import {
  QueuedOperation,
  generateOperationId,
} from "./queuedOperations";

const DB_NAME = "caretrack-offline-queue";
const DB_VERSION = 1;
const STORE_NAME = "operations";

async function getDB(): Promise<
  IDBPDatabase<{
    operations: {
      key: string;
      value: QueuedOperation;
      indexes: {
        by_status: string;
        by_queued_at: string;
      };
    };
  }>
> {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("by_status", "status");
        store.createIndex("by_queued_at", "queuedAt");
      }
    },
  });
}

export async function enqueueOperation(
  input: Omit<QueuedOperation, "id" | "status" | "attempts">
): Promise<string> {
  const db = await getDB();
  const id = generateOperationId();

  const operation: QueuedOperation = {
    ...input,
    id,
    status: "pending",
    attempts: 0,
  };

  await db.add(STORE_NAME, operation);
  return id;
}

export async function getAllPending(): Promise<QueuedOperation[]> {
  const db = await getDB();
  const all = await db.getAll(STORE_NAME);

  return all
    .filter(
      (op) =>
        op.status === "pending" ||
        op.status === "processing" ||
        op.status === "failed" ||
        op.status === "conflict"
    )
    .sort((a, b) => a.queuedAt.localeCompare(b.queuedAt));
}

export async function getAllOperations(): Promise<QueuedOperation[]> {
  const db = await getDB();
  const all = await db.getAll(STORE_NAME);
  return all.sort((a, b) => b.queuedAt.localeCompare(a.queuedAt));
}

export async function updateOperationStatus(
  id: string,
  updates: Partial<QueuedOperation>
): Promise<void> {
  const db = await getDB();
  const existing = await db.get(STORE_NAME, id);
  if (!existing) return;

  await db.put(STORE_NAME, {
    ...existing,
    ...updates,
  });
}

export async function markCompleted(id: string): Promise<void> {
  await updateOperationStatus(id, {
    status: "completed",
    lastAttemptAt: new Date().toISOString(),
  });
}

export async function markFailed(
  id: string,
  errorMessage: string
): Promise<void> {
  const db = await getDB();
  const existing = await db.get(STORE_NAME, id);
  if (!existing) return;

  await db.put(STORE_NAME, {
    ...existing,
    status: "failed",
    errorMessage,
    attempts: existing.attempts + 1,
    lastAttemptAt: new Date().toISOString(),
  });
}

export async function markConflict(
  id: string,
  conflictData: {
    serverUpdatedAt: string;
    localQueuedAt: string;
  }
): Promise<void> {
  await updateOperationStatus(id, {
    status: "conflict",
    conflictData,
  });
}

export async function deleteOperation(id: string): Promise<void> {
  const db = await getDB();
  await db.delete(STORE_NAME, id);
}

export async function clearCompleted(): Promise<void> {
  const db = await getDB();
  const all = await db.getAll(STORE_NAME);
  const completed = all.filter((op) => op.status === "completed");

  const tx = db.transaction(STORE_NAME, "readwrite");
  await Promise.all([
    ...completed.map((op) => tx.store.delete(op.id)),
    tx.done,
  ]);
}

export async function clearFailed(): Promise<void> {
  const db = await getDB();
  const all = await db.getAll(STORE_NAME);
  const failed = all.filter((op) => op.status === "failed");

  const tx = db.transaction(STORE_NAME, "readwrite");
  await Promise.all([
    ...failed.map((op) => tx.store.delete(op.id)),
    tx.done,
  ]);
}

export async function getQueueCounts(): Promise<{
  pending: number;
  processing: number;
  failed: number;
  conflict: number;
  completed: number;
  total: number;
}> {
  const db = await getDB();
  const all = await db.getAll(STORE_NAME);

  return {
    pending: all.filter((o) => o.status === "pending").length,
    processing: all.filter((o) => o.status === "processing").length,
    failed: all.filter((o) => o.status === "failed").length,
    conflict: all.filter((o) => o.status === "conflict").length,
    completed: all.filter((o) => o.status === "completed").length,
    total: all.length,
  };
}

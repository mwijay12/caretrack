export type OperationType =
  | "ADD_CHILD"
  | "UPDATE_CHILD"
  | "ADD_STAFF"
  | "UPDATE_STAFF"
  | "LOG_HOME_VISIT"
  | "CREATE_DONATION_PLEDGE";

export type OperationStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed"
  | "conflict";

export interface QueuedOperation {
  id: string;
  type: OperationType;
  collectionPath: string;
  documentId?: string;
  data: Record<string, unknown>;
  queuedAt: string;
  queuedBy: string;
  status: OperationStatus;
  attempts: number;
  lastAttemptAt?: string;
  errorMessage?: string;
  entityName: string;
  conflictData?: {
    serverUpdatedAt: string;
    localQueuedAt: string;
  };
}

export const OPERATION_CONFIG: Record<
  OperationType,
  {
    label: string;
    emoji: string;
    collection: string;
    isCreate: boolean;
  }
> = {
  ADD_CHILD: {
    label: "Add Child",
    emoji: "👶",
    collection: "children",
    isCreate: true,
  },
  UPDATE_CHILD: {
    label: "Update Child",
    emoji: "✏️",
    collection: "children",
    isCreate: false,
  },
  ADD_STAFF: {
    label: "Add Staff",
    emoji: "👤",
    collection: "staff",
    isCreate: true,
  },
  UPDATE_STAFF: {
    label: "Update Staff",
    emoji: "✏️",
    collection: "staff",
    isCreate: false,
  },
  LOG_HOME_VISIT: {
    label: "Home Visit Assessment",
    emoji: "🏡",
    collection: "homeVisits",
    isCreate: true,
  },
  CREATE_DONATION_PLEDGE: {
    label: "Pantry Donation Pledge",
    emoji: "🎁",
    collection: "donationPledges",
    isCreate: true,
  },
};

export const STATUS_CONFIG: Record<
  OperationStatus,
  {
    label: string;
    dot: string;
    badge: string;
  }
> = {
  pending: {
    label: "Pending sync",
    dot: "bg-amber-400",
    badge: "bg-amber-50 text-amber-700 border-amber-200",
  },
  processing: {
    label: "Syncing...",
    dot: "bg-blue-400 animate-pulse",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
  },
  completed: {
    label: "Synced",
    dot: "bg-emerald-500",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  failed: {
    label: "Failed",
    dot: "bg-red-500",
    badge: "bg-red-50 text-red-700 border-red-200",
  },
  conflict: {
    label: "Conflict",
    dot: "bg-orange-500",
    badge: "bg-orange-50 text-orange-700 border-orange-200",
  },
};

export function generateOperationId(): string {
  return `op_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export const MAX_RETRY_ATTEMPTS = 3;

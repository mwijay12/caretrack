import { AuditDiff } from "@/types";

// ─── Fields to EXCLUDE from diff (too large or sensitive) ────────────────────

const EXCLUDED_FIELDS = new Set([
  "photoURL",
  "logoURL",
  "fileURL",
  "storagePath",
  "logoStoragePath",
  "legalDocs",
  "legalDocuments",
  "createdAt",
  "updatedAt",
  "updatedBy",
]);

// ─── Fields where value should be truncated for diff ─────────────────────────

const TRUNCATE_FIELDS = new Set([
  "healthNotes",
  "healthInfo",
  "description",
  "notes",
  "address",
  "centerAddress",
]);

const TRUNCATE_LENGTH = 100;

// ─── Sanitize a single value for storage in diff ─────────────────────────────

function sanitizeValue(key: string, value: unknown): unknown {
  if (value === undefined || value === null) return null;

  if (
    typeof value === "string" &&
    TRUNCATE_FIELDS.has(key) &&
    value.length > TRUNCATE_LENGTH
  ) {
    return value.slice(0, TRUNCATE_LENGTH) + "...";
  }

  // Arrays — store count only
  if (Array.isArray(value)) {
    return `[${value.length} items]`;
  }

  // Objects — convert to string representation
  if (typeof value === "object") {
    return JSON.stringify(value).slice(0, 100);
  }

  return value;
}

// ─── Generate diff between before and after objects ──────────────────────────

export function generateDiff(
  before: Record<string, unknown>,
  after: Record<string, unknown>
): AuditDiff | undefined {
  const beforeDiff: Record<string, unknown> = {};
  const afterDiff: Record<string, unknown> = {};
  let hasChanges = false;
  let fieldCount = 0;

  for (const key of Object.keys(after)) {
    if (EXCLUDED_FIELDS.has(key)) continue;

    if (JSON.stringify(before[key]) === JSON.stringify(after[key])) {
      continue;
    }

    if (fieldCount >= 10) break;

    beforeDiff[key] = sanitizeValue(key, before[key]);
    afterDiff[key] = sanitizeValue(key, after[key]);
    hasChanges = true;
    fieldCount++;
  }

  if (!hasChanges) return undefined;

  return { before: beforeDiff, after: afterDiff };
}

// ─── Format diff value for display ───────────────────────────────────────────

export function formatDiffValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "string" && value === "") return "(empty)";
  return String(value);
}

// ─── Human-readable field names for diff display ─────────────────────────────

export const FIELD_LABELS: Record<string, string> = {
  fullName: "Full Name",
  name: "Name",
  dateOfBirth: "Date of Birth",
  dob: "Date of Birth",
  gender: "Gender",
  admissionDate: "Admission Date",
  educationLevel: "Education Level",
  healthNotes: "Health Notes",
  healthInfo: "Health Notes",
  nationality: "Nationality",
  status: "Status",
  dischargeDate: "Discharge Date",
  dischargeReason: "Discharge Reason",
  dischargeDestination: "Discharge Destination",
  role: "Role",
  position: "Position",
  phone: "Phone",
  displayName: "Name",
  centerName: "Center Name",
  centerAddress: "Address",
  centerPhone: "Phone",
  centerEmail: "Email",
  dateFormat: "Date Format",
  isActive: "Active Status",
};

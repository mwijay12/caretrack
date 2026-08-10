import { collection, addDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { COLLECTIONS } from "@/constants";
import { AuditLogInput } from "@/types";
import { getCategoryFromAction } from "./auditHelpers";

// ─── Core log function — fire and forget ──────────────────────────────────────

export async function logAction(
  input: Omit<AuditLogInput, "category" | "timestamp">
): Promise<void> {
  const category = getCategoryFromAction(input.action);

  const entry: AuditLogInput = {
    ...input,
    category,
    timestamp: new Date().toISOString(),
  };

  try {
    await addDoc(collection(db, COLLECTIONS.AUDIT_LOGS), entry);
  } catch (error) {
    // NEVER throw — audit log failure must be silent
    console.warn("[AuditLog] Failed to write entry:", error);
  }
}

// ─── Convenience wrappers ─────────────────────────────────────────────────────

export function logLogin(
  actorId: string,
  actorName: string,
  actorRole: string
): void {
  logAction({
    action: "auth.login",
    actorId,
    actorName,
    actorRole,
    description: `${actorName} logged in`,
  });
}

export function logLogout(
  actorId: string,
  actorName: string,
  actorRole: string
): void {
  logAction({
    action: "auth.logout",
    actorId,
    actorName,
    actorRole,
    description: `${actorName} logged out`,
  });
}

export function logChildCreate(
  actor: { id: string; name: string; role: string },
  child: { id: string; name: string }
): void {
  logAction({
    action: "children.create",
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    targetId: child.id,
    targetName: child.name,
    targetType: "child",
    description: `Added new child: ${child.name}`,
  });
}

export function logChildUpdate(
  actor: { id: string; name: string; role: string },
  child: { id: string; name: string },
  diff?: import("@/types").AuditDiff
): void {
  logAction({
    action: "children.update",
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    targetId: child.id,
    targetName: child.name,
    targetType: "child",
    description: `Updated child profile: ${child.name}`,
    diff,
  });
}

export function logChildDelete(
  actor: { id: string; name: string; role: string },
  child: { id: string; name: string }
): void {
  logAction({
    action: "children.delete",
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    targetId: child.id,
    targetName: child.name,
    targetType: "child",
    description: `Deleted child profile: ${child.name}`,
  });
}

export function logChildDischarge(
  actor: { id: string; name: string; role: string },
  child: { id: string; name: string },
  reason: string
): void {
  logAction({
    action: "children.discharge",
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    targetId: child.id,
    targetName: child.name,
    targetType: "child",
    description: `Discharged ${child.name}${reason ? ` — Reason: ${reason}` : ""}`,
  });
}

export function logChildReadmit(
  actor: { id: string; name: string; role: string },
  child: { id: string; name: string }
): void {
  logAction({
    action: "children.readmit",
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    targetId: child.id,
    targetName: child.name,
    targetType: "child",
    description: `Re-admitted ${child.name} to the center`,
  });
}

export function logStaffCreate(
  actor: { id: string; name: string; role: string },
  staff: { id: string; name: string }
): void {
  logAction({
    action: "staff.create",
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    targetId: staff.id,
    targetName: staff.name,
    targetType: "staff",
    description: `Added new staff member: ${staff.name}`,
  });
}

export function logStaffUpdate(
  actor: { id: string; name: string; role: string },
  staff: { id: string; name: string },
  diff?: import("@/types").AuditDiff
): void {
  logAction({
    action: "staff.update",
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    targetId: staff.id,
    targetName: staff.name,
    targetType: "staff",
    description: `Updated staff profile: ${staff.name}`,
    diff,
  });
}

export function logStaffDelete(
  actor: { id: string; name: string; role: string },
  staff: { id: string; name: string }
): void {
  logAction({
    action: "staff.delete",
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    targetId: staff.id,
    targetName: staff.name,
    targetType: "staff",
    description: `Deleted staff member: ${staff.name}`,
  });
}

export function logAccountCreate(
  actor: { id: string; name: string; role: string },
  account: { id: string; name: string; role: string }
): void {
  logAction({
    action: "accounts.create",
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    targetId: account.id,
    targetName: account.name,
    targetType: "account",
    description: `Created ${account.role} account for ${account.name}`,
  });
}

export function logAccountDeactivate(
  actor: { id: string; name: string; role: string },
  account: { id: string; name: string }
): void {
  logAction({
    action: "accounts.deactivate",
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    targetId: account.id,
    targetName: account.name,
    targetType: "account",
    description: `Deactivated account: ${account.name}`,
  });
}

export function logReportCreate(
  actor: { id: string; name: string; role: string },
  report: { id: string; name: string }
): void {
  logAction({
    action: "reports.create",
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    targetId: report.id,
    targetName: report.name,
    targetType: "report",
    description: `Saved report draft: ${report.name}`,
  });
}

export function logReportExport(
  actor: { id: string; name: string; role: string },
  report: { id: string; name: string }
): void {
  logAction({
    action: "reports.export",
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    targetId: report.id,
    targetName: report.name,
    targetType: "report",
    description: `Exported report: ${report.name}`,
  });
}

export function logSettingsUpdate(
  actor: { id: string; name: string; role: string },
  changedFields: string[],
  diff?: import("@/types").AuditDiff
): void {
  logAction({
    action: "settings.update",
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    targetType: "settings",
    description: `Updated settings: ${changedFields.join(", ")}`,
    diff,
  });
}

export function logTimelineAdd(
  actor: { id: string; name: string; role: string },
  child: { id: string; name: string },
  eventTitle: string
): void {
  logAction({
    action: "timeline.add",
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    targetId: child.id,
    targetName: child.name,
    targetType: "child",
    description: `Added timeline event "${eventTitle}" for ${child.name}`,
  });
}

export function logTimelineDelete(
  actor: { id: string; name: string; role: string },
  child: { id: string; name: string },
  eventTitle: string
): void {
  logAction({
    action: "timeline.delete",
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    targetId: child.id,
    targetName: child.name,
    targetType: "child",
    description: `Deleted timeline event "${eventTitle}" from ${child.name}'s timeline`,
  });
}

export function logDataExport(
  actor: { id: string; name: string; role: string },
  exportType: string,
  format: string,
  recordCount: number
): void {
  logAction({
    action: "reports.export",
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    targetType: exportType,
    description: `Exported ${recordCount} ${exportType} records as ${format.toUpperCase()}`,
    metadata: {
      exportType,
      format,
      recordCount,
    },
  });
}

export function logAIGenerate(
  actor: { id: string; name: string; role: string },
  child: { id: string; name: string },
  provider: string,
  tokens: number
): void {
  logAction({
    action: "children.update",
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    targetId: child.id,
    targetName: child.name,
    targetType: "child",
    description: `Generated AI progress summary for ${child.name} using ${provider} (${tokens} tokens)`,
    metadata: {
      aiProvider: provider,
      tokens,
      feature: "ai_progress_narrative",
    },
  });
}

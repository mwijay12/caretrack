import { format, parseISO, differenceInYears } from "date-fns";
import { Child, StaffProfile, GeneratedReport } from "@/types";

// ─── Format helpers ───────────────────────────────────────────────────────────

function formatDateStr(dateStr?: string | null): string {
  if (!dateStr) return "";
  try {
    return format(parseISO(dateStr), "dd/MM/yyyy");
  } catch {
    return dateStr;
  }
}

function calculateAge(dob?: string | null): string {
  if (!dob) return "";
  try {
    const ageNum = differenceInYears(new Date(), parseISO(dob));
    return isNaN(ageNum) ? "" : String(ageNum);
  } catch {
    return "";
  }
}

function safeString(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value)
    .replace(/\n/g, " ")
    .replace(/\r/g, "");
}

// ─── Transform child document to export row ───────────────────────────────────

export type ExportRow = Record<string, string>;

export function transformChild(
  child: Child,
  selectedKeys: string[]
): ExportRow {
  const dob = child.dateOfBirth || child.dob || "";
  const name = child.fullName || child.name || "";
  const legalDocs = child.legalDocuments;
  const legalDocCount = Array.isArray(legalDocs) ? legalDocs.length : 0;
  const health = child.healthNotes || child.healthInfo || "";
  const rawChild = child as unknown as Record<string, unknown>;

  const allFields: Record<string, string> = {
    fullName: safeString(name),
    dateOfBirth: formatDateStr(dob),
    age: calculateAge(dob),
    gender: safeString(child.gender),
    nationality: safeString(rawChild.nationality),
    admissionDate: formatDateStr(child.admissionDate),
    status: child.status === "discharged" ? "Discharged" : "Active",
    educationLevel: safeString(child.educationLevel),
    healthNotes: safeString(health),
    legalDocCount: String(legalDocCount),
    dischargeDate: formatDateStr(child.dischargeDate),
    dischargeReason: safeString(child.dischargeReason),
  };

  const row: ExportRow = {};
  selectedKeys.forEach((key) => {
    row[key] = allFields[key] ?? "";
  });
  return row;
}

// ─── Transform staff document to export row ───────────────────────────────────

export function transformStaff(
  member: StaffProfile,
  selectedKeys: string[]
): ExportRow {
  const name = member.fullName || member.name || "";
  const roleOrPos = member.position || member.role || "";
  const rawStaff = member as unknown as Record<string, unknown>;
  const email = rawStaff.email || "";

  const allFields: Record<string, string> = {
    fullName: safeString(name),
    role: safeString(roleOrPos),
    phone: safeString(member.phone),
    email: safeString(email),
    createdAt: formatDateStr(member.createdAt),
  };

  const row: ExportRow = {};
  selectedKeys.forEach((key) => {
    row[key] = allFields[key] ?? "";
  });
  return row;
}

// ─── Transform report document to export row ──────────────────────────────────

export function transformReport(
  report: GeneratedReport,
  selectedKeys: string[]
): ExportRow {
  const rawReport = report as unknown as Record<string, unknown>;
  const exportedAt = rawReport.exportedAt as string | undefined;

  const allFields: Record<string, string> = {
    templateName: safeString(report.templateName),
    generatedByName: safeString(report.generatedByName || report.generatedBy),
    selectedChildName: safeString(report.selectedChildName),
    status: report.status === "complete" ? "Complete" : "Draft",
    generatedAt: formatDateStr(report.generatedAt),
    exportedAt: formatDateStr(exportedAt),
  };

  const row: ExportRow = {};
  selectedKeys.forEach((key) => {
    row[key] = allFields[key] ?? "";
  });
  return row;
}

// ─── Build header row from selected fields ────────────────────────────────────

export function buildHeaderRow(
  selectedKeys: string[],
  fields: import("./exportFields").ExportField[]
): string[] {
  return selectedKeys.map(
    (key) => fields.find((f) => f.key === key)?.label || key
  );
}

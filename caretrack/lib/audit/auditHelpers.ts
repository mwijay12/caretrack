import { AuditAction, AuditCategory, AuditLogEntry } from "@/types";

// ─── Action → category mapping ────────────────────────────────────────────────

export function getCategoryFromAction(action: AuditAction): AuditCategory {
  const prefix = action.split(".")[0] as AuditCategory;
  return prefix;
}

// ─── Action config — labels, colors, icons ────────────────────────────────────

export interface ActionConfig {
  label: string;
  emoji: string;
  color: string;
  bgColor: string;
  textColor: string;
  badgeClass: string;
  severity: "info" | "warning" | "danger" | "success";
}

export const ACTION_CONFIG: Record<AuditAction, ActionConfig> = {
  "auth.login": {
    label: "Login",
    emoji: "🔑",
    color: "blue",
    bgColor: "bg-blue-50",
    textColor: "text-blue-700",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    severity: "info",
  },
  "auth.logout": {
    label: "Logout",
    emoji: "🚪",
    color: "gray",
    bgColor: "bg-gray-50",
    textColor: "text-gray-600",
    badgeClass: "bg-gray-100 text-gray-600 border-gray-200",
    severity: "info",
  },
  "children.create": {
    label: "Child Added",
    emoji: "👶",
    color: "green",
    bgColor: "bg-emerald-50",
    textColor: "text-emerald-700",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    severity: "success",
  },
  "children.update": {
    label: "Child Updated",
    emoji: "✏️",
    color: "blue",
    bgColor: "bg-blue-50",
    textColor: "text-blue-700",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    severity: "info",
  },
  "children.delete": {
    label: "Child Deleted",
    emoji: "🗑️",
    color: "red",
    bgColor: "bg-red-50",
    textColor: "text-red-700",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    severity: "danger",
  },
  "children.discharge": {
    label: "Child Discharged",
    emoji: "🚪",
    color: "orange",
    bgColor: "bg-orange-50",
    textColor: "text-orange-700",
    badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
    severity: "warning",
  },
  "children.readmit": {
    label: "Child Re-admitted",
    emoji: "🏠",
    color: "green",
    bgColor: "bg-emerald-50",
    textColor: "text-emerald-700",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    severity: "success",
  },
  "staff.create": {
    label: "Staff Added",
    emoji: "👤",
    color: "green",
    bgColor: "bg-emerald-50",
    textColor: "text-emerald-700",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    severity: "success",
  },
  "staff.update": {
    label: "Staff Updated",
    emoji: "✏️",
    color: "blue",
    bgColor: "bg-blue-50",
    textColor: "text-blue-700",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    severity: "info",
  },
  "staff.delete": {
    label: "Staff Deleted",
    emoji: "🗑️",
    color: "red",
    bgColor: "bg-red-50",
    textColor: "text-red-700",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    severity: "danger",
  },
  "accounts.create": {
    label: "Account Created",
    emoji: "🔐",
    color: "green",
    bgColor: "bg-emerald-50",
    textColor: "text-emerald-700",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    severity: "success",
  },
  "accounts.update": {
    label: "Account Updated",
    emoji: "✏️",
    color: "blue",
    bgColor: "bg-blue-50",
    textColor: "text-blue-700",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    severity: "info",
  },
  "accounts.deactivate": {
    label: "Account Deactivated",
    emoji: "🚫",
    color: "red",
    bgColor: "bg-red-50",
    textColor: "text-red-700",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    severity: "danger",
  },
  "reports.create": {
    label: "Report Created",
    emoji: "📝",
    color: "purple",
    bgColor: "bg-purple-50",
    textColor: "text-purple-700",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
    severity: "info",
  },
  "reports.export": {
    label: "Report Exported",
    emoji: "📤",
    color: "teal",
    bgColor: "bg-teal-50",
    textColor: "text-teal-700",
    badgeClass: "bg-teal-50 text-teal-700 border-teal-200",
    severity: "success",
  },
  "reports.delete": {
    label: "Report Deleted",
    emoji: "🗑️",
    color: "red",
    bgColor: "bg-red-50",
    textColor: "text-red-700",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    severity: "danger",
  },
  "settings.update": {
    label: "Settings Updated",
    emoji: "⚙️",
    color: "amber",
    bgColor: "bg-amber-50",
    textColor: "text-amber-700",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    severity: "warning",
  },
  "timeline.add": {
    label: "Timeline Event Added",
    emoji: "📅",
    color: "blue",
    bgColor: "bg-blue-50",
    textColor: "text-blue-700",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    severity: "info",
  },
  "timeline.edit": {
    label: "Timeline Event Edited",
    emoji: "✏️",
    color: "blue",
    bgColor: "bg-blue-50",
    textColor: "text-blue-700",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    severity: "info",
  },
  "timeline.delete": {
    label: "Timeline Event Deleted",
    emoji: "🗑️",
    color: "red",
    bgColor: "bg-red-50",
    textColor: "text-red-700",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    severity: "danger",
  },
  "education.update": {
    label: "Education Profile Updated",
    emoji: "🎓",
    color: "amber",
    bgColor: "bg-amber-50",
    textColor: "text-amber-700",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    severity: "info",
  },
  "education.add_term": {
    label: "Term Result Added",
    emoji: "📊",
    color: "green",
    bgColor: "bg-emerald-50",
    textColor: "text-emerald-700",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    severity: "success",
  },
  "education.delete_term": {
    label: "Term Result Deleted",
    emoji: "🗑️",
    color: "red",
    bgColor: "bg-red-50",
    textColor: "text-red-700",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    severity: "danger",
  },
  "careplan.create": {
    label: "Care Plan Created",
    emoji: "🎯",
    color: "blue",
    bgColor: "bg-blue-50",
    textColor: "text-blue-700",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    severity: "success",
  },
  "careplan.update": {
    label: "Care Plan Updated",
    emoji: "🎯",
    color: "amber",
    bgColor: "bg-amber-50",
    textColor: "text-amber-700",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    severity: "info",
  },
  "careplan.delete": {
    label: "Care Plan Deleted",
    emoji: "🗑️",
    color: "red",
    bgColor: "bg-red-50",
    textColor: "text-red-700",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    severity: "danger",
  },
  "healthcare.log_visit": {
    label: "Clinic Visit Logged",
    emoji: "🩺",
    color: "rose",
    bgColor: "bg-rose-50",
    textColor: "text-rose-700",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    severity: "info",
  },
  "healthcare.update_profile": {
    label: "Health Profile Updated",
    emoji: "❤️",
    color: "teal",
    bgColor: "bg-teal-50",
    textColor: "text-teal-700",
    badgeClass: "bg-teal-50 text-teal-700 border-teal-200",
    severity: "info",
  },
  "stock.create_item": {
    label: "Stock Item Created",
    emoji: "📦",
    color: "emerald",
    bgColor: "bg-emerald-50",
    textColor: "text-emerald-700",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    severity: "success",
  },
  "stock.update_item": {
    label: "Stock Item Updated",
    emoji: "📦",
    color: "amber",
    bgColor: "bg-amber-50",
    textColor: "text-amber-700",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    severity: "info",
  },
  "stock.transaction": {
    label: "Stock Movement Logged",
    emoji: "🔄",
    color: "indigo",
    bgColor: "bg-indigo-50",
    textColor: "text-indigo-700",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    severity: "info",
  },
};

// ─── Category config ──────────────────────────────────────────────────────────

export interface CategoryConfig {
  label: string;
  emoji: string;
  badgeClass: string;
}

export const CATEGORY_CONFIG: Record<string, CategoryConfig> = {
  all: {
    label: "All Categories",
    emoji: "📋",
    badgeClass: "bg-gray-100 text-gray-600 border-gray-200",
  },
  auth: {
    label: "Authentication",
    emoji: "🔑",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  children: {
    label: "Children",
    emoji: "👶",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  staff: {
    label: "Staff",
    emoji: "👤",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
  accounts: {
    label: "Accounts",
    emoji: "🔐",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  reports: {
    label: "Reports",
    emoji: "📝",
    badgeClass: "bg-teal-50 text-teal-700 border-teal-200",
  },
  settings: {
    label: "Settings",
    emoji: "⚙️",
    badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
  },
  timeline: {
    label: "Timeline",
    emoji: "📅",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  education: {
    label: "Education",
    emoji: "🎓",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
};

// ─── Date range helpers ───────────────────────────────────────────────────────

export type DateRangeFilter = "all" | "today" | "week" | "month" | "custom";

export function getDateRangeStart(filter: DateRangeFilter): Date | null {
  const now = new Date();
  switch (filter) {
    case "today":
      return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    case "week": {
      const d = new Date(now);
      d.setDate(d.getDate() - 7);
      return d;
    }
    case "month": {
      const d = new Date(now);
      d.setDate(d.getDate() - 30);
      return d;
    }
    default:
      return null;
  }
}

// ─── CSV export helper ────────────────────────────────────────────────────────

export function exportAuditLogsAsCSV(entries: AuditLogEntry[]): void {
  const headers = [
    "Timestamp",
    "Action",
    "Category",
    "Actor",
    "Actor Role",
    "Target",
    "Description",
  ];

  const rows = entries.map((e) => [
    e.timestamp,
    e.action,
    e.category,
    e.actorName,
    e.actorRole,
    e.targetName || "",
    `"${(e.description || "").replace(/"/g, '""')}"`,
  ]);

  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `caretrack_audit_log_${new Date()
    .toISOString()
    .slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

import { AlertSeverity, AlertType } from "@/types";

// ─── Severity → color config ──────────────────────────────────────────────────

export interface SeverityConfig {
  bg: string;
  border: string;
  text: string;
  badge: string;
  badgeText: string;
  icon: string;
  dot: string;
}

export const SEVERITY_CONFIG: Record<AlertSeverity, SeverityConfig> = {
  urgent: {
    bg: "bg-red-50",
    border: "border-red-200",
    text: "text-red-800",
    badge: "bg-red-100 text-red-700 border-red-200",
    badgeText: "Urgent",
    icon: "text-red-500",
    dot: "bg-red-500",
  },
  warning: {
    bg: "bg-amber-50",
    border: "border-amber-200",
    text: "text-amber-800",
    badge: "bg-amber-100 text-amber-700 border-amber-200",
    badgeText: "Action Needed",
    icon: "text-amber-500",
    dot: "bg-amber-500",
  },
  info: {
    bg: "bg-blue-50",
    border: "border-blue-200",
    text: "text-blue-800",
    badge: "bg-blue-100 text-blue-700 border-blue-200",
    badgeText: "Info",
    icon: "text-blue-500",
    dot: "bg-blue-500",
  },
  success: {
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    text: "text-emerald-800",
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
    badgeText: "Today",
    icon: "text-emerald-500",
    dot: "bg-emerald-500",
  },
};

// ─── Alert type → display label ───────────────────────────────────────────────

export const ALERT_TYPE_LABELS: Record<AlertType, string> = {
  birthday_today: "Birthday Today",
  birthday_week: "Upcoming Birthday",
  admission: "Recent Admission",
  missing_docs: "Missing Documents",
  draft_report: "Draft Report",
  new_staff: "New Staff",
  low_stock: "Low Stock Alert",
  medical_followup: "Medical Follow-up",
};

// ─── Alert type → emoji icon ──────────────────────────────────────────────────

export const ALERT_TYPE_EMOJI: Record<AlertType, string> = {
  birthday_today: "🎂",
  birthday_week: "🎂",
  admission: "🏠",
  missing_docs: "📄",
  draft_report: "📝",
  new_staff: "👤",
  low_stock: "📦",
  medical_followup: "🏥",
};

// ─── localStorage key ─────────────────────────────────────────────────────────

export const ALERTS_READ_KEY = "caretrack_alerts_read_at";

// ─── Get last read timestamp from localStorage ────────────────────────────────

export function getLastReadAt(): Date | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem(ALERTS_READ_KEY);
    return stored ? new Date(stored) : null;
  } catch {
    return null;
  }
}

// ─── Save "mark all read" timestamp ──────────────────────────────────────────

export function markAlertsRead(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ALERTS_READ_KEY, new Date().toISOString());
  } catch {}
}

// ─── Get dismissed alert IDs from session storage ────────────────────────────

export function getDismissedIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const stored = sessionStorage.getItem("caretrack_dismissed_alerts");
    return stored ? new Set(JSON.parse(stored)) : new Set();
  } catch {
    return new Set();
  }
}

// ─── Save a dismissed alert ID ────────────────────────────────────────────────

export function dismissAlert(id: string): void {
  if (typeof window === "undefined") return;
  try {
    const current = getDismissedIds();
    current.add(id);
    sessionStorage.setItem(
      "caretrack_dismissed_alerts",
      JSON.stringify(Array.from(current))
    );
  } catch {}
}

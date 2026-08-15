import {
  differenceInDays,
  parseISO,
  isToday,
  setYear,
  getYear,
  startOfDay,
  isWithinInterval,
  addDays,
} from "date-fns";
import { Alert, AlertType, Child, StaffProfile, GeneratedReport } from "@/types";

// ─── Utility: get next birthday date for a child ──────────────────────────────

function getNextBirthday(dobString: string): Date | null {
  try {
    const dob = parseISO(dobString);
    const today = startOfDay(new Date());
    const currentYear = getYear(today);

    // Try this year's birthday
    let nextBirthday = setYear(dob, currentYear);
    nextBirthday = startOfDay(nextBirthday);

    // If this year's birthday already passed, use next year
    if (nextBirthday < today) {
      nextBirthday = setYear(dob, currentYear + 1);
      nextBirthday = startOfDay(nextBirthday);
    }

    return nextBirthday;
  } catch {
    return null;
  }
}

// ─── 1. Birthday Today Alerts ─────────────────────────────────────────────────

export function computeBirthdayTodayAlerts(children: Child[]): Alert[] {
  const today = startOfDay(new Date());

  return children
    .filter((child) => {
      if (!child.dob) return false;
      const nextBirthday = getNextBirthday(child.dob);
      return nextBirthday && isToday(nextBirthday);
    })
    .map((child) => {
      let age = "";
      try {
        const dob = parseISO(child.dob);
        const years = getYear(today) - getYear(dob);
        age = ` turns ${years}`;
      } catch {
        age = "";
      }

      return {
        id: `birthday_today_${child.id}`,
        type: "birthday_today" as AlertType,
        severity: "success" as const,
        title: `🎂 Birthday Today — ${child.name}`,
        description: `${child.name}${age} today! Don't forget to celebrate.`,
        linkHref: `/dashboard/children/${child.id}`,
        linkLabel: "View Profile",
        entityId: child.id,
        entityName: child.name,
        createdAt: new Date(),
      };
    });
}

// ─── 2. Birthday This Week Alerts ─────────────────────────────────────────────

export function computeBirthdayWeekAlerts(children: Child[]): Alert[] {
  const today = startOfDay(new Date());
  const weekEnd = addDays(today, 7);

  return children
    .filter((child) => {
      if (!child.dob) return false;
      const nextBirthday = getNextBirthday(child.dob);
      if (!nextBirthday) return false;

      // Within next 7 days but NOT today
      return (
        !isToday(nextBirthday) &&
        isWithinInterval(nextBirthday, {
          start: today,
          end: weekEnd,
        })
      );
    })
    .map((child) => {
      const nextBirthday = getNextBirthday(child.dob)!;
      const daysUntil = differenceInDays(nextBirthday, today);

      return {
        id: `birthday_week_${child.id}`,
        type: "birthday_week" as AlertType,
        severity: "info" as const,
        title: `🎂 Upcoming Birthday — ${child.name}`,
        description: `${child.name}'s birthday is in ${daysUntil} day${daysUntil === 1 ? "" : "s"}.`,
        linkHref: `/dashboard/children/${child.id}`,
        linkLabel: "View Profile",
        entityId: child.id,
        entityName: child.name,
        createdAt: new Date(),
        daysUntil,
      };
    })
    .sort((a, b) => (a.daysUntil ?? 0) - (b.daysUntil ?? 0));
}

// ─── 3. Recent Admission Alerts ───────────────────────────────────────────────

export function computeRecentAdmissionAlerts(children: Child[]): Alert[] {
  const today = startOfDay(new Date());
  const sevenDaysAgo = addDays(today, -7);

  return children
    .filter((child) => {
      if (!child.admissionDate) return false;
      try {
        const admissionDate = parseISO(child.admissionDate);
        return admissionDate >= sevenDaysAgo;
      } catch {
        return false;
      }
    })
    .map((child) => {
      let daysAgo = 0;
      try {
        const admissionDate = parseISO(child.admissionDate);
        daysAgo = differenceInDays(today, admissionDate);
      } catch {}

      const daysAgoText =
        daysAgo === 0
          ? "today"
          : daysAgo === 1
          ? "yesterday"
          : `${daysAgo} days ago`;

      return {
        id: `admission_${child.id}`,
        type: "admission" as AlertType,
        severity: "info" as const,
        title: `🏠 New Admission — ${child.name}`,
        description: `${child.name} was admitted ${daysAgoText}.`,
        linkHref: `/dashboard/children/${child.id}`,
        linkLabel: "View Profile",
        entityId: child.id,
        entityName: child.name,
        createdAt: new Date(),
      };
    });
}

// ─── 4. Missing Legal Documents Alerts ───────────────────────────────────────

export function computeMissingDocsAlerts(children: Child[]): Alert[] {
  return children
    .filter((child) => {
      const hasDocs =
        child.legalDocuments &&
        Array.isArray(child.legalDocuments) &&
        child.legalDocuments.length > 0;
      return !hasDocs;
    })
    .slice(0, 10) // Cap at 10 to avoid alert flood
    .map((child) => ({
      id: `missing_docs_${child.id}`,
      type: "missing_docs" as AlertType,
      severity: "warning" as const,
      title: `📄 Missing Documents — ${child.name}`,
      description: `${child.name} has no legal documents on file. Please upload required documents.`,
      linkHref: `/dashboard/children/${child.id}`,
      linkLabel: "Upload Docs",
      entityId: child.id,
      entityName: child.name,
      createdAt: new Date(),
    }));
}

// ─── 5. Draft Report Alerts (Manager only) ────────────────────────────────────

export function computeDraftReportAlerts(reports: GeneratedReport[]): Alert[] {
  return reports
    .filter((r) => r.status === "draft")
    .slice(0, 5) // Cap at 5
    .map((report) => ({
      id: `draft_report_${report.id}`,
      type: "draft_report" as AlertType,
      severity: "warning" as const,
      title: `📝 Unsaved Report — ${report.templateName}`,
      description: `Report "${report.templateName}" is still in draft. Export it to mark as complete.`,
      linkHref: `/dashboard/reports/export/${report.id}`,
      linkLabel: "Export Now",
      entityId: report.id,
      entityName: report.templateName,
      createdAt: new Date(),
    }));
}

// ─── 6. New Staff Alerts (Manager only) ───────────────────────────────────────

export function computeNewStaffAlerts(staff: StaffProfile[]): Alert[] {
  const today = startOfDay(new Date());
  const sevenDaysAgo = addDays(today, -7);

  return staff
    .filter((member) => {
      if (!member.createdAt) return false;
      try {
        const createdDate = parseISO(member.createdAt);
        return createdDate >= sevenDaysAgo;
      } catch {
        return false;
      }
    })
    .map((member) => ({
      id: `new_staff_${member.id}`,
      type: "new_staff" as AlertType,
      severity: "info" as const,
      title: `👤 New Staff Member — ${member.name}`,
      description: `${member.name} (${member.position || "Staff"}) was added recently.`,
      linkHref: `/dashboard/staff/${member.id}`,
      linkLabel: "View Profile",
      entityId: member.id,
      entityName: member.name,
      createdAt: new Date(),
    }));
}

// ─── Master compute function ───────────────────────────────────────────────────

export interface ComputeAlertsInput {
  children: Child[];
  staff: StaffProfile[];
  reports: GeneratedReport[];
  isManager: boolean;
}

const ALERT_PRIORITY: Record<AlertType, number> = {
  birthday_today: 1,
  medical_followup: 2,
  low_stock: 3,
  missing_docs: 4,
  draft_report: 5,
  birthday_week: 6,
  admission: 7,
  new_staff: 8,
};

export function computeAllAlerts({
  children,
  staff,
  reports,
  isManager,
}: ComputeAlertsInput): Alert[] {
  const alerts: Alert[] = [
    ...computeBirthdayTodayAlerts(children),
    ...computeBirthdayWeekAlerts(children),
    ...computeRecentAdmissionAlerts(children),
    ...computeMissingDocsAlerts(children),
    ...(isManager ? computeDraftReportAlerts(reports) : []),
    ...(isManager ? computeNewStaffAlerts(staff) : []),
  ];

  return alerts.sort(
    (a, b) =>
      (ALERT_PRIORITY[a.type] ?? 99) - (ALERT_PRIORITY[b.type] ?? 99)
  );
}

import { Child, StaffProfile, GeneratedReport } from "@/types";
import {
  GroupedSearchResults,
  childToResult,
  staffToResult,
  reportToResult,
  SearchResult,
} from "./searchHelpers";
import { SEARCH_CONFIG } from "@/constants";

function normalize(str: string | undefined | null): string {
  return (str || "").toLowerCase().trim();
}

function childMatches(child: Child, query: string): boolean {
  const q = normalize(query);
  const nameStr = normalize(child.fullName || child.name);
  const healthStr = normalize(child.healthNotes || child.healthInfo);
  return (
    nameStr.includes(q) ||
    normalize(child.gender).includes(q) ||
    normalize(child.educationLevel).includes(q) ||
    healthStr.includes(q) ||
    normalize(child.admissionDate).includes(q)
  );
}

function staffMatches(member: StaffProfile, query: string): boolean {
  const q = normalize(query);
  const nameStr = normalize(member.fullName || member.name);
  const roleStr = normalize(member.role || member.position);
  return (
    nameStr.includes(q) ||
    roleStr.includes(q) ||
    normalize(member.phone).includes(q)
  );
}

function reportMatches(report: GeneratedReport, query: string): boolean {
  const q = normalize(query);
  return (
    normalize(report.templateName).includes(q) ||
    normalize(report.generatedByName).includes(q) ||
    normalize(report.selectedChildName).includes(q) ||
    normalize(report.status).includes(q)
  );
}

export function searchChildren(
  children: Child[],
  query: string,
  limit?: number
): SearchResult[] {
  if (!query.trim()) return [];
  const results = children
    .filter((c) => childMatches(c, query))
    .map((c) => childToResult(c, query));
  return limit ? results.slice(0, limit) : results;
}

export function searchStaff(
  staff: StaffProfile[],
  query: string,
  limit?: number
): SearchResult[] {
  if (!query.trim()) return [];
  const results = staff
    .filter((m) => staffMatches(m, query))
    .map((m) => staffToResult(m));
  return limit ? results.slice(0, limit) : results;
}

export function searchReports(
  reports: GeneratedReport[],
  query: string,
  limit?: number
): SearchResult[] {
  if (!query.trim()) return [];
  const results = reports
    .filter((r) => reportMatches(r, query))
    .map((r) => reportToResult(r));
  return limit ? results.slice(0, limit) : results;
}

export function searchAll(
  data: {
    children: Child[];
    staff: StaffProfile[];
    reports: GeneratedReport[];
  },
  query: string,
  paletteMode = false
): GroupedSearchResults {
  const limit = paletteMode
    ? SEARCH_CONFIG.MAX_PALETTE_RESULTS
    : undefined;

  const children = searchChildren(data.children, query, limit);
  const staff = searchStaff(data.staff, query, limit);
  const reports = searchReports(data.reports, query, limit);

  return {
    children,
    staff,
    reports,
    total: children.length + staff.length + reports.length,
  };
}

// ─── Children Filters ─────────────────────────────────────────────────────────

export interface ChildrenFilterState {
  query: string;
  gender: "all" | "male" | "female";
  educationLevel: string;
  admissionYear: string;
  sortBy:
    | "name_asc"
    | "name_desc"
    | "admission_newest"
    | "admission_oldest"
    | "age_youngest"
    | "age_oldest";
}

export function applyChildrenFilters(
  children: Child[],
  filters: ChildrenFilterState
): Child[] {
  let result = [...children];

  if (filters.query.trim()) {
    const q = normalize(filters.query);
    result = result.filter(
      (c) =>
        normalize(c.fullName || c.name).includes(q) ||
        normalize(c.educationLevel).includes(q)
    );
  }

  if (filters.gender !== "all") {
    result = result.filter(
      (c) => normalize(c.gender) === filters.gender
    );
  }

  if (filters.educationLevel) {
    result = result.filter(
      (c) =>
        normalize(c.educationLevel) === normalize(filters.educationLevel)
    );
  }

  if (filters.admissionYear) {
    result = result.filter((c) =>
      c.admissionDate?.startsWith(filters.admissionYear)
    );
  }

  result.sort((a, b) => {
    const aName = a.fullName || a.name;
    const bName = b.fullName || b.name;
    const aDob = a.dateOfBirth || a.dob;
    const bDob = b.dateOfBirth || b.dob;

    switch (filters.sortBy) {
      case "name_asc":
        return normalize(aName).localeCompare(normalize(bName));
      case "name_desc":
        return normalize(bName).localeCompare(normalize(aName));
      case "admission_newest":
        return (b.admissionDate || "").localeCompare(a.admissionDate || "");
      case "admission_oldest":
        return (a.admissionDate || "").localeCompare(b.admissionDate || "");
      case "age_youngest":
        return (bDob || "").localeCompare(aDob || "");
      case "age_oldest":
        return (aDob || "").localeCompare(bDob || "");
      default:
        return 0;
    }
  });

  return result;
}

// ─── Staff Filters ────────────────────────────────────────────────────────────

export interface StaffFilterState {
  query: string;
  role: string;
  sortBy: "name_asc" | "name_desc" | "newest" | "oldest";
}

export function applyStaffFilters(
  staff: StaffProfile[],
  filters: StaffFilterState
): StaffProfile[] {
  let result = [...staff];

  if (filters.query.trim()) {
    const q = normalize(filters.query);
    result = result.filter(
      (m) =>
        normalize(m.fullName || m.name).includes(q) ||
        normalize(m.role || m.position).includes(q) ||
        normalize(m.phone).includes(q)
    );
  }

  if (filters.role) {
    result = result.filter(
      (m) => normalize(m.role || m.position) === normalize(filters.role)
    );
  }

  result.sort((a, b) => {
    const aName = a.fullName || a.name;
    const bName = b.fullName || b.name;

    switch (filters.sortBy) {
      case "name_asc":
        return normalize(aName).localeCompare(normalize(bName));
      case "name_desc":
        return normalize(bName).localeCompare(normalize(aName));
      case "newest":
        return (b.createdAt || "").localeCompare(a.createdAt || "");
      case "oldest":
        return (a.createdAt || "").localeCompare(b.createdAt || "");
      default:
        return 0;
    }
  });

  return result;
}

// ─── Reports Filters ──────────────────────────────────────────────────────────

export interface ReportsFilterState {
  query: string;
  status: "all" | "draft" | "complete";
  sortBy: "newest" | "oldest";
}

export function applyReportsFilters(
  reports: GeneratedReport[],
  filters: ReportsFilterState
): GeneratedReport[] {
  let result = [...reports];

  if (filters.query && filters.query.trim()) {
    const q = normalize(filters.query);
    result = result.filter((r) => {
      const title = normalize(r.templateName || (r as any).title || "");
      const author = normalize(r.generatedByName || (r as any).preparedBy || "");
      const child = normalize(r.selectedChildName || "");
      const center = normalize((r as any).centerName || "");
      return title.includes(q) || author.includes(q) || child.includes(q) || center.includes(q);
    });
  }

  if (filters.status !== "all") {
    result = result.filter((r) => {
      const status = r.status || "complete";
      return status === filters.status;
    });
  }

  result.sort((a, b) => {
    const dateA = a.generatedAt || (a as any).createdAt || "";
    const dateB = b.generatedAt || (b as any).createdAt || "";
    if (filters.sortBy === "newest") {
      return dateB.localeCompare(dateA);
    }
    return dateA.localeCompare(dateB);
  });

  return result;
}

import { Child, StaffProfile, GeneratedReport } from "@/types";
import { RECENT_SEARCHES_KEY, SEARCH_CONFIG } from "@/constants";

export type SearchResultType = "child" | "staff" | "report";

export interface SearchResult {
  id: string;
  type: SearchResultType;
  title: string;
  subtitle: string;
  meta?: string;
  href: string;
  matchedField: string;
}

export interface GroupedSearchResults {
  children: SearchResult[];
  staff: SearchResult[];
  reports: SearchResult[];
  total: number;
}

export function childToResult(child: Child, query: string): SearchResult {
  const childName = child.fullName || child.name;
  return {
    id: child.id,
    type: "child",
    title: childName,
    subtitle: [
      child.gender,
      child.educationLevel,
      child.admissionDate
        ? `Admitted ${child.admissionDate.slice(0, 4)}`
        : null,
    ]
      .filter(Boolean)
      .join(" · "),
    meta: child.admissionDate || undefined,
    href: `/dashboard/children/${child.id}`,
    matchedField: getChildMatchedField(child, query),
  };
}

function getChildMatchedField(child: Child, query: string): string {
  const q = query.toLowerCase();
  const childName = child.fullName || child.name;
  if (childName?.toLowerCase().includes(q)) return "name";
  if (child.educationLevel?.toLowerCase().includes(q)) return "education";
  if (child.gender?.toLowerCase().includes(q)) return "gender";
  return "name";
}

export function staffToResult(member: StaffProfile): SearchResult {
  const staffName = member.fullName || member.name;
  const staffRole = member.role || member.position;
  return {
    id: member.id,
    type: "staff",
    title: staffName,
    subtitle: [staffRole, member.phone].filter(Boolean).join(" · "),
    href: `/dashboard/staff/${member.id}`,
    matchedField: "name",
  };
}

export function reportToResult(report: GeneratedReport): SearchResult {
  return {
    id: report.id,
    type: "report",
    title: report.templateName,
    subtitle: [
      report.generatedByName,
      report.selectedChildName
        ? `For: ${report.selectedChildName}`
        : null,
    ]
      .filter(Boolean)
      .join(" · "),
    meta: report.status,
    href: `/dashboard/reports/export/${report.id}`,
    matchedField: "name",
  };
}

export function getRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(RECENT_SEARCHES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function saveRecentSearch(query: string): void {
  if (typeof window === "undefined") return;
  if (!query.trim()) return;
  try {
    const current = getRecentSearches();
    const updated = [
      query,
      ...current.filter((q) => q !== query),
    ].slice(0, SEARCH_CONFIG.MAX_RECENT_SEARCHES);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
  } catch {}
}

export function clearRecentSearches(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(RECENT_SEARCHES_KEY);
  } catch {}
}

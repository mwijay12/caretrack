import { EducationTermResult } from "@/types";

// ─── Grade color map ──────────────────────────────────────────────────────────

export const GRADE_COLORS: Record<string, string> = {
  A: "#10b981", // emerald-500
  B: "#3b82f6", // blue-500
  C: "#f59e0b", // amber-500
  D: "#f97316", // orange-500
  F: "#ef4444", // red-500
};

// ─── Term label formatter ─────────────────────────────────────────────────────

export function formatTermLabel(term: string | number, year: string | number): string {
  const termStr = typeof term === "string" ? term : `Term ${term}`;
  return `${termStr} ${year}`;
}

// ─── Bar chart data ───────────────────────────────────────────────────────────

export interface TermChartData {
  label: string;
  score: number;
  grade: string;
  term: string;
  year: string | number;
  color: string;
}

export function buildBarChartData(results: EducationTermResult[]): TermChartData[] {
  // Sort chronologically — oldest first for chart
  const sorted = [...results].sort((a, b) => {
    const yearA = Number(a.year) || 0;
    const yearB = Number(b.year) || 0;
    if (yearA !== yearB) return yearA - yearB;
    return String(a.term).localeCompare(String(b.term));
  });

  return sorted.map((r) => {
    const grade = r.overallGrade || "C";
    return {
      label: formatTermLabel(r.term, r.year),
      score: r.overallScore,
      grade,
      term: String(r.term),
      year: r.year,
      color: GRADE_COLORS[grade] || "#3b82f6",
    };
  });
}

// ─── Radar chart data ─────────────────────────────────────────────────────────

export interface SubjectChartData {
  subject: string;
  score: number;
  fullMark: number;
}

export function buildRadarChartData(result: EducationTermResult): SubjectChartData[] {
  return [
    { subject: "Math", score: result.mathScore || 0, fullMark: 100 },
    { subject: "English", score: result.englishScore || 0, fullMark: 100 },
    { subject: "Science", score: result.scienceScore || 0, fullMark: 100 },
    { subject: "Social St.", score: result.socialStudiesScore || 0, fullMark: 100 },
  ];
}

// ─── Trend line data ──────────────────────────────────────────────────────────

export interface TrendChartData {
  label: string;
  score: number;
  term: string;
  year: string | number;
}

export function buildTrendData(results: EducationTermResult[]): TrendChartData[] {
  return buildBarChartData(results).map((d) => ({
    label: d.label,
    score: d.score,
    term: d.term,
    year: d.year,
  }));
}

// ─── Performance statistics ───────────────────────────────────────────────────

export interface PerformanceStats {
  averageScore: number;
  bestScore: number;
  bestTermLabel: string;
  latestScore: number;
  latestTermLabel: string;
  trend: "improving" | "declining" | "stable" | "insufficient";
  trendDelta: number; // difference between last 2 terms
  totalTerms: number;
}

export function calculatePerformanceStats(
  results: EducationTermResult[]
): PerformanceStats {
  if (results.length === 0) {
    return {
      averageScore: 0,
      bestScore: 0,
      bestTermLabel: "—",
      latestScore: 0,
      latestTermLabel: "—",
      trend: "insufficient",
      trendDelta: 0,
      totalTerms: 0,
    };
  }

  const sorted = [...results].sort((a, b) => {
    const yearA = Number(a.year) || 0;
    const yearB = Number(b.year) || 0;
    if (yearA !== yearB) return yearA - yearB;
    return String(a.term).localeCompare(String(b.term));
  });

  const scores = sorted.map((r) => r.overallScore);
  const averageScore = Math.round(
    scores.reduce((sum, s) => sum + s, 0) / scores.length
  );

  const bestResult = sorted.reduce((best, r) =>
    r.overallScore > best.overallScore ? r : best
  );

  const latest = sorted[sorted.length - 1];
  const prev = sorted.length >= 2 ? sorted[sorted.length - 2] : null;

  const trendDelta = prev ? latest.overallScore - prev.overallScore : 0;

  let trend: PerformanceStats["trend"] = "insufficient";
  if (sorted.length >= 2) {
    if (trendDelta >= 3) trend = "improving";
    else if (trendDelta <= -3) trend = "declining";
    else trend = "stable";
  }

  return {
    averageScore,
    bestScore: bestResult.overallScore,
    bestTermLabel: formatTermLabel(bestResult.term, bestResult.year),
    latestScore: latest.overallScore,
    latestTermLabel: formatTermLabel(latest.term, latest.year),
    trend,
    trendDelta,
    totalTerms: results.length,
  };
}

import { format, parseISO, differenceInYears } from "date-fns";

export function pdfDate(dateStr?: string | null): string {
  if (!dateStr) return "—";
  try {
    return format(parseISO(dateStr), "dd MMM yyyy");
  } catch {
    return dateStr;
  }
}

export function pdfAge(dob?: string | null): string {
  if (!dob) return "—";
  try {
    const years = differenceInYears(new Date(), parseISO(dob));
    return `${years} yrs`;
  } catch {
    return "—";
  }
}

export function pdfTruncate(
  text: string | null | undefined,
  maxLength: number
): string {
  if (!text) return "—";
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}

export function pdfRefNumber(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `RPT-${year}${month}-${rand}`;
}

export function pdfNumber(n: number): string {
  return n.toLocaleString();
}

export function pdfStatusColor(status?: string): string {
  if (status === "discharged") return "#dc2626";
  return "#059669";
}

export function pdfStatusLabel(status?: string): string {
  if (status === "discharged") return "Discharged";
  return "Active";
}

export function pdfSafe(value: unknown): string {
  if (value === null || value === undefined) return "—";
  return String(value);
}

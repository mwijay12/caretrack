import { ExportRow } from "./exportTransformers";

// ─── Escape a single CSV cell value ───────────────────────────────────────────

function escapeCsvCell(value: string): string {
  if (
    value.includes(",") ||
    value.includes('"') ||
    value.includes("\n") ||
    value.includes("\r")
  ) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

// ─── Build CSV string from headers + rows ─────────────────────────────────────

export function buildCSVString(
  headers: string[],
  rows: ExportRow[],
  selectedKeys: string[]
): string {
  const headerLine = headers.map(escapeCsvCell).join(",");

  const dataLines = rows.map((row) =>
    selectedKeys.map((key) => escapeCsvCell(row[key] || "")).join(",")
  );

  return [headerLine, ...dataLines].join("\n");
}

// ─── Download CSV file ────────────────────────────────────────────────────────

export function downloadCSV(csvString: string, fileName: string): void {
  // UTF-8 BOM — ensures Excel opens correctly
  const BOM = "\uFEFF";
  const blob = new Blob([BOM + csvString], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName.endsWith(".csv") ? fileName : `${fileName}.csv`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ─── Full CSV export pipeline ─────────────────────────────────────────────────

export function exportToCSV(
  headers: string[],
  rows: ExportRow[],
  selectedKeys: string[],
  fileName: string
): void {
  const csv = buildCSVString(headers, rows, selectedKeys);
  downloadCSV(csv, fileName);
}

import * as XLSX from "xlsx";
import { ExportRow } from "./exportTransformers";

// ─── Export data to XLSX file ─────────────────────────────────────────────────

export function exportToXLSX(
  headers: string[],
  rows: ExportRow[],
  selectedKeys: string[],
  fileName: string,
  sheetName: string = "Export"
): void {
  // Build array of arrays — header + data rows
  const wsData: string[][] = [
    headers,
    ...rows.map((row) => selectedKeys.map((key) => row[key] || "")),
  ];

  // Create worksheet
  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // Auto column widths
  const colWidths = headers.map((header, colIdx) => {
    const maxLength = Math.max(
      header.length,
      ...rows.map((row) => (row[selectedKeys[colIdx]] || "").length)
    );
    return { wch: Math.min(maxLength + 2, 50) };
  });
  ws["!cols"] = colWidths;

  // Create workbook
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);

  // Add metadata
  wb.Props = {
    Title: `CareTrack ${sheetName} Export`,
    Author: "CareTrack Management System",
    CreatedDate: new Date(),
  };

  // Download
  const safeName = fileName.endsWith(".xlsx") ? fileName : `${fileName}.xlsx`;

  XLSX.writeFile(wb, safeName);
}

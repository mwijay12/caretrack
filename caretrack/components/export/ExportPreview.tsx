"use client";

import { Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ExportRow } from "@/lib/export/exportTransformers";
import { ExportField } from "@/lib/export/exportFields";
import { cn } from "@/lib/utils";

interface ExportPreviewProps {
  rows: ExportRow[];
  selectedKeys: string[];
  fields: ExportField[];
  totalCount: number;
}

const PREVIEW_ROWS = 5;

export default function ExportPreview({
  rows,
  selectedKeys,
  fields,
  totalCount,
}: ExportPreviewProps) {
  const previewRows = rows.slice(0, PREVIEW_ROWS);

  if (selectedKeys.length === 0) {
    return (
      <div className="p-4 text-center">
        <p className="text-xs text-muted-foreground">
          Select at least one column to preview
        </p>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="p-4 text-center">
        <p className="text-xs text-muted-foreground">No data to preview</p>
      </div>
    );
  }

  return (
    <div className="space-y-2 p-3 bg-gray-50/50">
      {/* Preview header */}
      <div className="flex items-center gap-2">
        <Eye className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="text-xs font-semibold text-gray-700">
          Data Preview
        </span>
        <Badge
          variant="outline"
          className="text-[10px] bg-gray-100 text-gray-500 border-gray-200"
        >
          First {Math.min(PREVIEW_ROWS, rows.length)} of {totalCount} rows
        </Badge>
      </div>

      {/* Preview table */}
      <ScrollArea className="w-full rounded-lg border border-gray-200 bg-white">
        <div className="min-w-max">
          <table className="w-full text-xs border-collapse">
            {/* Header */}
            <thead>
              <tr className="bg-gray-100/70 border-b border-gray-200">
                <th className="text-left px-2 py-1.5 text-[10px] font-semibold text-muted-foreground w-8 border-r border-gray-200">
                  #
                </th>
                {selectedKeys.map((key) => {
                  const field = fields.find((f) => f.key === key);
                  return (
                    <th
                      key={key}
                      className="text-left px-3 py-1.5 text-[10px] font-semibold text-gray-700 whitespace-nowrap border-r border-gray-200 last:border-0"
                    >
                      {field?.label || key}
                    </th>
                  );
                })}
              </tr>
            </thead>

            {/* Rows */}
            <tbody>
              {previewRows.map((row, i) => (
                <tr
                  key={i}
                  className={cn(
                    "border-b border-gray-100 last:border-0",
                    i % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                  )}
                >
                  <td className="px-2 py-1.5 text-[10px] text-muted-foreground border-r border-gray-100">
                    {i + 1}
                  </td>
                  {selectedKeys.map((key) => (
                    <td
                      key={key}
                      className="px-3 py-1.5 text-xs text-gray-700 max-w-[200px] border-r border-gray-100 last:border-0"
                    >
                      <span
                        className="block truncate"
                        title={row[key] || "—"}
                      >
                        {row[key] || (
                          <span className="text-gray-300 italic">—</span>
                        )}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ScrollArea>

      {/* Row count note */}
      {rows.length > PREVIEW_ROWS && (
        <p className="text-[10px] text-muted-foreground text-center">
          + {rows.length - PREVIEW_ROWS} more row
          {rows.length - PREVIEW_ROWS === 1 ? "" : "s"} will be included in the exported file
        </p>
      )}
    </div>
  );
}

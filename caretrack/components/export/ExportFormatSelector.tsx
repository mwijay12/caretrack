"use client";

import { FileText, Table2 } from "lucide-react";
import { ExportFormat } from "@/constants";
import { cn } from "@/lib/utils";

interface ExportFormatSelectorProps {
  value: ExportFormat;
  onChange: (format: ExportFormat) => void;
}

const FORMATS = [
  {
    id: "csv" as ExportFormat,
    label: "CSV",
    sublabel: "Comma Separated Values",
    description: "Universal format — opens in Excel, Google Sheets, Numbers",
    icon: FileText,
  },
  {
    id: "xlsx" as ExportFormat,
    label: "Excel",
    sublabel: "Microsoft Excel (.xlsx)",
    description: "Native Excel spreadsheet with auto column width formatting",
    icon: Table2,
  },
];

export default function ExportFormatSelector({
  value,
  onChange,
}: ExportFormatSelectorProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      {FORMATS.map((fmt) => {
        const Icon = fmt.icon;
        const isSelected = value === fmt.id;

        return (
          <button
            key={fmt.id}
            type="button"
            onClick={() => onChange(fmt.id)}
            className={cn(
              "flex items-start gap-3 p-3 rounded-xl border-2 text-left",
              "transition-all duration-150 cursor-pointer",
              isSelected
                ? "border-brand-500 bg-brand-50/60 shadow-xs"
                : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
            )}
          >
            {/* Icon */}
            <div
              className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5",
                isSelected
                  ? "bg-brand-600 text-white"
                  : "bg-gray-100 text-gray-500"
              )}
            >
              <Icon className="w-4 h-4" />
            </div>

            {/* Labels */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "text-xs font-bold",
                    isSelected ? "text-brand-800" : "text-gray-900"
                  )}
                >
                  {fmt.label}
                </span>
                {isSelected && (
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-600" />
                )}
              </div>
              <p className="text-[11px] text-muted-foreground mt-0.5 leading-tight">
                {fmt.description}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

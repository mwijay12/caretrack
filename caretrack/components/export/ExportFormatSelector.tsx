"use client";

import { FileText, Table2, Check, FileCheck } from "lucide-react";
import { ExportFormat } from "@/constants";
import { cn } from "@/lib/utils";

interface ExportFormatSelectorProps {
  value: ExportFormat;
  onChange: (format: ExportFormat) => void;
}

const FORMATS = [
  {
    id: "xlsx" as ExportFormat,
    label: "Excel Spreadsheet",
    sublabel: "Microsoft Excel (.xlsx)",
    description: "Styled spreadsheet with colored headers, borders & auto-widths",
    badge: "Recommended",
    badgeColor: "bg-emerald-100 text-emerald-700",
    icon: Table2,
    iconColor: "text-emerald-600",
    activeClass:
      "border-emerald-400 bg-emerald-50/80 shadow-sm shadow-emerald-100",
    idleClass:
      "border-gray-200 hover:border-emerald-200 hover:bg-emerald-50/40",
  },
  {
    id: "csv" as ExportFormat,
    label: "CSV Spreadsheet",
    sublabel: "Comma Separated Values",
    description: "Universal data format — opens in Excel, Google Sheets & Numbers",
    badge: "Universal",
    badgeColor: "bg-sky-100 text-sky-700",
    icon: FileText,
    iconColor: "text-sky-600",
    activeClass:
      "border-sky-400 bg-sky-50/80 shadow-sm shadow-sky-100",
    idleClass:
      "border-gray-200 hover:border-sky-200 hover:bg-sky-50/40",
  },
  {
    id: "doc" as ExportFormat,
    label: "Official Center Document",
    sublabel: "Letterhead & Detailed Dossier",
    description: "Formatted document with official center details, mission, founder, & verified tables",
    badge: "Official Brief",
    badgeColor: "bg-violet-100 text-violet-700",
    icon: FileCheck,
    iconColor: "text-violet-600",
    activeClass:
      "border-violet-400 bg-violet-50/80 shadow-sm shadow-violet-100",
    idleClass:
      "border-gray-200 hover:border-violet-200 hover:bg-violet-50/40",
  },
] as const;

export default function ExportFormatSelector({
  value,
  onChange,
}: ExportFormatSelectorProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
      {FORMATS.map((fmt) => {
        const Icon = fmt.icon;
        const isSelected = value === fmt.id;

        return (
          <button
            key={fmt.id}
            type="button"
            onClick={() => onChange(fmt.id)}
            className={cn(
              "relative flex items-start gap-3 p-3 rounded-xl border-2 text-left",
              "transition-all duration-200 cursor-pointer group",
              isSelected ? fmt.activeClass : fmt.idleClass
            )}
          >
            {/* Selected check mark */}
            {isSelected && (
              <span className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-white border-2 border-current flex items-center justify-center">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </span>
            )}

            {/* Icon */}
            <div
              className={cn(
                "w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 transition-all",
                isSelected ? "bg-white shadow-sm" : "bg-gray-100 group-hover:bg-white"
              )}
            >
              <Icon className={cn("w-4 h-4", fmt.iconColor)} />
            </div>

            {/* Labels */}
            <div className="flex-1 min-w-0 pr-3">
              <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                <span
                  className={cn(
                    "text-xs font-bold",
                    isSelected ? "text-gray-900" : "text-gray-700"
                  )}
                >
                  {fmt.label}
                </span>
              </div>
              <p
                className={cn(
                  "text-[10px] font-mono leading-tight mb-1",
                  isSelected ? "text-gray-700" : "text-gray-500"
                )}
              >
                {fmt.sublabel}
              </p>
              <p className="text-[10px] text-muted-foreground leading-snug line-clamp-2">
                {fmt.description}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

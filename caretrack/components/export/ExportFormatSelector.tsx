"use client";

import { FileText, Table2, Check, FileCheck } from "lucide-react";
import { ExportFormat } from "@/constants";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";

interface ExportFormatSelectorProps {
  value: ExportFormat;
  onChange: (format: ExportFormat) => void;
}

export default function ExportFormatSelector({
  value,
  onChange,
}: ExportFormatSelectorProps) {
  const { isSwahili } = useLanguage();

  const formats = [
    {
      id: "xlsx" as ExportFormat,
      label: isSwahili ? "Jedwali la Excel" : "Excel Spreadsheet",
      sublabel: "Microsoft Excel (.xlsx)",
      description: isSwahili
        ? "Jedwali rasmi lenye vichwa vyenye rangi, mipaka na upana thabiti"
        : "Styled spreadsheet with colored headers, borders & auto-widths",
      icon: Table2,
      iconColor: "text-blue-600",
      activeClass: "border-blue-500 bg-blue-50/70 shadow-xs",
      idleClass: "border-gray-200 hover:border-blue-200 hover:bg-blue-50/30",
    },
    {
      id: "csv" as ExportFormat,
      label: isSwahili ? "Jedwali la CSV" : "CSV Spreadsheet",
      sublabel: "Comma Separated Values",
      description: isSwahili
        ? "Muundo wa data wa jumla — unafunguka kwenye Excel na Google Sheets"
        : "Universal data format — opens in Excel, Google Sheets & Numbers",
      icon: FileText,
      iconColor: "text-blue-600",
      activeClass: "border-blue-500 bg-blue-50/70 shadow-xs",
      idleClass: "border-gray-200 hover:border-blue-200 hover:bg-blue-50/30",
    },
    {
      id: "doc" as ExportFormat,
      label: isSwahili ? "Waraka Rasmi wa Kituo" : "Official Center Document",
      sublabel: isSwahili ? "Kichwa cha Barua & Nyaraka Rasmi" : "Letterhead & Detailed Dossier",
      description: isSwahili
        ? "Waraka wenye taarifa za kituo, mwanzilishi, dira, na majedwali yaliyothibitishwa"
        : "Formatted document with official center details, mission, founder, & verified tables",
      icon: FileCheck,
      iconColor: "text-blue-600",
      activeClass: "border-blue-500 bg-blue-50/70 shadow-xs",
      idleClass: "border-gray-200 hover:border-blue-200 hover:bg-blue-50/30",
    },
  ];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
      {formats.map((fmt) => {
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

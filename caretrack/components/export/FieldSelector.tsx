"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ExportField } from "@/lib/export/exportFields";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";

interface FieldSelectorProps {
  fields: ExportField[];
  selectedKeys: string[];
  onToggle: (key: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
}

export default function FieldSelector({
  fields,
  selectedKeys,
  onToggle,
  onSelectAll,
  onDeselectAll,
}: FieldSelectorProps) {
  const { t, isSwahili } = useLanguage();
  const allSelected = selectedKeys.length === fields.length;

  return (
    <div className="space-y-2.5">
      {/* Select all / none controls */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-700">
          {t("export_card_cols_title", "Columns to Export")}
        </span>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="text-[10px] bg-blue-50/50 text-blue-700 border-blue-200"
          >
            {isSwahili
              ? `${selectedKeys.length} kati ya ${fields.length} zimechaguliwa`
              : `${selectedKeys.length} of ${fields.length} selected`}
          </Badge>
          <button
            type="button"
            onClick={allSelected ? onDeselectAll : onSelectAll}
            className="text-xs text-blue-600 hover:text-blue-700 font-semibold hover:underline cursor-pointer"
          >
            {allSelected
              ? t("export_card_deselect_all", "Deselect all")
              : t("export_card_select_all", "Select all")}
          </button>
        </div>
      </div>

      {/* Field checkboxes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {fields.map((field) => {
          const isSelected = selectedKeys.includes(field.key);

          return (
            <label
              key={field.key}
              className={cn(
                "flex items-start gap-2.5 p-2.5 rounded-lg cursor-pointer",
                "border transition-colors duration-100",
                isSelected
                  ? "border-blue-200 bg-blue-50/40"
                  : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
              )}
            >
              <Checkbox
                checked={isSelected}
                onCheckedChange={() => onToggle(field.key)}
                className="mt-0.5 shrink-0 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
              />
              <div className="flex-1 min-w-0">
                <p
                  className={cn(
                    "text-xs font-medium leading-tight",
                    isSelected ? "text-brand-900" : "text-gray-700"
                  )}
                >
                  {field.label}
                </p>
                {field.description && (
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {field.description}
                  </p>
                )}
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ExportField } from "@/lib/export/exportFields";
import { cn } from "@/lib/utils";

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
  const allSelected = selectedKeys.length === fields.length;

  return (
    <div className="space-y-2.5">
      {/* Select all / none controls */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-700">
          Columns to Export
        </span>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="text-[10px] bg-gray-50 text-gray-500 border-gray-200"
          >
            {selectedKeys.length} of {fields.length} selected
          </Badge>
          <button
            type="button"
            onClick={allSelected ? onDeselectAll : onSelectAll}
            className="text-xs text-brand-600 hover:text-brand-700 font-semibold hover:underline"
          >
            {allSelected ? "Deselect all" : "Select all"}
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
                  ? "border-brand-200 bg-brand-50/40"
                  : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
              )}
            >
              <Checkbox
                checked={isSelected}
                onCheckedChange={() => onToggle(field.key)}
                className="mt-0.5 shrink-0 data-[state=checked]:bg-brand-600 data-[state=checked]:border-brand-600"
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

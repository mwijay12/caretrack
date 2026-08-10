"use client";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Lock, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReportField } from "@/types";
import { cn } from "@/lib/utils";

interface FieldRowProps {
  field: ReportField;
  onChange: (key: string, value: string) => void;
}

// Source badge config
const sourceConfig: Record<
  string,
  { label: string; class: string }
> = {
  auto: {
    label: "Auto",
    class: "bg-purple-50 text-purple-700 border-purple-200",
  },
  firestore: {
    label: "Live Data",
    class: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  calculated: {
    label: "Calculated",
    class: "bg-blue-50 text-blue-700 border-blue-200",
  },
  manual: {
    label: "Manual",
    class: "bg-amber-50 text-amber-700 border-amber-200",
  },
};

export default function FieldRow({
  field,
  onChange,
}: FieldRowProps) {
  const source = sourceConfig[field.source] || sourceConfig.manual;
  const hasChanged = field.value !== field.defaultValue;

  const handleReset = () => {
    onChange(field.key, field.defaultValue);
  };

  return (
    <div className="grid grid-cols-1 gap-1.5">
      {/* Label row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Label className="text-xs font-medium text-gray-700">
            {field.label}
          </Label>
          {/* Tag pill */}
          <code className="text-[10px] bg-gray-100 border border-gray-200 text-gray-500 px-1.5 py-0.5 rounded font-mono">
            {field.tag}
          </code>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Source badge */}
          <Badge
            variant="outline"
            className={cn("text-[10px] py-0 px-1.5", source.class)}
          >
            {source.label}
          </Badge>

          {/* Reset to default button — only if changed and editable */}
          {field.editable && hasChanged && field.defaultValue && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-5 w-5 text-gray-400 hover:text-violet-600"
              title="Reset to auto-filled value"
              onClick={handleReset}
            >
              <RefreshCw className="w-3 h-3" />
            </Button>
          )}
        </div>
      </div>

      {/* Input */}
      {field.multiline ? (
        <Textarea
          value={field.value}
          onChange={(e) => onChange(field.key, e.target.value)}
          placeholder={field.placeholder}
          disabled={!field.editable}
          rows={3}
          className={cn(
            "text-sm resize-none transition-colors",
            !field.editable &&
              "bg-gray-50 text-gray-500 cursor-not-allowed",
            hasChanged && field.editable &&
              "border-violet-300 bg-violet-50/30"
          )}
        />
      ) : (
        <div className="relative">
          <Input
            value={field.value}
            onChange={(e) => onChange(field.key, e.target.value)}
            placeholder={field.placeholder}
            disabled={!field.editable}
            className={cn(
              "text-sm h-9 transition-colors",
              !field.editable &&
                "bg-gray-50 text-gray-500 cursor-not-allowed pr-8",
              hasChanged && field.editable &&
                "border-violet-300 bg-violet-50/30"
            )}
          />
          {!field.editable && (
            <Lock className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400" />
          )}
        </div>
      )}
    </div>
  );
}

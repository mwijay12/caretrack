"use client";

import {
  Building2,
  Calendar,
  Users,
  Baby,
  UserCheck,
  UserPen,
  PenLine,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import FieldRow from "./FieldRow";
import { ReportFieldGroup } from "@/types";
import { cn } from "@/lib/utils";

const iconMap: Record<string, React.ElementType> = {
  Building2,
  Calendar,
  Users,
  Baby,
  UserCheck,
  UserPen,
  PenLine,
};

interface FieldGroupProps {
  group: ReportFieldGroup;
  onFieldChange: (key: string, value: string) => void;
  defaultOpen?: boolean;
}

export default function FieldGroup({
  group,
  onFieldChange,
  defaultOpen = false,
}: FieldGroupProps) {
  const Icon = iconMap[group.icon] || PenLine;

  // Count filled fields in this group
  const filledCount = group.fields.filter(
    (f) => f.value.trim().length > 0
  ).length;
  const totalCount = group.fields.length;
  const allFilled = filledCount === totalCount;

  return (
    <Accordion
      type="single"
      collapsible
      defaultValue={defaultOpen ? group.id : undefined}
      className="border rounded-xl bg-white shadow-sm overflow-hidden"
    >
      <AccordionItem value={group.id} className="border-none">
        <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-gray-50/80 transition-colors [&[data-state=open]]:bg-violet-50/40">
          <div className="flex items-center gap-3 flex-1 text-left">
            {/* Icon */}
            <div className="w-9 h-9 rounded-lg bg-violet-100 flex items-center justify-center shrink-0">
              <Icon className="w-4.5 h-4.5 text-violet-600" />
            </div>

            {/* Title + desc */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-gray-900">
                  {group.label}
                </span>
                {/* Completion indicator */}
                <Badge
                  variant="outline"
                  className={cn(
                    "text-[10px] py-0 px-1.5 font-mono shrink-0",
                    allFilled
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-gray-50 text-gray-500 border-gray-200"
                  )}
                >
                  {filledCount}/{totalCount}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                {group.description}
              </p>
            </div>
          </div>
        </AccordionTrigger>

        <AccordionContent className="px-5 pb-5 pt-1">
          <div className="space-y-5 divide-y divide-gray-100">
            {group.fields.map((field, index) => (
              <div
                key={field.key}
                className={index > 0 ? "pt-5" : ""}
              >
                <FieldRow
                  field={field}
                  onChange={onFieldChange}
                />
              </div>
            ))}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

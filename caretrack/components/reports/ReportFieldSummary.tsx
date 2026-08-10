"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ReportFieldSummaryProps {
  reportData: Record<string, string>;
}

const SUMMARY_GROUPS = [
  {
    label: "Center Info",
    color: "blue",
    keys: [
      "center_name",
      "center_address",
      "center_phone",
      "center_email",
    ],
  },
  {
    label: "Date Info",
    color: "purple",
    keys: [
      "report_date",
      "report_month",
      "report_year",
      "report_month_year",
    ],
  },
  {
    label: "Children Summary",
    color: "green",
    keys: [
      "total_children",
      "total_boys",
      "total_girls",
      "new_admissions_this_month",
    ],
  },
  {
    label: "Child Profile",
    color: "teal",
    keys: [
      "child_name",
      "child_dob",
      "child_age",
      "child_gender",
      "child_admission_date",
      "child_health_notes",
      "child_education_level",
    ],
  },
  {
    label: "Staff Summary",
    color: "orange",
    keys: ["total_staff", "staff_list"],
  },
  {
    label: "Author",
    color: "gray",
    keys: ["filled_by", "filled_by_role"],
  },
  {
    label: "Custom Fields",
    color: "yellow",
    keys: [
      "custom_notes",
      "custom_field_1",
      "custom_field_2",
      "custom_field_3",
    ],
  },
];

const FIELD_LABELS: Record<string, string> = {
  center_name: "Center Name",
  center_address: "Address",
  center_phone: "Phone",
  center_email: "Email",
  report_date: "Report Date",
  report_month: "Month",
  report_year: "Year",
  report_month_year: "Month & Year",
  total_children: "Total Children",
  total_boys: "Boys",
  total_girls: "Girls",
  new_admissions_this_month: "New Admissions",
  child_name: "Child Name",
  child_dob: "Date of Birth",
  child_age: "Age",
  child_gender: "Gender",
  child_admission_date: "Admission Date",
  child_health_notes: "Health Notes",
  child_education_level: "Education Level",
  total_staff: "Total Staff",
  staff_list: "Staff Names",
  filled_by: "Prepared By",
  filled_by_role: "Role",
  custom_notes: "General Notes",
  custom_field_1: "Custom Field 1",
  custom_field_2: "Custom Field 2",
  custom_field_3: "Custom Field 3",
};

const colorConfig: Record<
  string,
  { badge: string; dot: string }
> = {
  blue: {
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-400",
  },
  purple: {
    badge: "bg-purple-50 text-purple-700 border-purple-200",
    dot: "bg-purple-400",
  },
  green: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-400",
  },
  teal: {
    badge: "bg-teal-50 text-teal-700 border-teal-200",
    dot: "bg-teal-400",
  },
  orange: {
    badge: "bg-orange-50 text-orange-700 border-orange-200",
    dot: "bg-orange-400",
  },
  gray: {
    badge: "bg-gray-100 text-gray-600 border-gray-200",
    dot: "bg-gray-400",
  },
  yellow: {
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-400",
  },
};

export default function ReportFieldSummary({
  reportData,
}: ReportFieldSummaryProps) {
  return (
    <div className="space-y-4">
      {SUMMARY_GROUPS.map((group) => {
        const filledKeys = group.keys.filter(
          (k) => reportData[k]?.trim()
        );
        if (filledKeys.length === 0) return null;

        const colors =
          colorConfig[group.color] || colorConfig.gray;

        return (
          <div key={group.label}>
            {/* Group label */}
            <div className="flex items-center gap-2 mb-2">
              <div
                className={cn(
                  "w-2 h-2 rounded-full",
                  colors.dot
                )}
              />
              <Badge
                variant="outline"
                className={cn("text-xs", colors.badge)}
              >
                {group.label}
              </Badge>
            </div>

            {/* Field rows */}
            <div className="rounded-lg border border-gray-100 overflow-hidden divide-y divide-gray-50">
              {filledKeys.map((key) => (
                <div
                  key={key}
                  className="flex items-start gap-3 px-4 py-2.5 bg-white hover:bg-gray-50/50 transition-colors"
                >
                  <span className="text-xs text-muted-foreground w-36 shrink-0 pt-0.5 font-medium">
                    {FIELD_LABELS[key] || key}
                  </span>
                  <span className="text-xs text-gray-800 flex-1 break-words leading-relaxed">
                    {reportData[key]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

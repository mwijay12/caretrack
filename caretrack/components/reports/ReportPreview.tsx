"use client";

import { forwardRef } from "react";
import { GeneratedReport } from "@/types";
import { format, parseISO } from "date-fns";

interface ReportPreviewProps {
  report: GeneratedReport;
  centerName?: string;
}

const FIELD_GROUPS = [
  {
    id: "center_info",
    label: "Center Information",
    keys: [
      "center_name",
      "center_address",
      "center_phone",
      "center_email",
    ],
  },
  {
    id: "date_info",
    label: "Report Date",
    keys: [
      "report_date",
      "report_month",
      "report_year",
      "report_month_year",
    ],
  },
  {
    id: "children_summary",
    label: "Children Summary",
    keys: [
      "total_children",
      "total_boys",
      "total_girls",
      "new_admissions_this_month",
    ],
  },
  {
    id: "selected_child",
    label: "Child Profile",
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
    id: "staff_summary",
    label: "Staff Summary",
    keys: ["total_staff", "staff_list"],
  },
  {
    id: "report_author",
    label: "Report Author",
    keys: ["filled_by", "filled_by_role"],
  },
  {
    id: "custom_fields",
    label: "Additional Notes",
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
  new_admissions_this_month: "New Admissions (This Month)",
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

const ReportPreview = forwardRef<HTMLDivElement, ReportPreviewProps>(
  ({ report, centerName }, ref) => {
    const data = report.reportData || {};

    const formatGeneratedDate = () => {
      try {
        return format(
          parseISO(report.generatedAt),
          "dd MMMM yyyy 'at' HH:mm"
        );
      } catch {
        return report.generatedAt;
      }
    };

    return (
      <div
        ref={ref}
        className="bg-white rounded-xl shadow-sm border border-gray-200"
        style={{
          fontFamily: "Georgia, 'Times New Roman', serif",
          minWidth: "600px",
          maxWidth: "800px",
          margin: "0 auto",
          padding: "48px",
          color: "#1a1a1a",
        }}
      >
        {/* Report header */}
        <div
          style={{
            borderBottom: "3px solid #1d4ed8",
            paddingBottom: "24px",
            marginBottom: "32px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
            }}
          >
            <div>
              <h1
                style={{
                  fontSize: "22px",
                  fontWeight: "700",
                  color: "#1d4ed8",
                  margin: "0 0 4px 0",
                  letterSpacing: "-0.3px",
                }}
              >
                {data["center_name"] ||
                  centerName ||
                  "CareTrack Children's Center"}
              </h1>
              {data["center_address"] && (
                <p
                  style={{
                    fontSize: "12px",
                    color: "#6b7280",
                    margin: "0",
                  }}
                >
                  {data["center_address"]}
                </p>
              )}
              {data["center_phone"] && (
                <p
                  style={{
                    fontSize: "12px",
                    color: "#6b7280",
                    margin: "2px 0 0 0",
                  }}
                >
                  {data["center_phone"]}
                  {data["center_email"] && ` · ${data["center_email"]}`}
                </p>
              )}
            </div>

            <div
              style={{
                background: "#eff6ff",
                border: "1px solid #bfdbfe",
                borderRadius: "8px",
                padding: "8px 14px",
                textAlign: "center",
              }}
            >
              <p
                style={{
                  fontSize: "10px",
                  fontWeight: "700",
                  color: "#1d4ed8",
                  margin: "0",
                  letterSpacing: "1px",
                  textTransform: "uppercase",
                  fontFamily: "Arial, sans-serif",
                }}
              >
                CareTrack
              </p>
              <p
                style={{
                  fontSize: "9px",
                  color: "#6b7280",
                  margin: "2px 0 0 0",
                  fontFamily: "Arial, sans-serif",
                }}
              >
                Management System
              </p>
            </div>
          </div>

          <div
            style={{
              marginTop: "20px",
              padding: "12px 16px",
              background: "#f8fafc",
              borderRadius: "6px",
              borderLeft: "4px solid #1d4ed8",
            }}
          >
            <h2
              style={{
                fontSize: "16px",
                fontWeight: "600",
                color: "#111827",
                margin: "0 0 4px 0",
              }}
            >
              {report.templateName}
            </h2>
            <p
              style={{
                fontSize: "11px",
                color: "#6b7280",
                margin: "0",
                fontFamily: "Arial, sans-serif",
              }}
            >
              Generated {formatGeneratedDate()} · By{" "}
              {report.generatedByName || "Staff"}
              {report.selectedChildName &&
                ` · For: ${report.selectedChildName}`}
            </p>
          </div>
        </div>

        {/* Field groups */}
        {FIELD_GROUPS.map((group) => {
          const filledFields = group.keys.filter(
            (key) => data[key] && data[key].trim()
          );

          if (filledFields.length === 0) return null;

          return (
            <div key={group.id} style={{ marginBottom: "28px" }}>
              <h3
                style={{
                  fontSize: "12px",
                  fontWeight: "700",
                  color: "#1d4ed8",
                  textTransform: "uppercase",
                  letterSpacing: "0.8px",
                  margin: "0 0 12px 0",
                  fontFamily: "Arial, sans-serif",
                  borderBottom: "1px solid #e5e7eb",
                  paddingBottom: "6px",
                }}
              >
                {group.label}
              </h3>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    filledFields.length > 2 ? "1fr 1fr" : "1fr",
                  gap: "10px 24px",
                }}
              >
                {filledFields.map((key) => {
                  const isLongField =
                    key === "custom_notes" ||
                    key === "child_health_notes" ||
                    key === "staff_list";

                  return (
                    <div
                      key={key}
                      style={
                        isLongField ? { gridColumn: "1 / -1" } : {}
                      }
                    >
                      <p
                        style={{
                          fontSize: "10px",
                          fontWeight: "600",
                          color: "#6b7280",
                          textTransform: "uppercase",
                          letterSpacing: "0.5px",
                          margin: "0 0 3px 0",
                          fontFamily: "Arial, sans-serif",
                        }}
                      >
                        {FIELD_LABELS[key] || key}
                      </p>
                      <p
                        style={{
                          fontSize: "13px",
                          color: "#111827",
                          margin: "0",
                          lineHeight: "1.5",
                          whiteSpace: isLongField ? "pre-wrap" : "normal",
                        }}
                      >
                        {data[key]}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Footer */}
        <div
          style={{
            marginTop: "40px",
            paddingTop: "16px",
            borderTop: "1px solid #e5e7eb",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <p
            style={{
              fontSize: "10px",
              color: "#9ca3af",
              margin: "0",
              fontFamily: "Arial, sans-serif",
            }}
          >
            Generated by CareTrack · {data["center_name"] || ""}
          </p>
          <p
            style={{
              fontSize: "10px",
              color: "#9ca3af",
              margin: "0",
              fontFamily: "Arial, sans-serif",
            }}
          >
            {data["report_date"] || ""}
          </p>
        </div>
      </div>
    );
  }
);

ReportPreview.displayName = "ReportPreview";

export default ReportPreview;

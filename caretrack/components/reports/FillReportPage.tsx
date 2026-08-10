"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, FileEdit, AlertCircle, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import PageHeader from "@/components/shared/PageHeader";
import FieldGroup from "./FieldGroup";
import ChildSelector from "./ChildSelector";
import FillProgress from "./FillProgress";
import FillReportSkeleton from "./FillReportSkeleton";
import SaveDraftButton from "./SaveDraftButton";
import { getTemplateById } from "@/lib/firebase/reports";
import {
  fetchCenterSettings,
  fetchChildOptions,
  fetchChildrenStats,
  fetchStaffStats,
  buildFieldGroups,
  calculateCompletion,
  CenterSettings,
  ChildrenStats,
  StaffStats,
} from "@/lib/firebase/reportDataMapper";
import { ReportTemplate, ReportFieldGroup, ChildOption } from "@/types";
import { useAuthContext } from "@/context/AuthContext";
import { ROUTES } from "@/constants";

interface FillReportPageProps {
  templateId: string;
}

export default function FillReportPage({ templateId }: FillReportPageProps) {
  const router = useRouter();
  const { profile } = useAuthContext();

  const [template, setTemplate] = useState<ReportTemplate | null>(null);
  const [childrenOptions, setChildrenOptions] = useState<ChildOption[]>([]);
  const [selectedChild, setSelectedChild] = useState<ChildOption | null>(null);
  const [fieldGroups, setFieldGroups] = useState<ReportFieldGroup[]>([]);

  // Cached raw stats for re-building groups on child select
  const [centerSettings, setCenterSettings] = useState<CenterSettings | null>(null);
  const [childrenStats, setChildrenStats] = useState<ChildrenStats | null>(null);
  const [staffStats, setStaffStats] = useState<StaffStats | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ── Load initial template and Firestore data ──────────────────────────────
  const loadData = useCallback(async () => {
    if (!templateId) return;

    try {
      setLoading(true);
      setError(null);

      // Fetch template details
      const tmpl = await getTemplateById(templateId);
      if (!tmpl) {
        setError("Report template not found.");
        setLoading(false);
        return;
      }
      setTemplate(tmpl);

      // Fetch live data in parallel
      const [center, cStats, sStats, childOpts] = await Promise.all([
        fetchCenterSettings(),
        fetchChildrenStats(),
        fetchStaffStats(),
        fetchChildOptions(),
      ]);

      setCenterSettings(center);
      setChildrenStats(cStats);
      setStaffStats(sStats);
      setChildrenOptions(childOpts);

      // Build initial field groups
      const groups = await buildFieldGroups(
        center,
        cStats,
        sStats,
        {
          name: profile?.name || "Staff Member",
          role: profile?.role || "assistant",
        },
        null
      );

      setFieldGroups(groups);
    } catch (err) {
      const errorObj = err as Error;
      setError(errorObj.message || "Failed to load report data.");
    } finally {
      setLoading(false);
    }
  }, [templateId, profile]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ── Handle child selection ───────────────────────────────────────────────
  const handleChildSelect = async (child: ChildOption | null) => {
    setSelectedChild(child);

    if (centerSettings && childrenStats && staffStats) {
      const updatedGroups = await buildFieldGroups(
        centerSettings,
        childrenStats,
        staffStats,
        {
          name: profile?.name || "Staff Member",
          role: profile?.role || "assistant",
        },
        child
      );

      // Preserve existing manual inputs while updating child fields
      setFieldGroups((prevGroups) => {
        return updatedGroups.map((newGroup) => {
          const prevGroup = prevGroups.find((g) => g.id === newGroup.id);
          if (!prevGroup) return newGroup;

          return {
            ...newGroup,
            fields: newGroup.fields.map((newField) => {
              // If it's a child field, use the new child value
              if (newGroup.id === "selected_child") return newField;

              // Otherwise preserve any user edits from prevGroup
              const prevField = prevGroup.fields.find(
                (f) => f.key === newField.key
              );
              return prevField ? { ...newField, value: prevField.value } : newField;
            }),
          };
        });
      });
    }
  };

  // ── Handle individual field edits ────────────────────────────────────────
  const handleFieldChange = (key: string, value: string) => {
    setFieldGroups((prevGroups) =>
      prevGroups.map((group) => ({
        ...group,
        fields: group.fields.map((field) =>
          field.key === key ? { ...field, value } : field
        ),
      }))
    );
  };

  // ── Compute completion percentage ────────────────────────────────────────
  const completionPercentage = calculateCompletion(fieldGroups);

  // ── Loading state ─────────────────────────────────────────────────────────
  if (loading) {
    return <FillReportSkeleton />;
  }

  // ── Error state ───────────────────────────────────────────────────────────
  if (error || !template) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
          <AlertCircle className="w-8 h-8 text-red-400" />
        </div>
        <div className="text-center max-w-md">
          <h2 className="text-lg font-bold text-gray-900 mb-1">
            Template Error
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            {error || "The requested template could not be found."}
          </p>
          <Button
            onClick={() => router.push(ROUTES.REPORTS)}
            variant="outline"
            size="sm"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Reports
          </Button>
        </div>
      </div>
    );
  }

  // ── Form view ─────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 pb-12">
      {/* Back link */}
      <div>
        <Link
          href={ROUTES.REPORTS}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-violet-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Reports
        </Link>
      </div>

      {/* Page Header */}
      <PageHeader
        title={`Fill Report: ${template.name}`}
        description="Review auto-populated fields from Firestore data, edit values if needed, and save your draft."
        icon={FileEdit}
        action={
          <Badge
            variant="outline"
            className="text-xs uppercase font-mono px-2.5 py-1 bg-violet-50 text-violet-700 border-violet-200"
          >
            <FileText className="w-3.5 h-3.5 mr-1 inline" />
            {template.fileType} Template
          </Badge>
        }
      />

      {/* Child Selector */}
      <ChildSelector
        options={childrenOptions}
        selectedChild={selectedChild}
        onSelect={handleChildSelect}
      />

      {/* Progress indicator */}
      <FillProgress percentage={completionPercentage} />

      {/* Grouped Field Accordions */}
      <div className="space-y-4">
        {fieldGroups.map((group, index) => (
          <FieldGroup
            key={group.id}
            group={group}
            onFieldChange={handleFieldChange}
            defaultOpen={index === 0 || index === 3} // Open Center Info & Selected Child by default
          />
        ))}
      </div>

      {/* Save Action Bar */}
      <div className="sticky bottom-4 z-10 flex items-center justify-between p-4 bg-white/95 backdrop-blur border shadow-lg rounded-xl">
        <div className="text-xs text-muted-foreground">
          <span className="font-semibold text-gray-700">
            {completionPercentage}% complete
          </span>{" "}
          · Fields are auto-saved locally in this form
        </div>

        <SaveDraftButton
          template={template}
          fieldGroups={fieldGroups}
          selectedChild={selectedChild}
          centerName={centerSettings?.centerName}
        />
      </div>
    </div>
  );
}

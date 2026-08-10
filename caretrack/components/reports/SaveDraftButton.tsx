"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Save, Loader2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { createGeneratedReport } from "@/lib/firebase/generatedReports";
import { extractReportData } from "@/lib/firebase/reportDataMapper";
import { ReportFieldGroup, ReportTemplate, ChildOption } from "@/types";
import { useAuthContext } from "@/context/AuthContext";
import { ROUTES } from "@/constants";

interface SaveDraftButtonProps {
  template: ReportTemplate;
  fieldGroups: ReportFieldGroup[];
  selectedChild: ChildOption | null;
  centerName?: string;
}

export default function SaveDraftButton({
  template,
  fieldGroups,
  selectedChild,
  centerName,
}: SaveDraftButtonProps) {
  const router = useRouter();
  const { user, profile } = useAuthContext();
  const [isSaving, setIsSaving] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [savedReportId, setSavedReportId] = useState<string | null>(null);

  const handleSaveDraft = async () => {
    if (!user) {
      toast.error("You must be logged in to save a report draft.");
      return;
    }

    setIsSaving(true);
    try {
      const reportData = extractReportData(fieldGroups);

      const reportId = await createGeneratedReport({
        templateId: template.id,
        templateName: template.name,
        generatedBy: user.uid,
        generatedByName: profile?.name || user.email || "Unknown User",
        selectedChildId: selectedChild?.id || "",
        selectedChildName: selectedChild?.name || "",
        reportData,
        centerName: centerName || "CareTrack Children's Center",
      });

      setSavedReportId(reportId);
      setIsSaving(false);
      setSuccessDialogOpen(true);
    } catch (error) {
      const errorObj = error as Error;
      toast.error(errorObj.message || "Failed to save draft.");
      setIsSaving(false);
    }
  };

  return (
    <>
      <Button
        onClick={handleSaveDraft}
        disabled={isSaving}
        className="bg-violet-600 hover:bg-violet-700 text-white shadow-sm gap-2 min-w-[160px]"
      >
        {isSaving ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Saving Draft...
          </>
        ) : (
          <>
            <Save className="w-4 h-4" />
            Save Report Draft
          </>
        )}
      </Button>

      {/* Success Modal */}
      <Dialog open={successDialogOpen} onOpenChange={setSuccessDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center mb-2">
              <Save className="w-6 h-6 text-emerald-600" />
            </div>
            <DialogTitle className="text-xl font-bold text-gray-900">
              Report Draft Saved!
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-600 leading-relaxed">
              Your draft for{" "}
              <span className="font-semibold text-gray-900">
                &quot;{template.name}&quot;
              </span>{" "}
              has been saved to Firestore. You can return to edit or export it at any time.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex-col sm:flex-row gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => router.push(ROUTES.REPORTS)}
              className="w-full sm:w-auto"
            >
              Back to Reports
            </Button>
            <Button
              onClick={() => {
                if (savedReportId) {
                  router.push(`${ROUTES.REPORTS}?export=${savedReportId}`);
                } else {
                  router.push(ROUTES.REPORTS);
                }
              }}
              className="bg-violet-600 hover:bg-violet-700 text-white w-full sm:w-auto gap-1.5"
            >
              Go to Generated Reports
              <ArrowRight className="w-4 h-4" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

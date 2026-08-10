"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, FileCheck, RefreshCw, ShieldAlert } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import PDFReportForm from "./PDFReportForm";
import PDFPreviewPanel from "./PDFPreviewPanel";
import { Button } from "@/components/ui/button";
import { usePDFReport } from "@/hooks/usePDFReport";
import { useAuthContext } from "@/context/AuthContext";
import { ROUTES } from "@/constants";

import LayoutDesignerPanel from "./LayoutDesignerPanel";
import { useLayoutConfig } from "@/hooks/useLayoutConfig";

export default function PDFBuilderPage() {
  const router = useRouter();
  const { isManager, loading: authLoading } = useAuthContext();
  const layoutState = useLayoutConfig();
  const {
    children,
    staff,
    loading: dataLoading,
    formState,
    updateForm,
    pdfData,
    refresh,
  } = usePDFReport();

  const fullPdfData = {
    ...pdfData,
    layoutConfig: layoutState.config,
  };

  // Guard — Only managers can build & generate report templates
  if (!authLoading && !isManager) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center px-4">
        <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center">
          <ShieldAlert className="w-8 h-8 text-amber-600" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">
            Access Restricted
          </h2>
          <p className="text-sm text-muted-foreground max-w-sm mb-4">
            Only managers have permission to access the PDF Report Builder.
          </p>
          <Button
            variant="outline"
            onClick={() => router.push(ROUTES.REPORTS)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Reports
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Navigation breadcrumb */}
      <div>
        <Link
          href={ROUTES.REPORTS}
          className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-brand-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Reports Overview
        </Link>
      </div>

      {/* Page Header */}
      <PageHeader
        title="PDF Report Builder & Designer"
        description="Design custom report layouts, select themes, edit colors, and generate print-ready PDFs."
        icon={FileCheck}
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={refresh}
            disabled={dataLoading}
            className="text-xs"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 mr-1.5 ${dataLoading ? "animate-spin" : ""}`}
            />
            Reload Data
          </Button>
        }
      />

      {/* Split view grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column — Layout Designer + Form Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <LayoutDesignerPanel {...layoutState} />

          <PDFReportForm
            formState={formState}
            onUpdate={updateForm}
            totalChildrenCount={children.length}
            totalStaffCount={staff.length}
          />
        </div>

        {/* Right column — Live PDF Preview (7 cols) */}
        <div className="lg:col-span-7">
          <div className="sticky top-20">
            <PDFPreviewPanel data={fullPdfData} loadingData={dataLoading} />
          </div>
        </div>
      </div>
    </div>
  );
}

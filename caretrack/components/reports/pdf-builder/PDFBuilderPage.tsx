"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  FileCheck,
  RefreshCw,
  ShieldAlert,
  Columns2,
  Maximize2,
  Sliders,
  Eye,
} from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import PDFReportForm from "./PDFReportForm";
import PDFPreviewPanel from "./PDFPreviewPanel";
import { Button } from "@/components/ui/button";
import { usePDFReport } from "@/hooks/usePDFReport";
import { useAuthContext } from "@/context/AuthContext";
import { ROUTES } from "@/constants";
import LayoutDesignerPanel from "./LayoutDesignerPanel";
import { useLayoutConfig } from "@/hooks/useLayoutConfig";

type ViewMode = "split" | "preview" | "designer";

export default function PDFBuilderPage() {
  const router = useRouter();
  const { isManager, loading: authLoading } = useAuthContext();
  const [viewMode, setViewMode] = useState<ViewMode>("split");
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
          <div className="flex items-center gap-2 flex-wrap">
            {/* View Mode Switcher */}
            <div className="hidden sm:flex items-center border border-gray-200 rounded-xl p-1 bg-gray-100 shadow-2xs">
              <button
                type="button"
                onClick={() => setViewMode("split")}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === "split"
                    ? "bg-white text-gray-900 shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
                title="Side by side layout"
              >
                <Columns2 className="w-3.5 h-3.5" />
                <span>Split View</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("preview")}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === "preview"
                    ? "bg-white text-brand-700 shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
                title="Full width large PDF preview"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Full Preview</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("designer")}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === "designer"
                    ? "bg-white text-gray-900 shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
                title="Full width form designer"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Form Designer</span>
              </button>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={refresh}
              disabled={dataLoading}
              className="text-xs h-9 gap-1.5"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${dataLoading ? "animate-spin" : ""}`}
              />
              Reload Data
            </Button>
          </div>
        }
      />

      {/* Dynamic Grid Layout */}
      {viewMode === "split" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Left column — Layout Designer + Form Controls (5 cols) */}
          <div className="xl:col-span-5 space-y-6">
            <LayoutDesignerPanel {...layoutState} />

            <PDFReportForm
              formState={formState}
              onUpdate={updateForm}
              totalChildrenCount={children.length}
              totalStaffCount={staff.length}
            />
          </div>

          {/* Right column — Live PDF Preview (7 cols) */}
          <div className="xl:col-span-7">
            <div className="sticky top-20">
              <PDFPreviewPanel data={fullPdfData} loadingData={dataLoading} />
            </div>
          </div>
        </div>
      )}

      {viewMode === "preview" && (
        <div className="space-y-6">
          <div className="w-full">
            <PDFPreviewPanel
              data={fullPdfData}
              loadingData={dataLoading}
              isFullWidth={true}
            />
          </div>
        </div>
      )}

      {viewMode === "designer" && (
        <div className="max-w-4xl mx-auto space-y-6">
          <LayoutDesignerPanel {...layoutState} />

          <PDFReportForm
            formState={formState}
            onUpdate={updateForm}
            totalChildrenCount={children.length}
            totalStaffCount={staff.length}
          />
        </div>
      )}
    </div>
  );
}

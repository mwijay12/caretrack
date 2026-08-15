"use client";

import {
  useEffect,
  useState,
  useRef,
  useCallback,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  Clock,
  User,
  Baby,
  CheckCircle2,
  Eye,
  FileOutput,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import ReportPreview from "./ReportPreview";
import ReportFieldSummary from "./ReportFieldSummary";
import ExportActions from "./ExportActions";
import ExportSkeleton from "./ExportSkeleton";
import {
  getGeneratedReportById,
  markReportComplete,
} from "@/lib/firebase/generatedReports";
import { getTemplateById } from "@/lib/firebase/reports";
import { exportFilledDocx } from "@/lib/export/docxExporter";
import { exportElementAsPDF, exportElementAsPNG } from "@/lib/export/pdfExporter";
import { uploadExportedReport } from "@/lib/export/storageUploader";
import { GeneratedReport, ReportTemplate } from "@/types";
import { ROUTES } from "@/constants";
import { formatDate, cn } from "@/lib/utils";

interface ExportReportPageProps {
  reportId: string;
}

export default function ExportReportPage({
  reportId,
}: ExportReportPageProps) {
  const router = useRouter();
  const previewRef = useRef<HTMLDivElement>(null);

  // ── State ────────────────────────────────────────────────
  const [report, setReport] = useState<GeneratedReport | null>(null);
  const [template, setTemplate] = useState<ReportTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Export states
  const [isDocxExporting, setIsDocxExporting] = useState(false);
  const [isPdfExporting, setIsPdfExporting] = useState(false);
  const [isPngExporting, setIsPngExporting] = useState(false);
  const [docxExported, setDocxExported] = useState(false);
  const [pdfExported, setPdfExported] = useState(false);
  const [pngExported, setPngExported] = useState(false);
  const [docxProgress, setDocxProgress] = useState(0);
  const [pdfProgress, setPdfProgress] = useState(0);
  const [pngProgress, setPngProgress] = useState(0);

  // ── Load report + template ───────────────────────────────
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const reportData = await getGeneratedReportById(reportId);

      if (!reportData) {
        setError("Report draft not found. It may have been deleted.");
        return;
      }

      setReport(reportData);

      if (reportData.status === "complete") {
        setDocxExported(true);
      }

      if (reportData.templateId) {
        const templateData = await getTemplateById(reportData.templateId);
        setTemplate(templateData);
      }
    } catch (err) {
      const errorObj = err as Error;
      setError(errorObj.message || "Failed to load report data.");
    } finally {
      setLoading(false);
    }
  }, [reportId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ── Generate output filename ─────────────────────────────
  const getOutputFileName = () => {
    if (!report) return "caretrack_report";
    const rawName =
      report.templateName ||
      report.selectedChildName ||
      "generated_report";
    const templateName = String(rawName)
      .replace(/[^a-zA-Z0-9\s]/g, "")
      .replace(/\s+/g, "_")
      .substring(0, 40);
    const date = new Date().toISOString().slice(0, 10);
    return `${templateName || "report"}_${date}`;
  };

  // ── Export DOCX ──────────────────────────────────────────
  const handleExportDocx = async () => {
    if (!report) {
      toast.error("Cannot export — report data not loaded.");
      return;
    }

    if (!template || !template.fileURL) {
      toast.info("No DOCX template attached. Exporting visual PDF report instead.");
      handleExportPdf();
      return;
    }

    setIsDocxExporting(true);
    setDocxProgress(15);

    try {
      const progressInterval = setInterval(() => {
        setDocxProgress((prev) => (prev < 75 ? prev + 15 : prev));
      }, 300);

      const blob = await exportFilledDocx(
        template.fileURL,
        report.reportData || {},
        getOutputFileName()
      );

      clearInterval(progressInterval);
      setDocxProgress(90);

      // Try background upload to Storage and mark complete
      try {
        const uploadResult = await uploadExportedReport(
          blob,
          report.id,
          `${getOutputFileName()}.docx`
        );

        await markReportComplete(report.id, uploadResult);

        setReport((prev) =>
          prev
            ? {
                ...prev,
                status: "complete",
                fileURL: uploadResult.fileURL,
                storagePath: uploadResult.storagePath,
              }
            : prev
        );
      } catch {
        // Upload failed silently — download was already triggered for user
      }

      setDocxProgress(100);
      setDocxExported(true);
      toast.success("DOCX report downloaded successfully!");
    } catch (err) {
      const errorObj = err as Error;
      toast.error(errorObj.message || "Failed to generate DOCX file.");
    } finally {
      setIsDocxExporting(false);
      setTimeout(() => setDocxProgress(0), 1000);
    }
  };

  // ── Shared: clone element to off-screen div to bypass ScrollArea overflow:hidden
  const cloneForCapture = (): HTMLDivElement | null => {
    if (!previewRef.current) return null;
    // Create a detached wrapper at full natural size
    const wrapper = document.createElement("div");
    wrapper.style.cssText = [
      "position:fixed",
      "top:0",
      "left:-9999px",
      "width:860px",
      "z-index:-1",
      "background:#ffffff",
      "padding:0",
      "overflow:visible",
    ].join(";");
    const clone = previewRef.current.cloneNode(true) as HTMLElement;
    // Remove shadow/border so the PDF has clean edges
    clone.style.boxShadow = "none";
    clone.style.border = "none";
    clone.style.borderRadius = "0";
    clone.style.margin = "0";
    wrapper.appendChild(clone);
    document.body.appendChild(wrapper);
    return wrapper;
  };

  // ── Export PDF ───────────────────────────────────────────
  const handleExportPdf = async () => {
    if (!previewRef.current || !report) {
      toast.error("Cannot generate PDF — visual preview not ready.");
      return;
    }

    setIsPdfExporting(true);
    setPdfProgress(15);

    const offscreen = cloneForCapture();
    if (!offscreen) {
      toast.error("Failed to prepare capture area.");
      setIsPdfExporting(false);
      return;
    }

    try {
      setPdfProgress(40);

      await exportElementAsPDF(offscreen.firstElementChild as HTMLElement, {
        fileName: getOutputFileName(),
        margin: 10,
        quality: 3,
      });

      setPdfProgress(100);
      setPdfExported(true);
      toast.success("PDF report downloaded successfully!");

      if (report.status !== "complete") {
        try {
          await markReportComplete(report.id, {
            fileURL: report.fileURL || "",
            storagePath: report.storagePath || "",
          });
          setReport((prev) => (prev ? { ...prev, status: "complete" } : prev));
        } catch {
          // non-blocking
        }
      }
    } catch (err) {
      const errorObj = err as Error;
      toast.error(errorObj.message || "Failed to generate PDF file.");
    } finally {
      document.body.removeChild(offscreen);
      setIsPdfExporting(false);
      setTimeout(() => setPdfProgress(0), 1000);
    }
  };

  // ── Export PNG ───────────────────────────────────────────
  const handleExportPng = async () => {
    if (!previewRef.current || !report) {
      toast.error("Cannot generate PNG — visual preview not ready.");
      return;
    }

    setIsPngExporting(true);
    setPngProgress(30);

    const offscreen = cloneForCapture();
    if (!offscreen) {
      toast.error("Failed to prepare capture area.");
      setIsPngExporting(false);
      return;
    }

    try {
      setPngProgress(60);
      await exportElementAsPNG(
        offscreen.firstElementChild as HTMLElement,
        getOutputFileName(),
        3
      );
      setPngProgress(100);
      setPngExported(true);
      toast.success("PNG image downloaded successfully!");
    } catch (err) {
      const errorObj = err as Error;
      toast.error(errorObj.message || "Failed to generate PNG.");
    } finally {
      document.body.removeChild(offscreen);
      setIsPngExporting(false);
      setTimeout(() => setPngProgress(0), 1000);
    }
  };


  if (loading) return <ExportSkeleton />;

  if (error || !report) {
    return (
      <div className="space-y-6">
        <Link
          href={ROUTES.REPORTS}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-violet-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Reports
        </Link>
        <Card className="border border-red-200 bg-red-50">
          <CardContent className="p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">
                Report Not Found
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                {error || "The requested report draft could not be found."}
              </p>
            </div>
            <Button
              onClick={() => router.push(ROUTES.REPORTS)}
              variant="outline"
              size="sm"
            >
              Return to Reports List
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isComplete = report.status === "complete";

  return (
    <div className="space-y-6 pb-12">
      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href={ROUTES.REPORTS}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-violet-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Reports
        </Link>

        {/* Edit draft button */}
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            router.push(`/dashboard/reports/fill/${report.templateId}`)
          }
          className="text-xs"
        >
          Edit Report Fields
        </Button>
      </div>

      {/* Header Info Card */}
      <Card className="border shadow-sm bg-gradient-to-r from-violet-50/50 to-white">
        <CardContent className="p-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center shrink-0">
                <FileOutput className="w-6 h-6 text-violet-600" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-bold text-gray-900">
                    {report.templateName}
                  </h1>
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px] uppercase font-mono px-2 py-0.5",
                      isComplete
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-amber-50 text-amber-700 border-amber-200"
                    )}
                  >
                    {isComplete ? (
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Exported
                      </span>
                    ) : (
                      "Draft"
                    )}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5" />
                    {report.generatedByName || "Staff"}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {formatDate(report.generatedAt)}
                  </span>
                  {report.selectedChildName && (
                    <span className="flex items-center gap-1 font-medium text-violet-700">
                      <Baby className="w-3.5 h-3.5" />
                      {report.selectedChildName}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Grid: Left Export Panel + Right Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column — Export Controls + Summary */}
        <div className="space-y-6">
          {/* Download Action Card */}
          <Card className="border shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                <FileOutput className="w-4 h-4 text-violet-600" />
                Export Options
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <ExportActions
                onExportDocx={handleExportDocx}
                onExportPdf={handleExportPdf}
                onExportPng={handleExportPng}
                isDocxExporting={isDocxExporting}
                isPdfExporting={isPdfExporting}
                isPngExporting={isPngExporting}
                docxExported={docxExported}
                pdfExported={pdfExported}
                pngExported={pngExported}
                docxProgress={docxProgress}
                pdfProgress={pdfProgress}
                pngProgress={pngProgress}
              />
            </CardContent>
          </Card>

          {/* Field Data Summary Card */}
          <Card className="border shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                <FileText className="w-4 h-4 text-violet-600" />
                Filled Field Data
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <ReportFieldSummary reportData={report.reportData || {}} />
            </CardContent>
          </Card>
        </div>

        {/* Right Column — HTML Report Preview */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-semibold text-gray-700">
                Visual Report Preview
              </span>
            </div>
            <span className="text-xs text-muted-foreground">
              A4 Printable Layout
            </span>
          </div>

          <Card className="border shadow-sm overflow-hidden bg-gray-100 p-4">
            <ScrollArea className="max-h-[800px] rounded-lg">
              <ReportPreview
                ref={previewRef}
                report={report}
                centerName={report.centerName}
              />
            </ScrollArea>
          </Card>
        </div>
      </div>
    </div>
  );
}

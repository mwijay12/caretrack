"use client";

import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { pdf } from "@react-pdf/renderer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PDFReportData } from "./CareTrackReportPDF";
import PDFDownloadButton from "./PDFDownloadButton";
import {
  Eye,
  Loader2,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  Sparkles,
  Printer,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const CareTrackReportPDF = dynamic(
  () => import("./CareTrackReportPDF"),
  { ssr: false }
);

interface PDFPreviewPanelProps {
  data: PDFReportData;
  loadingData: boolean;
  onToggleFullWidth?: () => void;
  isFullWidth?: boolean;
}

export default function PDFPreviewPanel({
  data,
  loadingData,
  onToggleFullWidth,
  isFullWidth = false,
}: PDFPreviewPanelProps) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [isFullscreenModalOpen, setIsFullscreenModalOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState<"fit" | "100" | "125" | "150">("fit");

  useEffect(() => {
    let cancelled = false;

    async function generatePreview() {
      if (loadingData) return;
      setRendering(true);
      setRenderError(null);
      try {
        const { default: ReportDoc } = await import("./CareTrackReportPDF");
        const blob = await pdf(<ReportDoc data={data} />).toBlob();
        if (!cancelled) {
          if (pdfUrl) URL.revokeObjectURL(pdfUrl);
          const url = URL.createObjectURL(blob);
          setPdfUrl(url);
        }
      } catch (err) {
        console.error("PDF preview generation error:", err);
        if (!cancelled) {
          setRenderError("Failed to render PDF document. Please retry.");
        }
      } finally {
        if (!cancelled) setRendering(false);
      }
    }

    generatePreview();

    return () => {
      cancelled = true;
    };
  }, [data, loadingData]);

  // Robust Open in New Tab / Window
  const handleOpenInNewWindow = () => {
    if (!pdfUrl) return;
    const newWindow = window.open("", "_blank");
    if (newWindow) {
      newWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>${data.reportTitle || "CareTrack PDF Report Preview"}</title>
            <style>
              body, html { margin: 0; padding: 0; height: 100%; overflow: hidden; background: #1e293b; font-family: system-ui, -apple-system, sans-serif; }
              .header { height: 44px; background: #0f172a; color: white; display: flex; align-items: center; justify-content: space-between; padding: 0 16px; font-size: 13px; font-weight: 600; border-bottom: 1px solid #334155; }
              iframe { width: 100%; height: calc(100% - 44px); border: none; }
              .btn { background: #2563eb; color: white; padding: 6px 12px; border-radius: 6px; text-decoration: none; font-size: 12px; font-weight: bold; }
            </style>
          </head>
          <body>
            <div class="header">
              <span>CareTrack — ${data.reportTitle || "Report Preview"} (${data.centerSettings?.centerName || "Care Center"})</span>
              <a href="${pdfUrl}" download="${(data.reportTitle || "report").replace(/[^a-zA-Z0-9]/g, "_")}.pdf" class="btn">Download PDF</a>
            </div>
            <iframe src="${pdfUrl}#toolbar=1&navpanes=1&view=FitH"></iframe>
          </body>
        </html>
      `);
      newWindow.document.close();
    } else {
      window.open(pdfUrl, "_blank");
    }
  };

  const getPdfSrcWithParams = (url: string) => {
    switch (zoomLevel) {
      case "100":
        return `${url}#toolbar=1&navpanes=1&zoom=100`;
      case "125":
        return `${url}#toolbar=1&navpanes=1&zoom=125`;
      case "150":
        return `${url}#toolbar=1&navpanes=1&zoom=150`;
      case "fit":
      default:
        return `${url}#toolbar=1&navpanes=1&view=FitH`;
    }
  };

  if (loadingData || rendering) {
    return (
      <Card className="border border-gray-200/90 shadow-sm rounded-2xl overflow-hidden h-full">
        <CardContent className="min-h-[750px] h-[calc(100vh-220px)] flex flex-col items-center justify-center gap-4 bg-slate-50/50">
          <div className="w-14 h-14 rounded-2xl bg-brand-50 border border-brand-100 flex items-center justify-center shadow-xs">
            <Loader2 className="w-7 h-7 text-brand-600 animate-spin" />
          </div>
          <div className="text-center space-y-1">
            <p className="text-sm font-bold text-gray-800">
              {loadingData ? "Fetching records from Firestore..." : "Rendering Live High-Res PDF..."}
            </p>
            <p className="text-xs text-muted-foreground max-w-xs">
              Applying theme styling, child stats, staff profiles, and watermark layers...
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (renderError || !pdfUrl) {
    return (
      <Card className="border border-red-200 shadow-sm rounded-2xl overflow-hidden h-full">
        <CardContent className="min-h-[750px] h-[calc(100vh-220px)] flex flex-col items-center justify-center gap-4 text-center px-4 bg-red-50/30">
          <div className="w-14 h-14 rounded-2xl bg-red-100 flex items-center justify-center">
            <AlertCircle className="w-7 h-7 text-red-600" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-bold text-gray-900">
              {renderError || "Unable to render PDF preview."}
            </p>
            <p className="text-xs text-muted-foreground max-w-sm">
              An error occurred while compiling the PDF document with current layout settings.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setRendering(true)}
            className="text-xs h-9 gap-1.5 border-red-300 text-red-700 hover:bg-red-50 mt-1"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry Live Compilation
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="border border-gray-200/90 shadow-sm rounded-2xl overflow-hidden flex flex-col h-full bg-white">
        {/* Panel Header */}
        <CardHeader className="py-3 px-4 sm:px-5 border-b border-gray-100 bg-gradient-to-r from-slate-50 to-white flex flex-row items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center shadow-xs">
              <Eye className="w-4 h-4" />
            </div>
            <div>
              <CardTitle className="text-sm font-bold text-gray-900 flex items-center gap-2">
                Live PDF Document Preview
                <Badge className="text-[10px] bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold">
                  A4 Print Ready
                </Badge>
              </CardTitle>
              <p className="text-[11px] text-muted-foreground hidden sm:block">
                Auto-refreshes when form details or colors change
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Zoom presets */}
            <div className="hidden md:flex items-center border border-gray-200 rounded-lg p-0.5 bg-white shadow-2xs mr-1">
              {(["fit", "100", "125", "150"] as const).map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZoomLevel(z)}
                  className={`px-2 py-1 text-[10px] font-bold rounded-md transition-colors ${
                    zoomLevel === z
                      ? "bg-brand-600 text-white shadow-2xs"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {z === "fit" ? "Fit Width" : `${z}%`}
                </button>
              ))}
            </div>

            {/* Expand / Fullscreen Dialog */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFullscreenModalOpen(true)}
              className="text-xs h-8 px-2.5 gap-1 border-gray-300 text-gray-700 hover:bg-gray-100"
              title="Expand preview to full screen popup modal"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline font-semibold">Fullscreen</span>
            </Button>

            {/* Open in New Window */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleOpenInNewWindow}
              className="text-xs h-8 px-2.5 gap-1.5 border-brand-200 bg-brand-50/50 text-brand-700 hover:bg-brand-100 font-semibold"
              title="Open full PDF viewer in a new browser tab/window"
            >
              <ExternalLink className="w-3.5 h-3.5 text-brand-600" />
              <span>Open in New Window</span>
            </Button>

            {/* Download Button */}
            <PDFDownloadButton data={data} className="h-8 text-xs font-bold" />
          </div>
        </CardHeader>

        {/* Large High-Res PDF Viewer */}
        <CardContent className="p-0 flex-1 bg-slate-100/90 relative min-h-[780px] h-[calc(100vh-180px)] flex flex-col">
          {/* Mobile Quick Action Banner */}
          <div className="sm:hidden px-3 py-2 bg-blue-50 border-b border-blue-100 flex items-center justify-between">
            <span className="text-[11px] font-semibold text-blue-900 flex items-center gap-1">
              <Eye className="w-3 h-3 text-blue-600" />
              Scroll to preview full report
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={handleOpenInNewWindow}
              className="h-7 text-[10px] font-bold px-2 border-blue-300 text-blue-700 bg-white"
            >
              Open Full Tab
            </Button>
          </div>

          <div className="flex-1 w-full h-full min-h-[720px]">
            <object
              data={getPdfSrcWithParams(pdfUrl)}
              type="application/pdf"
              className="w-full h-full min-h-[720px] border-0 rounded-b-2xl"
            >
              <iframe
                src={getPdfSrcWithParams(pdfUrl)}
                title="CareTrack PDF Live Preview"
                className="w-full h-full min-h-[720px] border-0 rounded-b-2xl"
              >
                <div className="p-8 text-center text-slate-800 space-y-4">
                  <p className="text-sm font-semibold">
                    Your browser does not support embedded PDF viewing.
                  </p>
                  <Button
                    onClick={handleOpenInNewWindow}
                    className="bg-brand-600 hover:bg-brand-700 text-white font-bold"
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Open PDF in New Tab
                  </Button>
                </div>
              </iframe>
            </object>
          </div>
        </CardContent>
      </Card>

      {/* FULLSCREEN POPUP MODAL */}
      <Dialog open={isFullscreenModalOpen} onOpenChange={setIsFullscreenModalOpen}>
        <DialogContent className="max-w-[96vw] w-[96vw] h-[92vh] max-h-[92vh] p-0 overflow-hidden flex flex-col border border-slate-700 bg-slate-950">
          <DialogHeader className="px-5 py-3 bg-slate-900 border-b border-slate-800 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-brand-400" />
              <DialogTitle className="text-sm font-bold text-white">
                {data.reportTitle || "Report Preview"} — Fullscreen High-Resolution Viewer
              </DialogTitle>
            </div>
            <div className="flex items-center gap-2 pr-8">
              <Button
                variant="outline"
                size="sm"
                onClick={handleOpenInNewWindow}
                className="text-xs h-8 gap-1.5 border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open in Browser Tab
              </Button>
              <PDFDownloadButton data={data} className="h-8 text-xs font-bold" />
            </div>
          </DialogHeader>

          <div className="flex-1 w-full h-full bg-slate-900 p-0">
            {pdfUrl && (
              <object
                data={`${pdfUrl}#toolbar=1&navpanes=1&view=FitH`}
                type="application/pdf"
                className="w-full h-full border-0"
              >
                <iframe
                  src={`${pdfUrl}#toolbar=1&navpanes=1&view=FitH`}
                  title="CareTrack Fullscreen PDF Preview"
                  className="w-full h-full border-0"
                />
              </object>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

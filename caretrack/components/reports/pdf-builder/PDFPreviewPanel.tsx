"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { pdf } from "@react-pdf/renderer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PDFReportData } from "./CareTrackReportPDF";
import PDFDownloadButton from "./PDFDownloadButton";
import { Eye, Loader2, ExternalLink, RefreshCw, AlertCircle } from "lucide-react";

const CareTrackReportPDF = dynamic(
  () => import("./CareTrackReportPDF"),
  { ssr: false }
);

interface PDFPreviewPanelProps {
  data: PDFReportData;
  loadingData: boolean;
}

export default function PDFPreviewPanel({
  data,
  loadingData,
}: PDFPreviewPanelProps) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);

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

  if (loadingData || rendering) {
    return (
      <Card className="border shadow-sm h-full">
        <CardContent className="h-[650px] flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
          <p className="text-xs text-muted-foreground font-medium">
            {loadingData ? "Loading data from Firestore..." : "Rendering Live PDF Preview..."}
          </p>
        </CardContent>
      </Card>
    );
  }

  if (renderError || !pdfUrl) {
    return (
      <Card className="border shadow-sm h-full">
        <CardContent className="h-[650px] flex flex-col items-center justify-center gap-3 text-center px-4">
          <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
            <AlertCircle className="w-6 h-6 text-red-600" />
          </div>
          <p className="text-sm font-semibold text-gray-800">
            {renderError || "Unable to load PDF preview."}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setRendering(true)}
            className="text-xs mt-2"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            Retry Preview
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border shadow-sm flex flex-col h-full overflow-hidden">
      <CardHeader className="pb-3 border-b border-gray-100 flex flex-row items-center justify-between flex-wrap gap-2">
        <CardTitle className="text-sm font-bold text-gray-800 flex items-center gap-2">
          <Eye className="w-4 h-4 text-brand-600" />
          PDF Live Preview
        </CardTitle>

        <div className="flex items-center gap-2">
          {/* Open in New Tab Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open(pdfUrl, "_blank")}
            className="text-xs gap-1.5"
            title="Open full PDF preview in a new window"
          >
            <ExternalLink className="w-3.5 h-3.5 text-gray-600" />
            <span className="hidden sm:inline">Open in New Window</span>
          </Button>

          {/* Download Button */}
          <PDFDownloadButton data={data} />
        </div>
      </CardHeader>

      <CardContent className="p-0 flex-1 bg-gray-100 min-h-[600px] h-[650px] relative">
        <object
          data={`${pdfUrl}#toolbar=0&navpanes=0`}
          type="application/pdf"
          className="w-full h-full border-0"
        >
          <iframe
            src={pdfUrl}
            title="PDF Live Preview"
            className="w-full h-full border-0"
          >
            <p className="p-4 text-center text-sm text-gray-600">
              Your browser does not support inline PDF viewing.{" "}
              <a
                href={pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="text-brand-600 underline font-medium"
              >
                Click here to view the PDF.
              </a>
            </p>
          </iframe>
        </object>
      </CardContent>
    </Card>
  );
}


"use client";

import {
  FileText,
  FileDown,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface ExportActionsProps {
  onExportDocx: () => Promise<void>;
  onExportPdf: () => Promise<void>;
  isDocxExporting: boolean;
  isPdfExporting: boolean;
  docxExported: boolean;
  pdfExported: boolean;
  docxProgress: number;
  pdfProgress: number;
  disabled?: boolean;
}

export default function ExportActions({
  onExportDocx,
  onExportPdf,
  isDocxExporting,
  isPdfExporting,
  docxExported,
  pdfExported,
  docxProgress,
  pdfProgress,
  disabled,
}: ExportActionsProps) {
  return (
    <div className="space-y-3">
      {/* DOCX Export */}
      <div className="space-y-2">
        <Button
          onClick={onExportDocx}
          disabled={disabled || isDocxExporting || isPdfExporting}
          className={cn(
            "w-full h-11 text-sm font-semibold transition-all duration-200",
            docxExported
              ? "bg-emerald-600 hover:bg-emerald-700 text-white"
              : "bg-violet-600 hover:bg-violet-700 text-white"
          )}
        >
          {isDocxExporting ? (
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating DOCX...
            </div>
          ) : docxExported ? (
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              DOCX Downloaded
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Download Filled DOCX
            </div>
          )}
        </Button>

        {/* DOCX progress */}
        {isDocxExporting && (
          <div className="space-y-1">
            <Progress
              value={docxProgress}
              className="h-1.5 [&>div]:bg-violet-600"
            />
            <p className="text-xs text-muted-foreground text-center">
              {docxProgress < 40
                ? "Fetching template..."
                : docxProgress < 80
                ? "Filling placeholders..."
                : "Preparing download..."}
            </p>
          </div>
        )}

        {/* DOCX info */}
        {!isDocxExporting && (
          <p className="text-xs text-muted-foreground text-center">
            Downloads a filled Word document (.docx) with all your data injected into template placeholders
          </p>
        )}
      </div>

      {/* Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-white px-3 text-xs text-muted-foreground">
            or
          </span>
        </div>
      </div>

      {/* PDF Export */}
      <div className="space-y-2">
        <Button
          onClick={onExportPdf}
          disabled={disabled || isDocxExporting || isPdfExporting}
          variant="outline"
          className={cn(
            "w-full h-11 text-sm font-semibold border-2 transition-all duration-200",
            pdfExported
              ? "border-emerald-500 text-emerald-700 bg-emerald-50 hover:bg-emerald-50"
              : "border-red-400 text-red-700 hover:bg-red-50"
          )}
        >
          {isPdfExporting ? (
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating PDF...
            </div>
          ) : pdfExported ? (
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              PDF Downloaded
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <FileDown className="w-4 h-4" />
              Download as PDF
            </div>
          )}
        </Button>

        {/* PDF progress */}
        {isPdfExporting && (
          <div className="space-y-1">
            <Progress
              value={pdfProgress}
              className="h-1.5 [&>div]:bg-red-500"
            />
            <p className="text-xs text-muted-foreground text-center">
              {pdfProgress < 50
                ? "Rendering preview..."
                : pdfProgress < 90
                ? "Creating PDF..."
                : "Saving file..."}
            </p>
          </div>
        )}

        {/* PDF info */}
        {!isPdfExporting && (
          <p className="text-xs text-muted-foreground text-center">
            Generates a PDF from the visual preview below — ready for printing or sharing
          </p>
        )}
      </div>

      {/* Both exported success */}
      {docxExported && pdfExported && (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <p className="text-xs text-emerald-800 font-medium">
            Both formats downloaded successfully. Report marked as complete.
          </p>
        </div>
      )}
    </div>
  );
}

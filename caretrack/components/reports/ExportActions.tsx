"use client";

import {
  FileText,
  FileDown,
  Image,
  Loader2,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface ExportActionsProps {
  onExportDocx: () => Promise<void>;
  onExportPdf: () => Promise<void>;
  onExportPng?: () => Promise<void>;
  isDocxExporting: boolean;
  isPdfExporting: boolean;
  isPngExporting?: boolean;
  docxExported: boolean;
  pdfExported: boolean;
  pngExported?: boolean;
  docxProgress: number;
  pdfProgress: number;
  pngProgress?: number;
  disabled?: boolean;
}

interface FormatButtonProps {
  label: string;
  sublabel: string;
  icon: React.ElementType;
  onClick: () => void;
  disabled: boolean;
  isExporting: boolean;
  isDone: boolean;
  progress: number;
  exportingText: string;
  doneText: string;
  accentClass: string;
  doneClass: string;
  progressClass: string;
  progressText: string;
}

function FormatButton({
  label,
  sublabel,
  icon: Icon,
  onClick,
  disabled,
  isExporting,
  isDone,
  progress,
  exportingText,
  doneText,
  accentClass,
  doneClass,
  progressClass,
  progressText,
}: FormatButtonProps) {
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || isExporting}
        className={cn(
          "w-full group relative flex items-center gap-3.5 px-4 py-3.5 rounded-xl",
          "border-2 text-left font-medium transition-all duration-200",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          isDone
            ? doneClass
            : isExporting
            ? "border-gray-200 bg-gray-50 cursor-not-allowed"
            : `${accentClass} hover:shadow-md active:scale-[0.99] cursor-pointer`
        )}
      >
        {/* Icon */}
        <div
          className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all",
            isDone
              ? "bg-emerald-100"
              : isExporting
              ? "bg-gray-100"
              : "bg-white shadow-sm group-hover:shadow-md"
          )}
        >
          {isExporting ? (
            <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
          ) : isDone ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          ) : (
            <Icon className="w-5 h-5" />
          )}
        </div>

        {/* Label */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold leading-tight">
            {isExporting ? exportingText : isDone ? doneText : label}
          </p>
          {!isExporting && (
            <p className="text-xs text-muted-foreground mt-0.5 font-normal">
              {sublabel}
            </p>
          )}
        </div>

        {/* Arrow chevron when idle */}
        {!isExporting && !isDone && (
          <svg
            className="w-4 h-4 text-current opacity-40 group-hover:opacity-80 transition-opacity shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        )}
      </button>

      {/* Progress bar */}
      {isExporting && progress > 0 && (
        <div className="space-y-1 px-1">
          <Progress value={progress} className={cn("h-1.5", progressClass)} />
          <p className="text-[11px] text-muted-foreground text-center">{progressText}</p>
        </div>
      )}
    </div>
  );
}

export default function ExportActions({
  onExportDocx,
  onExportPdf,
  onExportPng,
  isDocxExporting,
  isPdfExporting,
  isPngExporting = false,
  docxExported,
  pdfExported,
  pngExported = false,
  docxProgress,
  pdfProgress,
  pngProgress = 0,
  disabled,
}: ExportActionsProps) {
  const anyExporting = isDocxExporting || isPdfExporting || isPngExporting;

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center gap-2 mb-1">
        <Sparkles className="w-3.5 h-3.5 text-violet-500" />
        <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          Choose export format
        </span>
      </div>

      {/* DOCX */}
      <FormatButton
        label="Download as DOCX"
        sublabel="Editable Word document (.docx) with filled template placeholders"
        icon={FileText}
        onClick={onExportDocx}
        disabled={!!disabled || anyExporting}
        isExporting={isDocxExporting}
        isDone={docxExported}
        progress={docxProgress}
        exportingText="Generating Word document…"
        doneText="DOCX downloaded ✓"
        accentClass="border-violet-200 bg-violet-50/60 text-violet-800 hover:border-violet-400 hover:bg-violet-50"
        doneClass="border-emerald-300 bg-emerald-50 text-emerald-800"
        progressClass="[&>div]:bg-violet-600"
        progressText={
          docxProgress < 40
            ? "Fetching template…"
            : docxProgress < 80
            ? "Filling placeholders…"
            : "Preparing download…"
        }
      />

      {/* PDF */}
      <FormatButton
        label="Download as PDF"
        sublabel="High-resolution A4 PDF with page numbers, suitable for printing"
        icon={FileDown}
        onClick={onExportPdf}
        disabled={!!disabled || anyExporting}
        isExporting={isPdfExporting}
        isDone={pdfExported}
        progress={pdfProgress}
        exportingText="Rendering PDF pages…"
        doneText="PDF downloaded ✓"
        accentClass="border-red-200 bg-red-50/60 text-red-800 hover:border-red-400 hover:bg-red-50"
        doneClass="border-emerald-300 bg-emerald-50 text-emerald-800"
        progressClass="[&>div]:bg-red-500"
        progressText={
          pdfProgress < 50
            ? "Capturing preview…"
            : pdfProgress < 90
            ? "Building pages…"
            : "Saving file…"
        }
      />

      {/* PNG — optional */}
      {onExportPng && (
        <FormatButton
          label="Download as PNG Image"
          sublabel="High-resolution 3× retina screenshot — ideal for presentations"
          icon={Image}
          onClick={onExportPng}
          disabled={!!disabled || anyExporting}
          isExporting={isPngExporting}
          isDone={pngExported}
          progress={pngProgress}
          exportingText="Generating PNG image…"
          doneText="PNG downloaded ✓"
          accentClass="border-amber-200 bg-amber-50/60 text-amber-800 hover:border-amber-400 hover:bg-amber-50"
          doneClass="border-emerald-300 bg-emerald-50 text-emerald-800"
          progressClass="[&>div]:bg-amber-500"
          progressText="Rendering image at 3× resolution…"
        />
      )}

      {/* All done banner */}
      {(docxExported || pdfExported || pngExported) && (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl mt-1">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <p className="text-xs text-emerald-800 font-medium">
            {[docxExported && "DOCX", pdfExported && "PDF", pngExported && "PNG"]
              .filter(Boolean)
              .join(", ")}{" "}
            exported and marked as complete.
          </p>
        </div>
      )}
    </div>
  );
}

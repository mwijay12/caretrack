"use client";

import { FileCheck, Sparkles, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ReportTemplateStepProps {
  onComplete: () => void;
}

export default function ReportTemplateStep({
  onComplete,
}: ReportTemplateStepProps) {
  return (
    <div className="space-y-4">
      <div className="p-4 bg-purple-50 border border-purple-200 rounded-xl space-y-2">
        <div className="flex items-center gap-2 text-purple-900 font-bold text-xs">
          <Sparkles className="w-4 h-4 text-purple-600 shrink-0" />
          PDF Report Builder & Template Engine Ready
        </div>
        <p className="text-xs text-purple-800 leading-relaxed">
          CareTrack comes pre-configured with a built-in PDF monthly report template generator powered by <code className="font-mono bg-purple-100 px-1 rounded text-[11px]">@react-pdf/renderer</code>.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-white border border-gray-200 rounded-xl space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-gray-800">
            <FileCheck className="w-3.5 h-3.5 text-brand-600" />
            PDF Report Builder
          </div>
          <p className="text-[10px] text-muted-foreground leading-normal">
            Customize report titles, date ranges, statistics grids, staff list, and manager notes.
          </p>
        </div>

        <div className="p-3 bg-white border border-gray-200 rounded-xl space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-gray-800">
            <Download className="w-3.5 h-3.5 text-brand-600" />
            PDF Custom Designer
          </div>
          <p className="text-[10px] text-muted-foreground leading-normal">
            Select themes (Professional, Minimal, Government, Compact), custom colors, and watermarks.
          </p>
        </div>
      </div>

      <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-between">
        <span className="text-xs text-gray-700 font-medium">
          Ready to try building your first report?
        </span>
        <Button
          type="button"
          onClick={onComplete}
          size="sm"
          className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold h-8"
        >
          Got it, proceed →
        </Button>
      </div>
    </div>
  );
}

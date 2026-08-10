"use client";

import { useState } from "react";
import { Printer, Download, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { printProfileCard, exportCardAsPDF } from "@/lib/print/profileCardPrinter";
import { cn } from "@/lib/utils";

interface ProfileCardActionsProps {
  cardRef: React.RefObject<HTMLDivElement>;
  format: "a4" | "id-card";
  childName: string;
  disabled?: boolean;
}

export default function ProfileCardActions({
  cardRef,
  format,
  childName,
  disabled,
}: ProfileCardActionsProps) {
  const [downloading, setDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const handlePrint = () => {
    setTimeout(() => {
      printProfileCard();
    }, 100);
  };

  const handleDownload = async () => {
    if (!cardRef.current) {
      toast.error("Card preview not ready.");
      return;
    }

    setDownloading(true);
    setDownloadSuccess(false);

    try {
      await exportCardAsPDF(cardRef.current, {
        fileName: childName,
        format,
      });
      setDownloadSuccess(true);
      toast.success("Profile card downloaded as PDF!");
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (err) {
      const errorObj = err as Error;
      toast.error(errorObj.message || "Failed to generate PDF.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex items-center gap-3 flex-wrap">
      {/* Print */}
      <Button
        onClick={handlePrint}
        disabled={disabled || downloading}
        variant="outline"
        className="h-10 text-sm font-semibold border-2 border-brand-200 text-brand-700 hover:bg-brand-50 gap-2"
      >
        <Printer className="w-4 h-4" />
        Print Card
      </Button>

      {/* Download PDF */}
      <Button
        onClick={handleDownload}
        disabled={disabled || downloading}
        className={cn(
          "h-10 text-sm font-semibold gap-2 text-white",
          downloadSuccess
            ? "bg-emerald-600 hover:bg-emerald-700"
            : "bg-brand-600 hover:bg-brand-700"
        )}
      >
        {downloading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Generating PDF...
          </>
        ) : downloadSuccess ? (
          <>
            <CheckCircle2 className="w-4 h-4" />
            Downloaded!
          </>
        ) : (
          <>
            <Download className="w-4 h-4" />
            Download PDF
          </>
        )}
      </Button>
    </div>
  );
}

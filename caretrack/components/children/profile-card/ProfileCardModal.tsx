"use client";

import { useRef, useState } from "react";
import {
  CreditCard,
  FileText,
  RefreshCw,
  AlertTriangle,
  IdCard,
  Printer,
  Download,
  Loader2,
  CheckCircle2,
  LayoutGrid,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import PrintProfileCard from "./PrintProfileCard";
import CompactProfileCard from "./CompactProfileCard";
import ProfileCardSkeleton from "./ProfileCardSkeleton";
import PhysicalIDCard from "./PhysicalIDCard";
import PhysicalIDCardBack from "./PhysicalIDCardBack";
import IDCardPrintSheet from "./IDCardPrintSheet";
import ChildSponsorshipCard from "./ChildSponsorshipCard";
import { useProfileCard } from "@/hooks/useProfileCard";
import {
  exportCardAsPDF,
  exportIDCardAsPDF,
  exportIDCardAsPNG,
  exportPrintSheetAsPDF,
} from "@/lib/print/profileCardPrinter";
import { exportElementAsPDF, exportElementAsPNG } from "@/lib/export/pdfExporter";
import { Child } from "@/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { ImageIcon, Sparkles, Heart } from "lucide-react";

interface ProfileCardModalProps {
  open: boolean;
  onClose: () => void;
  child: Child;
}

type ActiveFormat = "sponsorship" | "a4" | "id-card" | "physical-id";
type PhysicalView = "front" | "back" | "sheet";

export default function ProfileCardModal({
  open,
  onClose,
  child,
}: ProfileCardModalProps) {
  const [activeFormat, setActiveFormat] = useState<ActiveFormat>("sponsorship");
  const [physicalView, setPhysicalView] = useState<PhysicalView>("front");
  const [exporting, setExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  const sponsorRef = useRef<HTMLDivElement>(null);
  const a4Ref = useRef<HTMLDivElement>(null);
  const idRef = useRef<HTMLDivElement>(null);
  const physFrontRef = useRef<HTMLDivElement>(null);
  const physBackRef = useRef<HTMLDivElement>(null);
  const printSheetRef = useRef<HTMLDivElement>(null);

  const { cardData, loading, error, refresh } = useProfileCard(open ? child : null);

  // ── Print handler ───────────────────────────────────────────────────────────
  const handlePrint = () => {
    setTimeout(() => window.print(), 100);
  };

  // ── Download PNG handler ───────────────────────────────────────────────────
  const handleDownloadPNG = async () => {
    setExporting(true);
    setExportSuccess(false);

    try {
      if (activeFormat === "sponsorship" && sponsorRef.current) {
        await exportElementAsPNG(
          sponsorRef.current,
          `${child.fullName || child.name}_Sponsorship_Card`
        );
      } else if (activeFormat === "physical-id") {
        if (physicalView === "back" && physBackRef.current) {
          await exportIDCardAsPNG(physBackRef.current, child.fullName || child.name, "back");
        } else if (physFrontRef.current) {
          await exportIDCardAsPNG(physFrontRef.current, child.fullName || child.name, "front");
        }
      } else if (activeFormat === "id-card" && idRef.current) {
        await exportIDCardAsPNG(idRef.current, child.fullName || child.name, "compact");
      } else if (a4Ref.current) {
        await exportElementAsPNG(a4Ref.current, `${child.fullName || child.name}_Profile_Card`);
      }
      setExportSuccess(true);
      toast.success("Crisp PNG card image downloaded!");
      setTimeout(() => setExportSuccess(false), 3000);
    } catch (err: unknown) {
      const errorObj = err as Error;
      toast.error(errorObj.message || "PNG download failed.");
    } finally {
      setExporting(false);
    }
  };

  // ── Download PDF handler ────────────────────────────────────────────────────
  const handleDownload = async () => {
    setExporting(true);
    setExportSuccess(false);

    try {
      if (activeFormat === "sponsorship" && sponsorRef.current) {
        await exportElementAsPDF(sponsorRef.current, {
          fileName: `${child.fullName || child.name}_Sponsorship_Dossier`,
          margin: 8,
          quality: 2.5,
        });
        setExportSuccess(true);
        toast.success("Sponsorship Dossier PDF downloaded!");
      } else if (activeFormat === "a4" && a4Ref.current) {
        await exportElementAsPDF(a4Ref.current, {
          fileName: `${child.fullName || child.name}_Profile_A4`,
          margin: 8,
          quality: 2.5,
        });
        setExportSuccess(true);
        toast.success("A4 card PDF downloaded!");
      } else if (activeFormat === "id-card" && idRef.current) {
        await exportCardAsPDF(idRef.current, {
          fileName: child.fullName || child.name,
          format: "id-card",
        });
        setExportSuccess(true);
        toast.success("ID card PDF downloaded!");
      } else if (activeFormat === "physical-id") {
        if (physicalView === "front" || physicalView === "back") {
          if (physFrontRef.current) {
            await exportIDCardAsPDF(
              physFrontRef.current,
              physBackRef.current,
              child.fullName || child.name,
              physicalView === "back"
            );
            setExportSuccess(true);
            toast.success("Physical ID card PDF downloaded!");
          }
        } else if (physicalView === "sheet" && printSheetRef.current) {
          await exportPrintSheetAsPDF(
            printSheetRef.current,
            child.fullName || child.name,
            "front"
          );
          setExportSuccess(true);
          toast.success("Print sheet PDF downloaded!");
        }
      }

      setTimeout(() => setExportSuccess(false), 3000);
    } catch (err: unknown) {
      const errorObj = err as Error;
      toast.error(errorObj.message || "Export failed. Try again.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col p-0 gap-0">
        {/* Header */}
        <DialogHeader className="px-6 pt-5 pb-4 border-b border-gray-100 shrink-0">
          <DialogTitle className="text-base font-bold text-gray-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-brand-600" />
            Profile & Sponsorship Dossier — {child.fullName || child.name}
          </DialogTitle>
        </DialogHeader>

        {/* Format tabs + actions bar */}
        <div className="px-6 py-3 border-b border-gray-100 shrink-0 bg-gray-50/50">
          <div className="flex items-center justify-between flex-wrap gap-3">
            {/* Format selector */}
            <Tabs
              value={activeFormat}
              onValueChange={(v) => setActiveFormat(v as ActiveFormat)}
            >
              <TabsList className="bg-gray-100 border border-gray-200 p-1 h-auto rounded-lg">
                <TabsTrigger
                  value="sponsorship"
                  className="text-xs px-3 py-1.5 rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-brand-700 flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                  Sponsor Dossier (Hadithi)
                </TabsTrigger>
                <TabsTrigger
                  value="a4"
                  className="text-xs px-3 py-1.5 rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-brand-700 flex items-center gap-1.5"
                >
                  <FileText className="w-3 h-3" />
                  Full A4 Profile
                </TabsTrigger>
                <TabsTrigger
                  value="id-card"
                  className="text-xs px-3 py-1.5 rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-brand-700 flex items-center gap-1.5"
                >
                  <CreditCard className="w-3 h-3" />
                  Compact ID
                </TabsTrigger>
                <TabsTrigger
                  value="physical-id"
                  className="text-xs px-3 py-1.5 rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-brand-700 flex items-center gap-1.5"
                >
                  <IdCard className="w-3 h-3" />
                  Physical ID
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={refresh}
                disabled={loading}
                className="p-2 rounded-lg hover:bg-gray-200 transition-colors text-muted-foreground"
                title="Refresh preview"
              >
                <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
              </button>

              {cardData && !loading && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePrint}
                    disabled={exporting}
                    className="h-9 text-xs font-semibold border-2 border-brand-200 text-brand-700 hover:bg-brand-50 gap-2"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownloadPNG}
                    disabled={exporting}
                    className="h-9 text-xs font-semibold border border-gray-300 hover:bg-gray-100 gap-1.5 text-gray-700"
                    title="Download high-resolution PNG image"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-violet-600" />
                    Download PNG
                  </Button>

                  <Button
                    size="sm"
                    onClick={handleDownload}
                    disabled={exporting}
                    className={cn(
                      "h-9 text-xs font-semibold gap-2 text-white",
                      exportSuccess
                        ? "bg-emerald-600 hover:bg-emerald-700"
                        : "bg-brand-600 hover:bg-brand-700"
                    )}
                  >
                    {exporting ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Generating...
                      </>
                    ) : exportSuccess ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Downloaded!
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        Download PDF
                      </>
                    )}
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Physical ID sub-tabs */}
          {activeFormat === "physical-id" && (
            <div className="flex items-center gap-2 mt-3">
              <span className="text-xs text-muted-foreground">View:</span>
              {(
                [
                  { id: "front" as const, label: "Front Face", icon: IdCard },
                  { id: "back" as const, label: "Back Face", icon: CreditCard },
                  { id: "sheet" as const, label: "Print Sheet (8)", icon: LayoutGrid },
                ]
              ).map((view) => {
                const Icon = view.icon;
                return (
                  <button
                    key={view.id}
                    onClick={() => setPhysicalView(view.id)}
                    className={cn(
                      "flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors",
                      physicalView === view.id
                        ? "bg-brand-100 text-brand-700 border border-brand-200"
                        : "text-muted-foreground hover:bg-gray-100"
                    )}
                  >
                    <Icon className="w-3 h-3" />
                    {view.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Preview area */}
        <ScrollArea className="flex-1 bg-gray-100 max-w-full overflow-hidden">
          <div className="p-3 sm:p-6 flex items-start justify-center min-h-full max-w-full overflow-x-auto">
            {loading ? (
              <div className="bg-white rounded-xl shadow-md w-full max-w-[794px]">
                <ProfileCardSkeleton />
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-14 h-14 rounded-2xl bg-red-100 border-2 border-red-200 flex items-center justify-center mb-4">
                  <AlertTriangle className="w-7 h-7 text-red-500" />
                </div>
                <p className="text-sm font-semibold text-red-700 mb-2">
                  Failed to load card data
                </p>
                <p className="text-xs text-muted-foreground mb-5 max-w-sm">{error}</p>
                <Button
                  size="sm"
                  onClick={refresh}
                  className="bg-brand-600 hover:bg-brand-700 text-white text-xs h-9"
                >
                  <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                  Try Again
                </Button>
              </div>
            ) : cardData ? (
              <div className="w-full max-w-full overflow-x-auto flex justify-center">
                {/* Child Sponsorship Dossier preview */}
                <div
                  className={cn(
                    "shadow-xl rounded-sm overflow-hidden bg-white max-w-full overflow-x-auto my-2",
                    activeFormat !== "sponsorship" && "hidden"
                  )}
                >
                  <ChildSponsorshipCard ref={sponsorRef} data={cardData} />
                </div>

                {/* A4 preview */}
                <div
                  className={cn(
                    "shadow-xl rounded-sm overflow-hidden bg-white max-w-full overflow-x-auto",
                    activeFormat !== "a4" && "hidden"
                  )}
                >
                  <PrintProfileCard ref={a4Ref} data={cardData} />
                </div>

                {/* Compact ID card preview */}
                <div
                  className={cn(
                    "shadow-xl rounded-lg overflow-hidden bg-white my-4 sm:my-8 max-w-full overflow-x-auto",
                    activeFormat !== "id-card" && "hidden"
                  )}
                >
                  <CompactProfileCard ref={idRef} data={cardData} />
                </div>

                {/* Physical ID — Front */}
                <div
                  className={cn(
                    "flex flex-col items-center gap-4 max-w-full overflow-x-auto p-1",
                    (activeFormat !== "physical-id" || physicalView !== "front") && "hidden"
                  )}
                >
                  <div className="text-center mb-2">
                    <p className="text-xs font-semibold text-gray-600">Front Face — CR80 (85.6 × 54mm)</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      Standard credit-card size for card printers
                    </p>
                  </div>
                  <PhysicalIDCard ref={physFrontRef} data={cardData} />
                </div>

                {/* Physical ID — Back */}
                <div
                  className={cn(
                    "flex flex-col items-center gap-4",
                    (activeFormat !== "physical-id" || physicalView !== "back") && "hidden"
                  )}
                >
                  <div className="text-center mb-2">
                    <p className="text-xs font-semibold text-gray-600">Back Face — CR80 (85.6 × 54mm)</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      Center info, emergency contact, barcode decoration
                    </p>
                  </div>
                  <PhysicalIDCardBack ref={physBackRef} data={cardData} />
                </div>

                {/* Physical ID — Print Sheet */}
                <div
                  className={cn(
                    "flex flex-col items-center gap-4",
                    (activeFormat !== "physical-id" || physicalView !== "sheet") && "hidden"
                  )}
                >
                  <div className="text-center mb-2">
                    <p className="text-xs font-semibold text-gray-600">
                      A4 Print Sheet — 8 Cards with Crop Marks
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      Print, flip paper for backs, cut along marks, laminate
                    </p>
                  </div>
                  <div className="shadow-xl rounded-sm overflow-hidden bg-white">
                    <IDCardPrintSheet ref={printSheetRef} data={cardData} showFronts={true} />
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

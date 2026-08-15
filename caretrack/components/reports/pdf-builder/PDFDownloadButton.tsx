"use client";

import { useState, useEffect } from "react";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import CareTrackReportPDF, { PDFReportData } from "./CareTrackReportPDF";
import { toast } from "sonner";
import { addDoc, collection } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { COLLECTIONS } from "@/constants";
import { useAuthContext } from "@/context/AuthContext";

interface PDFDownloadButtonProps {
  data: PDFReportData;
  className?: string;
}

export default function PDFDownloadButton({
  data,
  className,
}: PDFDownloadButtonProps) {
  const { user } = useAuthContext();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <Button disabled className="bg-brand-600 text-white text-xs font-semibold h-9 px-4 gap-2 opacity-50">
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
        Preparing PDF...
      </Button>
    );
  }

  const rawTitle = data?.reportTitle || "caretrack_report";
  const fileName = `${String(rawTitle).replace(/[^a-zA-Z0-9]/g, "_")}.pdf`;

  const logDownload = async () => {
    try {
      if (!user) return;
      const now = new Date().toISOString();
      const reportTitle = data.reportTitle || "Monthly Progress Report";
      const authorName = data.preparedBy || user.displayName || user.email || "Staff";
      await addDoc(collection(db, COLLECTIONS.GENERATED_REPORTS), {
        templateName: reportTitle,
        title: reportTitle,
        type: "Monthly Progress Report",
        dateFrom: data.dateFrom || "",
        dateTo: data.dateTo || "",
        preparedBy: authorName,
        generatedBy: user.uid,
        generatedByName: authorName,
        generatedAt: now,
        createdAt: now,
        status: "complete",
        childrenCount: data.children?.length || 0,
        staffCount: data.staff?.length || 0,
        notes: data.notes || "",
        centerName: data.centerSettings?.centerName || "Jerusalem Children's Home",
        reportData: {
          center_name: data.centerSettings?.centerName || "Jerusalem Children's Home",
          report_date: new Date().toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          }),
          total_children: String(data.children?.length || 0),
          total_staff: String(data.staff?.length || 0),
          filled_by: authorName,
          custom_notes: data.notes || "",
        },
      });
      toast.success("PDF report downloaded & recorded in center history!");
    } catch (err) {
      console.warn("Failed to record generated report metadata:", err);
    }
  };

  return (
    <PDFDownloadLink
      document={<CareTrackReportPDF data={data} />}
      fileName={fileName}
      className={className}
    >
      {({ loading, error }) => (
        <Button
          disabled={loading || Boolean(error)}
          onClick={() => {
            if (!loading && !error) {
              logDownload();
            }
          }}
          className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold h-9 px-4 gap-2 shadow-sm"
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Building PDF...
            </>
          ) : (
            <>
              <Download className="w-3.5 h-3.5" />
              Download PDF Report
            </>
          )}
        </Button>
      )}
    </PDFDownloadLink>
  );
}

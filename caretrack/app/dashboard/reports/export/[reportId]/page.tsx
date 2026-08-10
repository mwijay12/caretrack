"use client";

import { useParams } from "next/navigation";
import ExportReportPage from "@/components/reports/ExportReportPage";

export default function ExportReportRoute() {
  const params = useParams();
  const reportId = params.reportId as string;

  return <ExportReportPage reportId={reportId} />;
}

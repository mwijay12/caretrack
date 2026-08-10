"use client";

import { useParams } from "next/navigation";
import FillReportPage from "@/components/reports/FillReportPage";

export default function FillReportRoute() {
  const params = useParams();
  const templateId = params.templateId as string;

  return <FillReportPage templateId={templateId} />;
}

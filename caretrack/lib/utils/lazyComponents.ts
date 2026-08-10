import dynamic from "next/dynamic";

export const LazyReportPreview = dynamic(
  () => import("@/components/reports/ReportPreview"),
  {
    ssr: false,
  }
);

export const LazyExportReportPage = dynamic(
  () => import("@/components/reports/ExportReportPage"),
  {
    ssr: false,
  }
);

export const LazyFillReportPage = dynamic(
  () => import("@/components/reports/FillReportPage"),
  {
    ssr: false,
  }
);

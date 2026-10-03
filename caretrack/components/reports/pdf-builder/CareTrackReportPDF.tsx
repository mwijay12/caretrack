"use client";

import { Document, Page, Text } from "@react-pdf/renderer";
import CoverPage from "./pdf-sections/CoverPage";
import PageHeader from "./pdf-sections/PageHeader";
import PageFooter from "./pdf-sections/PageFooter";
import StatsSection from "./pdf-sections/StatsSection";
import ChartsSection from "./pdf-sections/ChartsSection";
import CenterProfileSection from "./pdf-sections/CenterProfileSection";
import ChildrenTable from "./pdf-sections/ChildrenTable";
import StaffSection from "./pdf-sections/StaffSection";
import NotesSection from "./pdf-sections/NotesSection";
import SignaturesSection from "./pdf-sections/SignaturesSection";
import { Child, StaffProfile, CenterSettings } from "@/types";
import { pdfDate, pdfRefNumber } from "@/lib/pdf/pdfHelpers";
import { format } from "date-fns";
import { PDFLayoutConfig, DEFAULT_LAYOUT_CONFIG } from "@/lib/pdf/layoutConfig";
import { buildDynamicStyles, buildWatermarkStyle } from "@/lib/pdf/dynamicPDFStyles";

export interface PDFReportData {
  reportTitle: string;
  dateFrom: string;
  dateTo: string;
  preparedBy: string;
  notes: string;
  childrenStatusFilter: "all" | "active" | "discharged";

  includeCenterProfile?: boolean;
  includeStats: boolean;
  includeCharts?: boolean;
  includeChildren: boolean;
  includeStaff: boolean;
  includeNotes: boolean;

  children: Child[];
  staff: StaffProfile[];
  centerSettings: CenterSettings | null;
  layoutConfig?: PDFLayoutConfig;
}

interface CareTrackReportPDFProps {
  data: PDFReportData;
}

export default function CareTrackReportPDF({ data }: CareTrackReportPDFProps) {
  const layout = data.layoutConfig || DEFAULT_LAYOUT_CONFIG;
  const dynamicStyles = buildDynamicStyles(layout);
  const watermarkStyle = buildWatermarkStyle(layout);

  const centerName =
    data.centerSettings?.centerName || "Children's Care Center";
  const refNumber = pdfRefNumber();
  const generatedAt = format(new Date(), "dd MMM yyyy 'at' HH:mm");
  const preparedDate = pdfDate(new Date().toISOString());

  const active = data.children.filter(
    (c) => !c.status || c.status === "active"
  ).length;
  const discharged = data.children.filter(
    (c) => c.status === "discharged"
  ).length;
  const boys = data.children.filter(
    (c) =>
      c.gender?.toLowerCase() === "male" || c.gender?.toLowerCase() === "boy"
  ).length;
  const girls = data.children.filter(
    (c) =>
      c.gender?.toLowerCase() === "female" || c.gender?.toLowerCase() === "girl"
  ).length;

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const newThisMonth = data.children.filter((c) => {
    if (!c.admissionDate) return false;
    try {
      return new Date(c.admissionDate) >= monthStart;
    } catch {
      return false;
    }
  }).length;

  const includeCenterProfile = data.includeCenterProfile !== false;
  const includeCharts = data.includeCharts !== false;

  return (
    <Document
      title={data.reportTitle}
      author={data.preparedBy}
      subject="CareTrack Official Center Progress Report"
      creator="CareTrack Management System"
    >
      <CoverPage
        centerName={centerName}
        centerAddress={data.centerSettings?.centerAddress}
        centerPhone={data.centerSettings?.centerPhone}
        centerEmail={data.centerSettings?.centerEmail}
        website={data.centerSettings?.website}
        founder={data.centerSettings?.founder}
        reportTitle={data.reportTitle}
        dateFrom={data.dateFrom}
        dateTo={data.dateTo}
        preparedBy={data.preparedBy}
        logoURL={data.centerSettings?.logoURL}
        refNumber={refNumber}
        accentColor={layout.accentColor}
      />

      <Page size="A4" style={dynamicStyles.page}>
        <PageHeader
          centerName={centerName}
          reportTitle={data.reportTitle}
          accentColor={layout.accentColor}
          headerStyle={layout.headerStyle}
          showPageNumbers={layout.showPageNumbers}
        />
        <PageFooter
          centerName={centerName}
          generatedAt={generatedAt}
          refNumber={refNumber}
          accentColor={layout.accentColor}
          showGeneratedDate={layout.showGeneratedDate}
        />

        {/* Watermark overlay */}
        {layout.watermark.enabled && (
          <Text style={watermarkStyle.watermark}>
            {layout.watermark.text || "CONFIDENTIAL"}
          </Text>
        )}

        {/* Official Center Profile & Founder Overview */}
        {includeCenterProfile && (
          <CenterProfileSection
            centerSettings={data.centerSettings}
            accentColor={layout.accentColor}
          />
        )}

        {/* Key Numerical Metrics Grid */}
        {data.includeStats && (
          <StatsSection
            totalChildren={data.children.length}
            activeChildren={active}
            dischargedChildren={discharged}
            totalBoys={boys}
            totalGirls={girls}
            newAdmissionsThisMonth={newThisMonth}
            totalStaff={data.staff.length}
            accentColor={layout.accentColor}
          />
        )}

        {/* Charts & Graphical Data Visualizations */}
        {includeCharts && (
          <ChartsSection
            childrenList={data.children}
            totalBoys={boys}
            totalGirls={girls}
            activeCount={active}
            dischargedCount={discharged}
            accentColor={layout.accentColor}
          />
        )}

        {/* Children Registry */}
        {data.includeChildren && (
          <ChildrenTable
            childrenList={data.children}
            statusFilter={data.childrenStatusFilter}
            accentColor={layout.accentColor}
          />
        )}

        {/* Staff Team */}
        {data.includeStaff && (
          <StaffSection
            staff={data.staff}
            accentColor={layout.accentColor}
          />
        )}

        {/* Notes & Summary (if present) */}
        {data.includeNotes && data.notes && (
          <NotesSection
            notes={data.notes}
            accentColor={layout.accentColor}
          />
        )}

        {/* Official Authorization & Signatures (ALWAYS RENDERED) */}
        <SignaturesSection
          preparedBy={data.preparedBy}
          preparedDate={preparedDate}
          accentColor={layout.accentColor}
          founderName={data.centerSettings?.founder || data.centerSettings?.directorName || "Executive Management"}
        />
      </Page>
    </Document>
  );
}

"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { COLLECTIONS } from "@/constants";
import { GeneratedReport } from "@/types";
import PageHeader from "@/components/shared/PageHeader";
import ReportsFilterPanel from "@/components/search/ReportsFilterPanel";
import EmptyState from "@/components/ui/EmptyState";
import { useReportsFilters } from "@/hooks/useReportsFilters";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  FileText,
  ArrowRight,
  CheckCircle2,
  Clock,
  User,
  Baby,
  Users,
  Calendar,
  Trash2,
  Download,
  Sparkles,
  RefreshCw,
  FileCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DonorExecutiveReport from "./DonorExecutiveReport";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";
import { deleteGeneratedReport } from "@/lib/firebase/generatedReports";
import { blockDemoAction } from "@/lib/demo/guard";
import { useAuthContext } from "@/context/AuthContext";
import { useCenterSettings } from "@/hooks/useCenterSettings";
import { useLanguage } from "@/context/LanguageContext";

export default function ReportsListPage() {
  const [reports, setReports] = useState<GeneratedReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { isManager, isDemo, loading: authLoading } = useAuthContext();
  const { settings } = useCenterSettings();
  const { t, isSwahili } = useLanguage();

  const loadReports = useCallback(async () => {
    if (isDemo) {
      setReports([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      // Fetch all reports directly from collection to avoid missing docs without index or missing fields
      const snap = await getDocs(collection(db, COLLECTIONS.GENERATED_REPORTS));
      const data = snap.docs.map((doc) => {
        const raw = doc.data();
        const rep: GeneratedReport = {
          id: doc.id,
          templateId: raw.templateId || "",
          templateName:
            raw.templateName || raw.title || "Monthly Compliance Report",
          generatedBy: raw.generatedBy || "",
          generatedByName:
            raw.generatedByName || raw.preparedBy || "Staff Member",
          generatedAt:
            raw.generatedAt || raw.createdAt || new Date().toISOString(),
          status: raw.status || "complete",
          selectedChildId: raw.selectedChildId || "",
          selectedChildName: raw.selectedChildName || "",
          reportData: raw.reportData || {},
          fileURL: raw.fileURL || "",
          storagePath: raw.storagePath || "",
          centerName: raw.centerName || settings?.centerName || "CareTrack",
          ...raw,
        };
        return rep;
      });

      // Sort client-side by newest first
      data.sort((a, b) => {
        const dateA = a.generatedAt || "";
        const dateB = b.generatedAt || "";
        return dateB.localeCompare(dateA);
      });

      setReports(data);
    } catch (err) {
      console.error("Error loading reports history:", err);
      toast.error(isSwahili ? "Imeshindwa kupakia orodha ya ripoti." : "Failed to load reports history.");
    } finally {
      setLoading(false);
    }
  }, [settings?.centerName, isSwahili, isDemo]);

  useEffect(() => {
    if (authLoading) return;
    loadReports();
  }, [authLoading, loadReports]);

  const { filters, setFilter, resetFilters, filteredReports } =
    useReportsFilters(reports);

  const handleDelete = async (id: string, name: string) => {
    if (blockDemoAction(isDemo)) return;
    const confirmMsg = isSwahili
      ? `Una uhakika unataka kufuta "${name}" kwenye kumbukumbu za ripoti?`
      : `Are you sure you want to delete "${name}" from report history?`;
    if (!window.confirm(confirmMsg)) {
      return;
    }

    try {
      setDeletingId(id);
      await deleteGeneratedReport(id);
      setReports((prev) => prev.filter((r) => r.id !== id));
      toast.success(isSwahili ? "Ripoti imefutwa kwenye kumbukumbu." : "Report deleted from history.");
    } catch {
      toast.error(isSwahili ? "Imeshindwa kufuta ripoti." : "Failed to delete report.");
    } finally {
      setDeletingId(null);
    }
  };

  const formatDateDisplay = (dateStr?: string) => {
    if (!dateStr) return "Recent";
    try {
      return format(parseISO(dateStr), "dd MMM yyyy 'at' HH:mm");
    } catch {
      try {
        return format(new Date(dateStr), "dd MMM yyyy 'at' HH:mm");
      } catch {
        return dateStr;
      }
    }
  };

  const completedCount = reports.filter((r) => r.status === "complete").length;
  const draftCount = reports.filter((r) => r.status === "draft").length;

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title={t("reports_title", "Report Center & Donor Documents")}
        description={t("reports_subtitle", "Visual infographics for donors and stakeholders, individual child dossiers, and official compliance reports.")}
        icon={FileText}
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={loadReports}
              disabled={loading}
              className="text-xs h-9 gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              {t("reports_btn_refresh", "Refresh")}
            </Button>
            <Link href={ROUTES.PDF_BUILDER}>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold h-9 px-4 gap-2 shadow-sm cursor-pointer">
                <FileCheck className="w-4 h-4" />
                {t("reports_btn_pdf_builder", "Custom PDF Builder")}
              </Button>
            </Link>
          </div>
        }
      />

      {/* Hero PDF Report Builder Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 rounded-2xl p-5 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-bold tracking-wider uppercase backdrop-blur-xs">
              {t("reports_banner_badge_vector", "Vector Charts & Layout Designer")}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 text-[10px] font-semibold">
              {settings?.centerName ? `${settings.centerName} — ${isSwahili ? "Muundo Rasmi" : "Official Format"}` : t("reports_banner_badge_format", "Official Center Format")}
            </span>
          </div>
          <h2 className="text-lg font-bold text-white tracking-tight">
            {t("reports_banner_title", "PDF Report Builder & Designer")}
          </h2>
          <p className="text-xs text-blue-100 max-w-xl">
            {t("reports_banner_desc", "Design custom reports, select themes, toggle demographic pie charts & age breakdown bars, and generate print-ready PDFs with official signature seals.")}
          </p>
        </div>

        <Link href={ROUTES.PDF_BUILDER} className="shrink-0">
          <Button className="bg-white hover:bg-blue-50 text-blue-800 font-bold text-xs h-10 px-5 shadow-sm rounded-xl gap-2 transition-transform active:scale-95 cursor-pointer">
            <FileCheck className="w-4 h-4 text-blue-700" />
            <span>{t("reports_banner_btn_launch", "Launch PDF Designer")}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </Link>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="monthly" className="space-y-6">
        <TabsList className="bg-gray-100 p-1 rounded-xl flex flex-wrap gap-1">
          <TabsTrigger
            value="monthly"
            className="px-4 py-2 text-xs font-bold rounded-lg flex items-center gap-2 cursor-pointer"
          >
            <FileText className="w-4 h-4 text-blue-600" />
            {t("reports_tab_compliance", "Generated Compliance Reports")} ({reports.length})
          </TabsTrigger>
          <TabsTrigger
            value="donor"
            className="px-4 py-2 text-xs font-bold rounded-lg flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-blue-600" />
            {t("reports_tab_donor", "Executive Donor & Stakeholder Report")}
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: Monthly Compliance Reports */}
        <TabsContent value="monthly" className="space-y-6">
          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-xl bg-white border border-gray-200/80 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">{t("reports_kpi_all", "All Generated Reports")}</p>
                <p className="text-2xl font-bold text-gray-900 mt-0.5">{reports.length}</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                <FileText className="w-5 h-5" />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-gray-200/80 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">{t("reports_kpi_completed", "Completed & Exported")}</p>
                <p className="text-2xl font-bold text-emerald-600 mt-0.5">{completedCount}</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-gray-200/80 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">{t("reports_kpi_drafts", "Draft Reports")}</p>
                <p className="text-2xl font-bold text-amber-600 mt-0.5">{draftCount}</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
                <Clock className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Filter Panel */}
          <ReportsFilterPanel
            filters={filters}
            onFilterChange={setFilter}
            onReset={resetFilters}
          />

          {/* Reports List Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-48 bg-gray-100 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : filteredReports.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No reports found"
              description={
                filters.query || filters.status !== "all"
                  ? "No reports matched your search filters. Try clearing the search or status filter."
                  : "No reports have been generated yet. Use the PDF Builder to create one."
              }
              actionLabel={
                filters.query || filters.status !== "all" ? "Clear Filters" : undefined
              }
              onAction={resetFilters}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredReports.map((report) => {
                const isComplete = report.status === "complete";
                const isPdfBuilt = !report.templateId && ((report as any).title || report.templateName);
                const childrenCount = (report as any).childrenCount;
                const staffCount = (report as any).staffCount;

                return (
                  <Card
                    key={report.id}
                    className="group border border-gray-200/90 shadow-xs hover:shadow-md hover:border-brand-300 transition-all rounded-2xl overflow-hidden flex flex-col justify-between bg-white"
                  >
                    <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
                      <div className="space-y-3">
                        {/* Top row: Status Badge + Date */}
                        <div className="flex items-center justify-between gap-2">
                          <Badge
                            variant="outline"
                            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 ${
                              isComplete
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-amber-50 text-amber-700 border-amber-200"
                            }`}
                          >
                            {isComplete ? (
                              <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                            ) : (
                              <Clock className="w-3 h-3 mr-1 text-amber-600" />
                            )}
                            {report.status || "complete"}
                          </Badge>

                          <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                            <Calendar className="w-3 h-3" />
                            <span>{formatDateDisplay(report.generatedAt)}</span>
                          </div>
                        </div>

                        {/* Title */}
                        <div>
                          <h3 className="font-bold text-gray-900 text-base leading-tight group-hover:text-brand-700 transition-colors line-clamp-2">
                            {report.templateName || (report as any).title || "Monthly Compliance Report"}
                          </h3>
                          {report.centerName && (
                            <p className="text-[11px] text-muted-foreground mt-0.5 font-medium">
                              {report.centerName}
                            </p>
                          )}
                        </div>

                        {/* Metadata badges */}
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {report.selectedChildName && (
                            <Badge
                              variant="secondary"
                              className="text-[11px] bg-violet-50 text-violet-700 border-violet-200 gap-1 font-semibold"
                            >
                              <Baby className="w-3 h-3" />
                              {report.selectedChildName}
                            </Badge>
                          )}

                          {typeof childrenCount === "number" && childrenCount > 0 && (
                            <Badge
                              variant="secondary"
                              className="text-[11px] bg-blue-50 text-blue-700 border-blue-200 gap-1 font-semibold"
                            >
                              <Baby className="w-3 h-3" />
                              {childrenCount} {isSwahili ? "Watoto" : "Children"}
                            </Badge>
                          )}

                          {typeof staffCount === "number" && staffCount > 0 && (
                            <Badge
                              variant="secondary"
                              className="text-[11px] bg-blue-50 text-blue-700 border-blue-200 gap-1 font-semibold"
                            >
                              <Users className="w-3 h-3" />
                              {staffCount} {isSwahili ? "Wafanyakazi" : "Staff"}
                            </Badge>
                          )}
                        </div>

                        {/* Author */}
                        <p className="text-xs text-gray-600 flex items-center gap-1.5 pt-1">
                          <User className="w-3.5 h-3.5 text-gray-400" />
                          <span>
                            {isSwahili ? "Imetayarishwa na:" : "Prepared by:"}{" "}
                            <strong className="text-gray-800 font-semibold">
                              {report.generatedByName || (report as any).preparedBy || (isSwahili ? "Mfanyakazi" : "Staff")}
                            </strong>
                          </span>
                        </p>
                      </div>

                      {/* Card Footer Actions */}
                      <div className="pt-3.5 border-t border-gray-100 flex items-center justify-between gap-2">
                        <Link
                          href={`/dashboard/reports/export/${report.id}`}
                          className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 group-hover:underline"
                        >
                          <span>{isSwahili ? "Tazama na Chaguo za Upakuaji" : "View & Export Options"}</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                        </Link>

                        {isManager && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleDelete(
                                report.id,
                                report.templateName || (report as any).title || "Report"
                              )
                            }
                            disabled={deletingId === report.id}
                            className="h-7 w-7 p-0 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                            title="Delete report from history"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* TAB 2: Executive Donor & Stakeholder Report */}
        <TabsContent value="donor" className="space-y-4">
          <DonorExecutiveReport />
        </TabsContent>
      </Tabs>
    </div>
  );
}

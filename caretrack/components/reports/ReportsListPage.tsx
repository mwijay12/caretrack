"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { COLLECTIONS } from "@/constants";
import { GeneratedReport } from "@/types";
import PageHeader from "@/components/shared/PageHeader";
import ReportsFilterPanel from "@/components/search/ReportsFilterPanel";
import EmptyState from "@/components/ui/EmptyState";
import { useReportsFilters } from "@/hooks/useReportsFilters";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, ArrowRight, CheckCircle2, Clock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants";
import { FileCheck } from "lucide-react";

export default function ReportsListPage() {
  const [reports, setReports] = useState<GeneratedReport[]>([]);
  const [loading, setLoading] = useState(true);

  const { filters, setFilter, resetFilters, filteredReports } =
    useReportsFilters(reports);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const snap = await getDocs(
          query(
            collection(db, COLLECTIONS.GENERATED_REPORTS),
            orderBy("generatedAt", "desc")
          )
        );
        const data = snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as GeneratedReport[];
        setReports(data);
      } catch (err) {
        console.error("Error loading reports:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title="Report Center"
        description="Generate official monthly reports, complete draft records, and export DOCX or PDF files."
        icon={FileText}
        action={
          <Link href={ROUTES.PDF_BUILDER}>
            <Button className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold h-9 px-4 gap-2">
              <FileCheck className="w-4 h-4" />
              PDF Report Builder
            </Button>
          </Link>
        }
      />

      {/* Filter Panel */}
      <ReportsFilterPanel
        filters={filters}
        onFilterChange={setFilter}
        onReset={resetFilters}
      />

      {/* Reports List */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filteredReports.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No reports found"
          description={
            filters.query || filters.status !== "all"
              ? "No reports matched your search filters."
              : "No reports have been generated yet."
          }
          actionLabel={filters.query || filters.status !== "all" ? "Clear Filters" : undefined}
          onAction={resetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredReports.map((report) => (
            <Card
              key={report.id}
              className="hover:shadow-md hover:border-brand-300 transition-all border border-gray-200"
            >
              <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant="outline"
                      className={`text-[10px] font-semibold uppercase ${
                        report.status === "complete"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}
                    >
                      {report.status === "complete" ? (
                        <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                      ) : (
                        <Clock className="w-3 h-3 mr-1 text-amber-600" />
                      )}
                      {report.status}
                    </Badge>
                  </div>

                  <h3 className="font-bold text-gray-900 text-base leading-snug">
                    {report.templateName}
                  </h3>

                  {report.selectedChildName && (
                    <p className="text-xs text-brand-600 font-medium">
                      Child: {report.selectedChildName}
                    </p>
                  )}

                  <p className="text-xs text-gray-500">
                    By: {report.generatedByName}
                  </p>
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                  <Link
                    href={`/dashboard/reports/export/${report.id}`}
                    className="text-xs text-brand-600 font-bold hover:underline flex items-center gap-1"
                  >
                    View & Export Report
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

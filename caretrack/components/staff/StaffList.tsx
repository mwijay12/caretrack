"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { LayoutGrid, List, UserCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StaffProfile } from "@/types";
import StaffCard from "./StaffCard";
import StaffTable from "./StaffTable";
import StaffFilters, { StaffFilterState } from "./StaffFilters";
import EmptyState from "@/components/shared/EmptyState";
import { extractUniquePositions } from "@/lib/firebase/staff";
import { useAuthContext } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { ROUTES } from "@/constants";

interface StaffListProps {
  staff: StaffProfile[];
  loading: boolean;
}

const ITEMS_PER_PAGE = 10;

// ─── Loading skeleton ──────────────────────────────────────────────────────────

function StaffListSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border bg-white p-5 space-y-4"
        >
          <div className="flex items-start justify-between">
            <Skeleton className="w-14 h-14 rounded-full" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-24" />
          </div>
          <div className="border-t pt-3 space-y-1.5">
            <Skeleton className="h-3.5 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Component ─────────────────────────────────────────────────────────────────

export default function StaffList({ staff, loading }: StaffListProps) {
  const router = useRouter();
  const { isManager } = useAuthContext();
  const { t, isSwahili } = useLanguage();

  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<StaffFilterState>({
    search: "",
    status: "all",
    position: "all",
    staffType: "all",
  });

  // Extract unique positions for the filter dropdown
  const positions = useMemo(() => extractUniquePositions(staff), [staff]);

  // ── Client-side filtering ──────────────────────────────────
  const filteredStaff = useMemo(() => {
    return staff.filter((member) => {
      const searchTerm = filters.search.toLowerCase();
      const matchesSearch =
        !filters.search ||
        member.name.toLowerCase().includes(searchTerm) ||
        member.position.toLowerCase().includes(searchTerm) ||
        (member.dutyStation || "").toLowerCase().includes(searchTerm) ||
        (member.contractId || "").toLowerCase().includes(searchTerm);

      const matchesStatus =
        filters.status === "all" ||
        (filters.status === "active" && member.isActive) ||
        (filters.status === "inactive" && !member.isActive);

      const matchesPosition =
        filters.position === "all" ||
        member.position === filters.position;

      const matchesStaffType =
        !filters.staffType ||
        filters.staffType === "all" ||
        member.staffType === filters.staffType;

      return matchesSearch && matchesStatus && matchesPosition && matchesStaffType;
    });
  }, [staff, filters]);

  // ── Pagination ─────────────────────────────────────────────
  const totalPages = Math.max(
    1,
    Math.ceil(filteredStaff.length / ITEMS_PER_PAGE)
  );

  const paginatedStaff = filteredStaff.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleFiltersChange = (newFilters: StaffFilterState) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  // ── Loading ────────────────────────────────────────────────
  if (loading) return <StaffListSkeleton />;

  return (
    <div className="space-y-4">
      {/* Filters */}
      <StaffFilters
        filters={filters}
        onFiltersChange={handleFiltersChange}
        totalCount={staff.length}
        filteredCount={filteredStaff.length}
        positions={positions}
      />

      {/* View toggle */}
      <div className="flex items-center justify-end gap-1">
        <Button
          variant={viewMode === "grid" ? "default" : "ghost"}
          size="icon"
          className={`h-8 w-8 ${
            viewMode === "grid"
              ? "bg-blue-600 hover:bg-blue-700 text-white"
              : "text-gray-500"
          }`}
          onClick={() => setViewMode("grid")}
          title={isSwahili ? "Mwonekano wa gridi" : "Grid view"}
        >
          <LayoutGrid className="w-4 h-4" />
        </Button>
        <Button
          variant={viewMode === "table" ? "default" : "ghost"}
          size="icon"
          className={`h-8 w-8 ${
            viewMode === "table"
              ? "bg-blue-600 hover:bg-blue-700 text-white"
              : "text-gray-500"
          }`}
          onClick={() => setViewMode("table")}
          title={isSwahili ? "Mwonekano wa jedwali" : "Table view"}
        >
          <List className="w-4 h-4" />
        </Button>
      </div>

      {/* Empty state */}
      {filteredStaff.length === 0 ? (
        <EmptyState
          icon={UserCircle}
          title={
            filters.search ||
            filters.status !== "all" ||
            filters.position !== "all"
              ? t("staff_no_match")
              : t("staff_no_members_yet")
          }
          description={
            filters.search ||
            filters.status !== "all" ||
            filters.position !== "all"
              ? t("staff_adjust_filters")
              : isManager
              ? t("staff_get_started")
              : (isSwahili ? "Bado hakuna wafanyakazi waliosajiliwa kwenye mfumo." : "No staff members have been added to the system yet.")
          }
          action={
            isManager &&
            !filters.search &&
            filters.status === "all" &&
            filters.position === "all" ? (
              <Button
                onClick={() => router.push(`${ROUTES.STAFF}/new`)}
                className="bg-blue-600 hover:bg-blue-700 text-white"
                size="sm"
              >
                {t("staff_add_first")}
              </Button>
            ) : undefined
          }
          className="py-20"
        />
      ) : (
        <>
          {/* Grid or table */}
          {viewMode === "grid" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {paginatedStaff.map((member) => (
                <StaffCard key={member.id} staff={member} />
              ))}
            </div>
          ) : (
            <StaffTable staff={paginatedStaff} />
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCurrentPage((p) => Math.max(1, p - 1))
                  }
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>

                {/* Page numbers */}
                <div className="flex items-center gap-1">
                  {Array.from({
                    length: Math.min(5, totalPages),
                  }).map((_, i) => {
                    const page = i + 1;
                    return (
                      <Button
                        key={page}
                        variant={
                          currentPage === page ? "default" : "outline"
                        }
                        size="sm"
                        className={`w-8 h-8 p-0 ${
                          currentPage === page
                            ? "bg-violet-600 hover:bg-violet-700"
                            : ""
                        }`}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </Button>
                    );
                  })}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

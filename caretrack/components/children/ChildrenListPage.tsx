"use client";

import Link from "next/link";
import { ROUTES } from "@/constants";
import PageHeader from "@/components/shared/PageHeader";
import ChildrenFilterPanel from "@/components/search/ChildrenFilterPanel";
import EmptyState from "@/components/ui/EmptyState";
import { useRealtimeChildren } from "@/hooks/useRealtimeChildren";
import { useAuthContext } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Baby, Plus, Calendar, GraduationCap, ArrowRight, WifiOff, ShieldCheck } from "lucide-react";

export default function ChildrenListPage() {
  const { isManager, isSocialWorker } = useAuthContext();
  const {
    filteredChildren,
    initialLoad,
    error,
    fromCache,
    filters,
    setFilter,
    resetFilters,
    activeFilterCount,
  } = useRealtimeChildren();

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title="Children Profiles"
        description="Manage profiles, education, health records, and legal documents for all children in real time."
        icon={Baby}
        action={
          isManager || isSocialWorker ? (
            <Link href={`${ROUTES.CHILDREN}/new`}>
              <Button className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold h-10 px-4">
                <Plus className="w-4 h-4 mr-2" />
                Add New Child
              </Button>
            </Link>
          ) : undefined
        }
      />

      {/* PDPC Sandbox & Fictitious Demo Records Notice */}
      <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/70 shadow-xs flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-xs font-bold text-blue-950">
              Mazingira ya Majaribio (PDPC Sandbox Demo Environment)
            </h3>
            <span className="text-[10px] font-semibold bg-blue-200/80 text-blue-800 px-2 py-0.5 rounded-full">
              Taarifa za Mfano / Simulated Data
            </span>
          </div>
          <p className="text-[11px] text-blue-900 leading-relaxed">
            Rekodi na wasifu wote wa watoto unaoonekana hapa ni <strong>taarifa za kubuni (fictitious sample records)</strong> kwa madhumuni ya mafunzo na maonyesho ya mfumo kulingana na Kifungu cha 30 cha Sheria ya PDPA 2022. Hakuna taarifa halisi au siri za mtoto yeyote zinazowekwa hadharani.
          </p>
        </div>
      </div>

      {/* Subtitle / Cache status */}
      {fromCache && (
        <div className="flex items-center gap-2 p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800">
          <WifiOff className="w-4 h-4 text-amber-600 shrink-0" />
          <span>Showing cached profiles. Reconnecting to Firestore for live updates...</span>
        </div>
      )}

      {/* Error alert */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
          {error}
        </div>
      )}

      {/* Enhanced Filter Panel */}
      <ChildrenFilterPanel
        filters={filters}
        onFilterChange={setFilter}
        onReset={resetFilters}
        activeCount={activeFilterCount}
      />

      {/* Children Grid */}
      {initialLoad ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-44 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filteredChildren.length === 0 ? (
        <EmptyState
          icon={Baby}
          title="No children found"
          description={
            activeFilterCount > 0
              ? "No children matched your filter criteria."
              : "No children profiles have been added yet."
          }
          actionLabel={activeFilterCount > 0 ? "Clear Filters" : isManager ? "Add Child" : undefined}
          onAction={activeFilterCount > 0 ? resetFilters : undefined}
          actionHref={activeFilterCount === 0 && isManager ? `${ROUTES.CHILDREN}/new` : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredChildren.map((child) => (
            <Link
              key={child.id}
              href={`${ROUTES.CHILDREN}/${child.id}`}
              className="group bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-brand-300 transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start gap-4">
                  <Avatar className="w-14 h-14 border-2 border-brand-100 shrink-0">
                    <AvatarImage src={child.photoURL || ""} alt={child.fullName || child.name} />
                    <AvatarFallback className="bg-brand-100 text-brand-700 font-bold">
                      {(child.fullName || child.name || "C").charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-gray-900 text-base group-hover:text-brand-600 transition-colors truncate">
                      {child.fullName || child.name}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      <span className="text-[9px] font-bold bg-blue-100 text-blue-800 border border-blue-200 px-1.5 py-0.5 rounded">
                        DEMO
                      </span>
                      <Badge
                        variant="outline"
                        className="text-[10px] bg-blue-50 text-blue-700 border-blue-200 capitalize"
                      >
                        {child.gender || "Not specified"}
                      </Badge>
                      {child.status && (
                        <Badge
                          variant="outline"
                          className="text-[10px] bg-gray-100 text-gray-700 border-gray-200 capitalize"
                        >
                          {child.status}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 pt-1 text-xs text-gray-600">
                  {child.educationLevel && (
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span className="truncate">{child.educationLevel}</span>
                    </div>
                  )}
                  {child.admissionDate && (
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span>Admitted: {child.admissionDate}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 mt-3 border-t border-gray-100 flex items-center justify-between text-xs text-brand-600 font-medium">
                <span>View Full Profile</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

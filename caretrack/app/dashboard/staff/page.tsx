"use client";

import { useRouter } from "next/navigation";
import { UserCircle, UserPlus, AlertCircle, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import StaffList from "@/components/staff/StaffList";
import { useRealtimeStaff } from "@/hooks/useRealtimeStaff";
import { useAuthContext } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { ROUTES } from "@/constants";

export default function StaffPage() {
  const router = useRouter();
  const { isManager } = useAuthContext();
  const { t, isSwahili } = useLanguage();

  const {
    allStaff,
    filteredStaff,
    loading,
    initialLoad,
    error,
    fromCache,
  } = useRealtimeStaff();

  return (
    <div className="space-y-6">
      {/* Page header */}
      <PageHeader
        title={t("staff_page_title")}
        description={
          initialLoad
            ? t("staff_page_loading")
            : `${allStaff.length} ${t("staff_page_desc")}`
        }
        icon={UserCircle}
        action={
          isManager ? (
            <Button
              size="sm"
              className="bg-brand-600 hover:bg-brand-700 text-white"
              onClick={() => router.push(`${ROUTES.STAFF}/new`)}
            >
              <UserPlus className="w-4 h-4 mr-2" />
              {t("staff_add_member")}
            </Button>
          ) : undefined
        }
      />

      {/* Subtitle / Cache status */}
      {fromCache && (
        <div className="flex items-center gap-2 p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800">
          <WifiOff className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{t("staff_cached_alert")}</span>
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-red-800">
              {t("staff_failed_load")}
            </p>
            <p className="text-sm text-red-600 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Staff list */}
      <StaffList staff={filteredStaff} loading={initialLoad} />
    </div>
  );
}

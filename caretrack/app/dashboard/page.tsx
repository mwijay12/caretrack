"use client";

import { useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useDashboardStats } from "@/hooks/useDashboardStats";
import { useRealtimeChildren } from "@/hooks/useRealtimeChildren";
import WelcomeBanner from "@/components/dashboard/WelcomeBanner";
import StatsGrid from "@/components/dashboard/StatsGrid";
import RecentAdmissions from "@/components/dashboard/RecentAdmissions";
import QuickActions from "@/components/dashboard/QuickActions";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";
import DashboardAlertCards from "@/components/alerts/DashboardAlertCards";
import { useState } from "react";
import { Database, Sparkles, AlertCircle, WifiOff } from "lucide-react";
import { seedInitialDatabase } from "@/lib/firebase/seed";
import { useAuthContext } from "@/context/AuthContext";
import PresentationCharts from "@/components/analytics/PresentationCharts";

function AccessAlertHandler() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const access = searchParams.get("access");
    if (access === "denied") {
      toast.error(
        "Access denied. You don't have permission to view that page.",
        { duration: 5000 }
      );
      window.history.replaceState({}, "", "/dashboard");
    }
  }, [searchParams]);

  return null;
}

export default function DashboardPage() {
  const { user, isDemo } = useAuthContext();
  const dashboardStats = useDashboardStats();
  const { allChildren, initialLoad: childrenLoading } = useRealtimeChildren();
  const [seeding, setSeeding] = useState(false);

  const loading = dashboardStats.loading && childrenLoading;

  const handleSeedDatabase = async () => {
    if (isDemo) {
      const { blockDemoAction } = await import("@/lib/demo/guard");
      blockDemoAction(true);
      return;
    }
    setSeeding(true);
    const toastId = toast.loading("Populating Firestore database with demo collections...");
    try {
      const result = await seedInitialDatabase(user?.uid || "system");
      if (result.success) {
        toast.success(result.message, { id: toastId });
      } else {
        toast.error(result.message, { id: toastId });
      }
    } catch (err) {
      toast.error("Failed to seed database.", { id: toastId });
    } finally {
      setSeeding(false);
    }
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (dashboardStats.error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center">
          <AlertCircle className="w-7 h-7 text-red-400" />
        </div>
        <div className="text-center">
          <h3 className="text-base font-semibold text-gray-900 mb-1">
            Failed to Load Dashboard
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            {dashboardStats.error}
          </p>
        </div>
      </div>
    );
  }

  const recentAdmissionsList = allChildren.slice(0, 5);
  const isDatabaseEmpty = dashboardStats.totalChildren === 0 && dashboardStats.totalStaff === 0;

  return (
    <div className="space-y-6">
      <Suspense fallback={null}>
        <AccessAlertHandler />
      </Suspense>

      {/* Page header */}
      <div className="flex items-center justify-between animate-fade-in-down">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Real-time overview of the children&apos;s home center
          </p>
        </div>

        {dashboardStats.fromCache && (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800">
            <WifiOff className="w-3.5 h-3.5 text-amber-600" />
            <span>Cached</span>
          </div>
        )}
      </div>

      {/* Database Empty Banner — never in guest preview (read-only mock) */}
      {isDatabaseEmpty && !isDemo && (
        <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 border border-blue-200 rounded-xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-fade-in-down">
          <div className="flex items-start gap-3.5">
            <div className="p-3 bg-blue-600 text-white rounded-xl shadow-sm">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-base">Your Cloud Firestore Database is Empty</h3>
              <p className="text-sm text-muted-foreground mt-0.5">
                Populate complete presentation demo dataset with 10 Tanzanian children &amp; babies (with authentic photos and stories), 9 staff (Social Worker David Mwijay, House Mothers, Doctor, Volunteers), healthcare records, care plans, and pantry consumables stock.
              </p>
            </div>
          </div>
          <button
            onClick={handleSeedDatabase}
            disabled={seeding}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 text-white font-medium text-sm rounded-lg transition-colors whitespace-nowrap shadow-sm"
          >
            <Sparkles className="w-4 h-4" />
            {seeding ? "Populating Demo Dataset..." : "Load Presentation Demo"}
          </button>
        </div>
      )}

      {/* Welcome banner */}
      <div className="animate-fade-in-up" style={{ animationDelay: '100ms', animationFillMode: 'both' }}>
        <WelcomeBanner />
      </div>

      {/* Active Alerts section */}
      <div className="animate-fade-in-up" style={{ animationDelay: '200ms', animationFillMode: 'both' }}>
        <DashboardAlertCards />
      </div>

      {/* Real-time Stats cards */}
      <div className="animate-fade-in-up" style={{ animationDelay: '300ms', animationFillMode: 'both' }}>
        <StatsGrid stats={dashboardStats} loading={false} />
      </div>

      {/* Presentation Charts & Analytics Overview */}
      <div className="animate-fade-in-up" style={{ animationDelay: '400ms', animationFillMode: 'both' }}>
        <PresentationCharts />
      </div>

      {/* Bottom section — recent admissions + quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in-up" style={{ animationDelay: '500ms', animationFillMode: 'both' }}>
        <div className="lg:col-span-2">
          <RecentAdmissions admissions={recentAdmissionsList} loading={false} />
        </div>

        <div>
          <QuickActions />
        </div>
      </div>
    </div>
  );
}

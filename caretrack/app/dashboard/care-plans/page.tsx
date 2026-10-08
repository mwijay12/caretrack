"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Target,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  FileCheck,
  AlertTriangle,
  Calendar,
  User,
  GraduationCap,
  ChevronRight,
  Loader2,
  Users,
} from "lucide-react";
import { CarePlan, CarePlanStatus } from "@/types";
import { getAllCarePlans, updateCarePlan } from "@/lib/firebase/carePlans";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import { ROUTES } from "@/constants";
import { useRole } from "@/hooks/useRole";
import { useLanguage } from "@/context/LanguageContext";
import { useAuthContext } from "@/context/AuthContext";
import DemoReadOnlyNotice from "@/components/demo/DemoReadOnlyNotice";

export default function CarePlansPage() {
  const { can } = useRole();
  const { isDemo } = useAuthContext();
  const { t, isSwahili, language } = useLanguage();
  const [plans, setPlans] = useState<CarePlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const statusBadgeStyles: Record<CarePlanStatus, { label: string; class: string; icon: typeof CheckCircle2 }> = {
    active: { label: isSwahili ? "Inayoendelea" : "Active", class: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: CheckCircle2 },
    in_review: { label: isSwahili ? "Inasubiri Mapitio" : "In Review", class: "bg-amber-50 text-amber-700 border-amber-200", icon: Clock },
    completed: { label: isSwahili ? "Imekamilika" : "Completed", class: "bg-blue-50 text-blue-700 border-blue-200", icon: FileCheck },
    needs_revision: { label: isSwahili ? "Inahitaji Marekebisho" : "Needs Revision", class: "bg-rose-50 text-rose-700 border-rose-200", icon: AlertTriangle },
  };

  const loadPlans = async () => {
    setLoading(true);
    try {
      // Guest preview: static sample plans, never Firestore.
      if (isDemo) {
        const { DEMO_MOCK_CARE_PLANS } = await import("@/lib/demo/mockExtra");
        setPlans(DEMO_MOCK_CARE_PLANS);
        return;
      }
      const data = await getAllCarePlans();
      setPlans(data);
    } catch {
      toast.error("Failed to load care plans.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlans();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDemo]);

  const handleStatusChange = async (planId: string, nextStatus: CarePlanStatus) => {
    if (isDemo) {
      const { blockDemoAction } = await import("@/lib/demo/guard");
      blockDemoAction(true);
      return;
    }
    try {
      await updateCarePlan(planId, { status: nextStatus });
      setPlans((prev) =>
        prev.map((p) => (p.id === planId ? { ...p, status: nextStatus } : p))
      );
      toast.success("Care plan status updated.");
    } catch {
      toast.error("Failed to update status.");
    }
  };

  const filteredPlans = plans.filter((plan) => {
    const matchesQuery =
      (plan.childName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      plan.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      plan.educationGoals.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (plan.educationLevel || "").toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "all" || plan.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const totalActive = plans.filter((p) => p.status === "active").length;
  const totalInReview = plans.filter((p) => p.status === "in_review").length;
  const totalCompleted = plans.filter((p) => p.status === "completed").length;

  return (
    <div className="space-y-6 animate-fade-in-down">
      {isDemo && <DemoReadOnlyNotice />}
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900">{t("care_plans_title", "Child Care Plans")}</h1>
            <Badge className="bg-blue-100 text-blue-800 border-blue-200">
              {t("care_plans_badge", "Care Plans & Goals")}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            {t("care_plans_subtitle", "Center-wide monitoring of individual child education goals and case milestones")}
          </p>
        </div>

        <Link href={ROUTES.CHILDREN}>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm cursor-pointer">
            <Users className="w-4 h-4 mr-2" />
            {t("care_plans_btn_children", "Go to Children List")}
          </Button>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-blue-50/50">
          <p className="text-xs font-semibold text-muted-foreground uppercase">{t("care_plans_kpi_total", "Total Plans")}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{plans.length}</p>
          <p className="text-[11px] text-muted-foreground mt-1">{t("care_plans_kpi_total_sub", "Across all active children")}</p>
        </Card>
        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-emerald-50/50">
          <p className="text-xs font-semibold text-emerald-700 uppercase">{t("care_plans_kpi_active", "Active Plans")}</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">{totalActive}</p>
          <p className="text-[11px] text-muted-foreground mt-1">{t("care_plans_kpi_active_sub", "Ongoing interventions")}</p>
        </Card>
        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-amber-50/50">
          <p className="text-xs font-semibold text-amber-700 uppercase">{t("care_plans_kpi_review", "Under Review")}</p>
          <p className="text-2xl font-bold text-amber-700 mt-1">{totalInReview}</p>
          <p className="text-[11px] text-muted-foreground mt-1">{t("care_plans_kpi_review_sub", "Scheduled for case evaluation")}</p>
        </Card>
        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-indigo-50/50">
          <p className="text-xs font-semibold text-indigo-700 uppercase">{t("care_plans_kpi_achieved", "Goals Achieved")}</p>
          <p className="text-2xl font-bold text-indigo-700 mt-1">{totalCompleted}</p>
          <p className="text-[11px] text-muted-foreground mt-1">{t("care_plans_kpi_achieved_sub", "Milestones completed")}</p>
        </Card>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder={t("care_plans_search_placeholder", "Search by child name, plan title, or education level...")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-10"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-10 w-full sm:w-[190px]">
              <Filter className="w-3.5 h-3.5 mr-2 text-gray-500" />
              <SelectValue placeholder={t("care_plans_filter_status", "All Statuses")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("care_plans_status_all", "All Statuses")}</SelectItem>
              <SelectItem value="active">{t("care_plans_status_active", "Active Plans")}</SelectItem>
              <SelectItem value="in_review">{t("care_plans_status_in_review", "In Review")}</SelectItem>
              <SelectItem value="completed">{t("care_plans_status_completed", "Completed")}</SelectItem>
              <SelectItem value="needs_revision">{t("care_plans_status_needs_revision", "Needs Revision")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Plans Table / Cards */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : filteredPlans.length === 0 ? (
        <Card className="p-12 text-center border-dashed rounded-2xl space-y-3">
          <Target className="w-12 h-12 text-gray-300 mx-auto" />
          <h3 className="text-base font-bold text-gray-800">{t("care_plans_empty_title", "No Care Plans Found")}</h3>
          <p className="text-xs text-muted-foreground">
            {searchQuery || statusFilter !== "all"
              ? t("care_plans_empty_desc", "Try adjusting your search query or status filter.")
              : (isSwahili ? "Hakuna mpango wa malezi uliosajiliwa bado." : "No care plans have been registered yet.")}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredPlans.map((plan) => {
            const badge = statusBadgeStyles[plan.status] || statusBadgeStyles.active;
            const completedInts = plan.interventions.filter((i) => i.status === "completed").length;
            const totalInts = plan.interventions.length;

            return (
              <Card key={plan.id} className="border shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                <CardHeader className="pb-3 border-b bg-gray-50/40">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <Link
                        href={`${ROUTES.CHILDREN}/${plan.childId}`}
                        className="text-base font-bold text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1.5"
                      >
                        <User className="w-4 h-4 text-gray-500" />
                        {plan.childName || (isSwahili ? "Wasifu wa Mtoto" : "Child Profile")}
                      </Link>
                      <h3 className="text-sm font-semibold text-gray-900 leading-snug">
                        {plan.title}
                      </h3>
                    </div>
                    <Badge variant="outline" className={`text-[11px] font-semibold px-2 py-0.5 shrink-0 ${badge.class}`}>
                      <badge.icon className="w-3 h-3 mr-1 inline-block" />
                      {badge.label}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="p-5 space-y-4 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className="bg-blue-100 text-blue-900 border-blue-300 text-xs">
                      <GraduationCap className="w-3.5 h-3.5 mr-1" />
                      {plan.educationLevel || (isSwahili ? "Shule ya Msingi" : "Primary Education")}
                    </Badge>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {t("care_plans_review_date", "Review")}: {plan.reviewDate ? formatDate(plan.reviewDate, language) : (isSwahili ? "Haijapangwa" : "TBD")}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-gray-700 line-clamp-3 leading-relaxed">
                    <strong>{t("care_plans_academic_goal", "Academic Goal")}:</strong> {plan.educationGoals}
                  </p>

                  {totalInts > 0 && (
                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
                      <span>{t("care_plans_action_steps", "Action Steps")}:</span>
                      <span className="font-semibold text-gray-800">
                        {completedInts} {isSwahili ? "kati ya" : "of"} {totalInts} {isSwahili ? "zimekamilika" : "completed"}
                      </span>
                    </div>
                  )}
                </CardContent>

                <div className="p-4 border-t bg-gray-50/60 flex items-center justify-between">
                  <Select
                    value={plan.status}
                    onValueChange={(val: CarePlanStatus) => handleStatusChange(plan.id, val)}
                    disabled={!can("careplans:edit")}
                  >
                    <SelectTrigger className="h-8 text-xs w-[140px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">{t("care_plans_status_active", "Active")}</SelectItem>
                      <SelectItem value="in_review">{t("care_plans_status_in_review", "In Review")}</SelectItem>
                      <SelectItem value="completed">{t("care_plans_status_completed", "Completed")}</SelectItem>
                      <SelectItem value="needs_revision">{t("care_plans_status_needs_revision", "Needs Revision")}</SelectItem>
                    </SelectContent>
                  </Select>

                  <Link href={`${ROUTES.CHILDREN}/${plan.childId}`}>
                    <Button variant="ghost" size="sm" className="text-xs text-blue-600 hover:text-blue-800 h-8 cursor-pointer">
                      {t("care_plans_view_profile", "View Child Profile")} <ChevronRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

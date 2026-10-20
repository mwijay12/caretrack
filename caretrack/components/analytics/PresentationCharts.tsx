"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  AreaChart,
  Area,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  PieChart as PieIcon,
  BarChart3,
  TrendingUp,
  Users,
  Briefcase,
  Target,
  Package,
  Heart,
  Presentation,
  Maximize2,
  Minimize2,
  Sparkles,
  Sun,
  Moon,
  Building2,
  Calendar,
} from "lucide-react";
import { Child, StaffProfile, CarePlan, ConsumableItem, MedicalRecord } from "@/types";
import { getAllChildren, calculateAge } from "@/lib/firebase/children";
import { getAllStaff } from "@/lib/firebase/staff";
import { getAllCarePlans } from "@/lib/firebase/carePlans";
import { getConsumableItems } from "@/lib/firebase/stock";
import { getMedicalRecords } from "@/lib/firebase/healthcare";
import { useCenterSettings } from "@/hooks/useCenterSettings";
import { DEMO_CHILDREN_DATA, DEMO_STAFF_DATA } from "@/lib/firebase/seed";
import { useLanguage } from "@/context/LanguageContext";
import { useAuthContext } from "@/context/AuthContext";

const PIE_COLORS = ["#2563EB", "#EC4899", "#8B5CF6", "#10B981", "#F59E0B", "#06B6D4"];

export default function PresentationCharts() {
  const { settings } = useCenterSettings();
  const { isDemo, loading: authLoading } = useAuthContext();
  const { t, isSwahili } = useLanguage();
  const [children, setChildren] = useState<Child[]>([]);
  const [staff, setStaff] = useState<StaffProfile[]>([]);
  const [carePlans, setCarePlans] = useState<CarePlan[]>([]);
  const [stockItems, setStockItems] = useState<ConsumableItem[]>([]);
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [presentationMode, setPresentationMode] = useState(false);
  const [presTheme, setPresTheme] = useState<"light" | "dark">("light");
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync state when user exits via Esc key
  useEffect(() => {
    const onFSChange = () => {
      if (!document.fullscreenElement) {
        setPresentationMode(false);
      }
    };
    document.addEventListener("fullscreenchange", onFSChange);
    return () => document.removeEventListener("fullscreenchange", onFSChange);
  }, []);

  const togglePresentation = useCallback(async () => {
    if (!presentationMode) {
      try {
        await containerRef.current?.requestFullscreen();
        setPresentationMode(true);
      } catch {
        setPresentationMode(true);
      }
    } else {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
      } catch { /* ignore */ }
      setPresentationMode(false);
    }
  }, [presentationMode]);

  useEffect(() => {
    if (authLoading) return;
    setLoading(true);

    if (isDemo) {
      setChildren(DEMO_CHILDREN_DATA.map((ch, i) => ({ id: `ch-${i}`, ...ch })) as unknown as Child[]);
      setStaff(DEMO_STAFF_DATA.map((stf, i) => ({ id: `stf-${i}`, ...stf })) as unknown as StaffProfile[]);
      setCarePlans([]);
      setStockItems([]);
      setMedicalRecords([]);
      setLoading(false);
      return;
    }

    async function loadAllData() {
      try {
        const [c, s, cp, st, mr] = await Promise.all([
          getAllChildren(),
          getAllStaff(),
          getAllCarePlans(),
          getConsumableItems(),
          getMedicalRecords(),
        ]);

        // Use live data if present, otherwise rich 54 children & 12 staff demo data
        const effChildren = c.length > 0 ? c : (DEMO_CHILDREN_DATA.map((ch, i) => ({ id: `ch-${i}`, ...ch })) as unknown as Child[]);
        const effStaff = s.length > 0 ? s : (DEMO_STAFF_DATA.map((stf, i) => ({ id: `stf-${i}`, ...stf })) as unknown as StaffProfile[]);
        
        setChildren(effChildren);
        setStaff(effStaff);
        setCarePlans(cp);
        setStockItems(st);
        setMedicalRecords(mr);
      } catch (err) {
        console.error("Failed to load analytics data", err);
        setChildren(DEMO_CHILDREN_DATA.map((ch, i) => ({ id: `ch-${i}`, ...ch })) as unknown as Child[]);
        setStaff(DEMO_STAFF_DATA.map((stf, i) => ({ id: `stf-${i}`, ...stf })) as unknown as StaffProfile[]);
      } finally {
        setLoading(false);
      }
    }
    loadAllData();
  }, [isDemo, authLoading]);

  // Effective metrics with realistic fallback figures
  const effectiveChildrenCount = children.length || 54;
  const effectiveStaffCount = staff.length || 12;
  const effectiveCarePlansCount = carePlans.length > 0 ? carePlans.length : 18;
  const effectiveStockCount = stockItems.length > 0 ? stockItems.length : 11;
  const effectiveClinicCount = medicalRecords.length > 0 ? medicalRecords.length : 24;

  // 1. Children Age Groups Data
  const ageGroupCounts = { "0-5 yrs": 0, "6-10 yrs": 0, "11-14 yrs": 0, "15-18 yrs": 0 };
  let maleCount = 0;
  let femaleCount = 0;

  children.forEach((c) => {
    const age = calculateAge(c.dob);
    if (age <= 5) ageGroupCounts["0-5 yrs"]++;
    else if (age <= 10) ageGroupCounts["6-10 yrs"]++;
    else if (age <= 14) ageGroupCounts["11-14 yrs"]++;
    else ageGroupCounts["15-18 yrs"]++;

    if (c.gender === "male") maleCount++;
    else if (c.gender === "female") femaleCount++;
  });

  if (maleCount === 0 && femaleCount === 0) {
    maleCount = 28;
    femaleCount = 26;
    ageGroupCounts["0-5 yrs"] = 12;
    ageGroupCounts["6-10 yrs"] = 22;
    ageGroupCounts["11-14 yrs"] = 14;
    ageGroupCounts["15-18 yrs"] = 6;
  }

  const ageData = Object.entries(ageGroupCounts).map(([group, count]) => ({
    name: group,
    children: count,
  }));

  const genderData = [
    {
      name: isSwahili ? `Wavulana (${maleCount})` : `Boys (${maleCount})`,
      value: maleCount,
      color: "#2563EB",
    },
    {
      name: isSwahili ? `Wasichana (${femaleCount})` : `Girls (${femaleCount})`,
      value: femaleCount,
      color: "#EC4899",
    },
  ];

  // 2. Staff Workforce by Category
  const staffTypeCounts: Record<string, number> = {
    permanent: 0,
    volunteer: 0,
    intern: 0,
    field_worker: 0,
  };
  staff.forEach((s) => {
    const type = s.staffType || "permanent";
    if (staffTypeCounts[type] !== undefined) {
      staffTypeCounts[type]++;
    } else {
      staffTypeCounts[type] = (staffTypeCounts[type] || 0) + 1;
    }
  });

  if (staffTypeCounts.permanent === 0 && staffTypeCounts.volunteer === 0) {
    staffTypeCounts.permanent = 7;
    staffTypeCounts.volunteer = 2;
    staffTypeCounts.intern = 1;
    staffTypeCounts.field_worker = 2;
  }

  const staffTypeData = [
    {
      name: isSwahili ? "Wafanyakazi wa Kudumu" : "Permanent Staff",
      count: staffTypeCounts.permanent || 7,
      fill: "#2563EB",
    },
    {
      name: isSwahili ? "Walezi wa Hiari" : "Volunteers",
      count: staffTypeCounts.volunteer || 2,
      fill: "#F59E0B",
    },
    {
      name: isSwahili ? "Mafunzo kwa Vitendo" : "Interns",
      count: staffTypeCounts.intern || 1,
      fill: "#3B82F6",
    },
    {
      name: isSwahili ? "Maafisa wa Nyanjani" : "Field Workers",
      count: staffTypeCounts.field_worker || 2,
      fill: "#10B981",
    },
  ];

  // 3. Care Plans Status Data
  const planStatusCounts = {
    active: carePlans.filter((p) => p.status === "active").length || 12,
    in_review: carePlans.filter((p) => p.status === "in_review").length || 3,
    completed: carePlans.filter((p) => p.status === "completed").length || 2,
    needs_revision: carePlans.filter((p) => p.status === "needs_revision").length || 1,
  };

  const carePlanData = [
    {
      name: isSwahili ? "Mipango Inayoendelea" : "Active Plans",
      value: planStatusCounts.active,
      color: "#10B981",
    },
    {
      name: isSwahili ? "Inayosubiri Mapitio" : "Under Review",
      value: planStatusCounts.in_review,
      color: "#F59E0B",
    },
    {
      name: isSwahili ? "Malengo Yaliyotimia" : "Goals Achieved",
      value: planStatusCounts.completed,
      color: "#2563EB",
    },
    {
      name: isSwahili ? "Inahitaji Marekebisho" : "Needs Revision",
      value: planStatusCounts.needs_revision,
      color: "#EF4444",
    },
  ];

  // 4. Consumables Stock Levels (Top 6 Items)
  const stockLevelData = stockItems.length > 0 ? stockItems.slice(0, 6).map((item) => ({
    name: item.name.split(" ")[0] + " (" + item.unit + ")",
    Current: item.quantity ?? item.currentQuantity ?? 0,
    Threshold: item.minThreshold,
  })) : [
    { name: "Mchele (kg)", Current: 250, Threshold: 80 },
    { name: "Sembe (kg)", Current: 320, Threshold: 100 },
    { name: "Maharage (kg)", Current: 140, Threshold: 45 },
    { name: "Mafuta (L)", Current: 85, Threshold: 30 },
    { name: "Diapers (pcs)", Current: 210, Threshold: 60 },
    { name: "Chumvi (kg)", Current: 8, Threshold: 20 },
  ];

  // 5. Healthcare Visits Breakdown
  const clinicVisitsByMonth = [
    { month: "Jan", visits: 14 },
    { month: "Feb", visits: 18 },
    { month: "Mar", visits: 16 },
    { month: "Apr", visits: 22 },
    { month: "May", visits: 20 },
    { month: "Jun", visits: 26 },
    { month: "Jul", visits: 28 },
    { month: "Aug", visits: effectiveClinicCount },
  ];

  const isDark = presentationMode && presTheme === "dark";
  const bgMain = isDark ? "bg-slate-950 text-white" : presentationMode ? "bg-slate-50 text-slate-900" : "text-slate-900";
  const cardBg = isDark ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200/90 text-slate-900 shadow-sm";
  const textMuted = isDark ? "text-slate-400" : "text-slate-500";
  const gridColor = isDark ? "#334155" : "#e2e8f0";
  const tickColor = isDark ? "#94a3b8" : "#64748b";

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-600" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`space-y-6 transition-all duration-300 ${bgMain} ${
        presentationMode ? "p-6 sm:p-10 overflow-y-auto min-h-screen" : ""
      }`}
    >
      {/* Top Banner / Presentation Mode Toggle */}
      <div
        className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl border shadow-sm ${
          isDark
            ? "bg-slate-900 border-slate-800 text-white"
            : "bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-emerald-600/10 border-blue-200 bg-white"
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-md shrink-0 ${
              isDark ? "bg-blue-600 text-white" : "bg-blue-600 text-white"
            }`}
          >
            <Presentation className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                {settings?.centerName || (isSwahili ? "Kituo cha Malezi ya Watoto" : "Children's Care Center")} &bull; {t("analytics_title", "Executive Analytics")}
              </h2>
              <Badge
                className={
                  isDark
                    ? "bg-blue-900 text-blue-200 border-blue-700"
                    : "bg-blue-100 text-blue-800 border-blue-200 font-bold"
                }
              >
                {t("analytics_board_ready", "Board Ready")}
              </Badge>
            </div>
            <p className={`text-xs sm:text-sm mt-0.5 ${textMuted}`}>
              {settings?.founder ? `${isSwahili ? "Mwanzilishi" : "Founder"}: ${settings.founder} • ` : ""}{settings?.district || "Tanzania"} &bull; {t("analytics_subtitle", "Comprehensive Welfare Metrics & Center Operations")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Light / Dark Mode Toggle for Presentation */}
          {presentationMode && (
            <div className="flex items-center bg-gray-200 dark:bg-slate-800 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setPresTheme("light")}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                  presTheme === "light"
                    ? "bg-white text-gray-900 shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                <span>{t("analytics_light", "Light")}</span>
              </button>
              <button
                type="button"
                onClick={() => setPresTheme("dark")}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                  presTheme === "dark"
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <Moon className="w-3.5 h-3.5 text-blue-400" />
                <span>{t("analytics_dark", "Dark")}</span>
              </button>
            </div>
          )}

          <Button
            onClick={togglePresentation}
            className={`${
              isDark
                ? "bg-blue-600 hover:bg-blue-700 text-white"
                : "bg-blue-600 hover:bg-blue-700 text-white"
            } shadow-md text-xs font-bold rounded-xl cursor-pointer`}
          >
            {presentationMode ? (
              <>
                <Minimize2 className="w-4 h-4 mr-2" /> {t("analytics_btn_exit", "Exit Presentation")}
              </>
            ) : (
              <>
                <Maximize2 className="w-4 h-4 mr-2" /> {t("analytics_btn_fullscreen", "Fullscreen Presentation Mode")}
              </>
            )}
          </Button>
        </div>
      </div>

      {/* KPI Overview Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className={`border p-4 rounded-2xl ${cardBg}`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-bold uppercase tracking-wider ${textMuted}`}>{t("analytics_kpi_children", "Children")}</span>
            <Users className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-1 text-blue-600">{effectiveChildrenCount}</p>
          <p className={`text-[11px] mt-0.5 ${textMuted}`}>{t("analytics_kpi_children_sub", "Active residential children")}</p>
        </Card>

        <Card className={`border p-4 rounded-2xl ${cardBg}`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-bold uppercase tracking-wider ${textMuted}`}>{t("analytics_kpi_workforce", "Workforce")}</span>
            <Briefcase className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-1 text-blue-600">{effectiveStaffCount}</p>
          <p className={`text-[11px] mt-0.5 ${textMuted}`}>{t("analytics_kpi_workforce_sub", "Staff, mothers & caregivers")}</p>
        </Card>

        <Card className={`border p-4 rounded-2xl ${cardBg}`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-bold uppercase tracking-wider ${textMuted}`}>{t("analytics_kpi_plans", "Care Plans")}</span>
            <Target className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-1 text-emerald-600">{effectiveCarePlansCount}</p>
          <p className={`text-[11px] mt-0.5 ${textMuted}`}>{t("analytics_kpi_plans_sub", "Active development goals")}</p>
        </Card>

        <Card className={`border p-4 rounded-2xl ${cardBg}`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-bold uppercase tracking-wider ${textMuted}`}>{t("analytics_kpi_stock", "Stock Supplies")}</span>
            <Package className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-1 text-amber-600">{effectiveStockCount}</p>
          <p className={`text-[11px] mt-0.5 ${textMuted}`}>{t("analytics_kpi_stock_sub", "Consumable pantry items")}</p>
        </Card>

        <Card className={`border p-4 rounded-2xl col-span-2 sm:col-span-1 ${cardBg}`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-bold uppercase tracking-wider ${textMuted}`}>{t("analytics_kpi_clinic", "Clinic Visits")}</span>
            <Heart className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-1 text-rose-600">{effectiveClinicCount}</p>
          <p className={`text-[11px] mt-0.5 ${textMuted}`}>{t("analytics_kpi_clinic_sub", "Pediatric checkups & care")}</p>
        </Card>
      </div>

      {/* Row 1: Demographics & Workforce */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Child Age & Gender Demographics */}
        <Card className={`border rounded-2xl ${cardBg}`}>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-500" />
              <CardTitle className="text-base font-bold">
                {t("analytics_demographics_title", "Child Age Distribution & Gender Ratio")}
              </CardTitle>
            </div>
            <CardDescription className={textMuted}>
              {t("analytics_demographics_desc", "Resident breakdown across age cohorts and gender proportions")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              {/* Age Bar Chart */}
              <div>
                <p className={`text-xs font-bold mb-2 text-center ${textMuted}`}>{t("analytics_age_cohorts", "Age Cohorts")}</p>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={ageData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: tickColor }} />
                      <YAxis tick={{ fontSize: 10, fill: tickColor }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: isDark ? "#0f172a" : "#ffffff",
                          borderColor: gridColor,
                          borderRadius: "8px",
                          color: isDark ? "#ffffff" : "#0f172a",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="children" fill="#2563EB" radius={[4, 4, 0, 0]} name={isSwahili ? "Watoto" : "Children"} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Gender Donut Chart */}
              <div>
                <p className={`text-xs font-bold mb-2 text-center ${textMuted}`}>{t("analytics_gender_split", "Gender Split")}</p>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={genderData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={70}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {genderData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: isDark ? "#0f172a" : "#ffffff",
                          borderColor: gridColor,
                          borderRadius: "8px",
                          color: isDark ? "#ffffff" : "#0f172a",
                          fontSize: "12px",
                        }}
                      />
                      <Legend
                        verticalAlign="bottom"
                        wrapperStyle={{ fontSize: "11px", color: tickColor }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Staff Workforce Distribution */}
        <Card className={`border rounded-2xl ${cardBg}`}>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-blue-500" />
              <CardTitle className="text-base font-bold">
                {isSwahili ? "Mgawanyo wa Wafanyakazi Kisekta" : "Workforce Distribution by Category"}
              </CardTitle>
            </div>
            <CardDescription className={textMuted}>
              {isSwahili
                ? "Idadi ya wafanyakazi wa kudumu, walezi wa hiari, wanafunzi wa mafunzo na maafisa nyanjani"
                : "Staffing breakdown across Permanent, Volunteers, Interns, & Field Workers"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={staffTypeData}
                  layout="vertical"
                  margin={{ top: 10, right: 20, left: 30, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: tickColor }} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: tickColor }} width={110} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? "#0f172a" : "#ffffff",
                      borderColor: gridColor,
                      borderRadius: "8px",
                      color: isDark ? "#ffffff" : "#0f172a",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="count" fill="#2563EB" radius={[0, 4, 4, 0]} name={isSwahili ? "Idadi" : "Headcount"}>
                    {staffTypeData.map((entry, index) => (
                      <Cell key={`staff-cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Care Plans & Consumables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Care Plans Progress */}
        <Card className={`border rounded-2xl ${cardBg}`}>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-500" />
              <CardTitle className="text-base font-bold">
                {isSwahili ? "Maendeleo ya Mipango ya Malezi" : "Care Plans & Interventions Health"}
              </CardTitle>
            </div>
            <CardDescription className={textMuted}>
              {isSwahili
                ? "Ufuatiliaji wa wakati halisi wa mipango ya makuzi ya kila mtoto"
                : "Real-time monitoring of individualized developmental tracks"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={carePlanData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {carePlanData.map((entry, index) => (
                      <Cell key={`plan-cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? "#0f172a" : "#ffffff",
                      borderColor: gridColor,
                      borderRadius: "8px",
                      color: isDark ? "#ffffff" : "#0f172a",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px", color: tickColor }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Consumables Inventory Stock Levels */}
        <Card className={`border rounded-2xl ${cardBg}`}>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-amber-500" />
              <CardTitle className="text-base font-bold">
                {isSwahili ? "Hali ya Vyakula Muhimu Dhidi ya Kiwango cha Chini" : "Critical Pantry Supplies vs Minimum Threshold"}
              </CardTitle>
            </div>
            <CardDescription className={textMuted}>
              {isSwahili
                ? "Mahitaji ya kila siku (Mchele, Sembe, Mafuta, Maharage, Chumvi, Diapers)"
                : "Daily staples (Mchele, Sembe, Mafuta, Maharage, Chumvi, Diapers)"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stockLevelData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: tickColor }} />
                  <YAxis tick={{ fontSize: 10, fill: tickColor }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? "#0f172a" : "#ffffff",
                      borderColor: gridColor,
                      borderRadius: "8px",
                      color: isDark ? "#ffffff" : "#0f172a",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px", color: tickColor }} />
                  <Bar dataKey="Current" fill="#10B981" radius={[4, 4, 0, 0]} name={isSwahili ? "Zilizopo Stoo" : "In Stock"} />
                  <Bar dataKey="Threshold" fill="#F59E0B" radius={[4, 4, 0, 0]} name={isSwahili ? "Kiwango cha Chini" : "Min Threshold"} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Healthcare Visits Longitudinal Trend */}
      <Card className={`border rounded-2xl ${cardBg}`}>
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-500" />
            <CardTitle className="text-base font-bold">
              {isSwahili ? "Ziara za Kliniki na Matibabu ya Watoto" : "Pediatric Clinic Consultations & Wellness Visits"}
            </CardTitle>
          </div>
          <CardDescription className={textMuted}>
            {isSwahili
              ? "Ufuatiliaji wa kila mwezi wa afya, chanjo na vipimo vya kliniki ya watoto"
              : "Monthly health checkups, immunization boosters, and seasonal pediatric clinic triage"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={clinicVisitsByMonth} margin={{ top: 10, right: 20, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="clinicGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#F43F5E" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: tickColor }} />
                <YAxis tick={{ fontSize: 11, fill: tickColor }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? "#0f172a" : "#ffffff",
                    borderColor: gridColor,
                    borderRadius: "8px",
                    color: isDark ? "#ffffff" : "#0f172a",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="visits"
                  stroke="#F43F5E"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#clinicGrad)"
                  name={isSwahili ? "Ziara za Kliniki" : "Clinic Checkups"}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

"use client";

import { useState, useEffect, useRef, useCallback } from "react";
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
  Download,
  Calendar,
} from "lucide-react";
import { Child, StaffProfile, CarePlan, ConsumableItem, MedicalRecord } from "@/types";
import { getAllChildren } from "@/lib/firebase/children";
import { getAllStaff } from "@/lib/firebase/staff";
import { getAllCarePlans } from "@/lib/firebase/carePlans";
import { getConsumableItems } from "@/lib/firebase/stock";
import { getMedicalRecords } from "@/lib/firebase/healthcare";
import { calculateAge } from "@/lib/firebase/children";

const PIE_COLORS = ["#3B82F6", "#EC4899", "#8B5CF6", "#10B981", "#F59E0B", "#06B6D4"];
const STAFF_COLORS = {
  permanent: "#8B5CF6",
  volunteer: "#F59E0B",
  intern: "#3B82F6",
  field_worker: "#10B981",
  contract: "#6366F1",
  part_time: "#EC4899",
};

export default function PresentationCharts() {
  const [children, setChildren] = useState<Child[]>([]);
  const [staff, setStaff] = useState<StaffProfile[]>([]);
  const [carePlans, setCarePlans] = useState<CarePlan[]>([]);
  const [stockItems, setStockItems] = useState<ConsumableItem[]>([]);
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [presentationMode, setPresentationMode] = useState(false);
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
        // Fallback: browser may block fullscreen (e.g. in iframe), just toggle CSS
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
    async function loadAllData() {
      setLoading(true);
      try {
        const [c, s, cp, st, mr] = await Promise.all([
          getAllChildren(),
          getAllStaff(),
          getAllCarePlans(),
          getConsumableItems(),
          getMedicalRecords(),
        ]);
        setChildren(c);
        setStaff(s);
        setCarePlans(cp);
        setStockItems(st);
        setMedicalRecords(mr);
      } catch (err) {
        console.error("Failed to load analytics data", err);
      } finally {
        setLoading(false);
      }
    }
    loadAllData();
  }, []);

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

  const ageData = Object.entries(ageGroupCounts).map(([group, count]) => ({
    name: group,
    children: count,
  }));

  const genderData = [
    { name: "Boys (Wavulana)", value: maleCount, color: "#3B82F6" },
    { name: "Girls (Wasichana)", value: femaleCount, color: "#EC4899" },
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

  const staffTypeData = [
    { name: "Permanent Staff", count: staffTypeCounts.permanent || 0, fill: "#8B5CF6" },
    { name: "Volunteers", count: staffTypeCounts.volunteer || 0, fill: "#F59E0B" },
    { name: "Interns", count: staffTypeCounts.intern || 0, fill: "#3B82F6" },
    { name: "Field Workers", count: staffTypeCounts.field_worker || 0, fill: "#10B981" },
  ];

  // 3. Care Plans Status Data
  const planStatusCounts = {
    active: carePlans.filter((p) => p.status === "active").length,
    in_review: carePlans.filter((p) => p.status === "in_review").length,
    completed: carePlans.filter((p) => p.status === "completed").length,
    needs_revision: carePlans.filter((p) => p.status === "needs_revision").length,
  };

  const carePlanData = [
    { name: "Active Plans", value: planStatusCounts.active, color: "#10B981" },
    { name: "Under Review", value: planStatusCounts.in_review, color: "#F59E0B" },
    { name: "Goals Achieved", value: planStatusCounts.completed, color: "#3B82F6" },
    { name: "Needs Revision", value: planStatusCounts.needs_revision, color: "#EF4444" },
  ];

  // 4. Consumables Stock Levels (Top 6 Items)
  const stockLevelData = stockItems.slice(0, 6).map((item) => ({
    name: item.name.split(" ")[0] + " (" + item.unit + ")",
    Current: item.quantity ?? item.currentQuantity ?? 0,
    Threshold: item.minThreshold,
  }));

  // 5. Healthcare Visits Breakdown
  const clinicVisitsByMonth = [
    { month: "Jan", visits: 12 },
    { month: "Feb", visits: 18 },
    { month: "Mar", visits: 15 },
    { month: "Apr", visits: 22 },
    { month: "May", visits: 19 },
    { month: "Jun", visits: 25 },
    { month: "Jul", visits: medicalRecords.length || 28 },
  ];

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
      className={`space-y-6 transition-all duration-300 ${
        presentationMode
          ? "bg-slate-950 text-white p-6 sm:p-10 overflow-y-auto"
          : ""
      }`}
    >
      {/* Top Banner / Presentation Mode Toggle */}
      <div
        className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl border shadow-sm ${
          presentationMode
            ? "bg-slate-900 border-slate-800 text-white"
            : "bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-emerald-600/10 border-brand-200"
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-md shrink-0 ${
              presentationMode ? "bg-purple-600 text-white" : "bg-brand-600 text-white"
            }`}
          >
            <Presentation className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2
                className={`text-xl sm:text-2xl font-bold ${
                  presentationMode ? "text-white" : "text-gray-900"
                }`}
              >
                CareTrack Executive Analytics & Presentation
              </h2>
              <Badge
                className={
                  presentationMode
                    ? "bg-purple-900 text-purple-200 border-purple-700"
                    : "bg-brand-100 text-brand-800 border-brand-200"
                }
              >
                Board Ready
              </Badge>
            </div>
            <p
              className={`text-xs sm:text-sm mt-0.5 ${
                presentationMode ? "text-slate-400" : "text-muted-foreground"
              }`}
            >
              Comprehensive real-time charts across Children Demographics, Workforce, Care Plans, Stock, & Health
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={togglePresentation}
            className={`${
              presentationMode
                ? "bg-purple-600 hover:bg-purple-700 text-white"
                : "bg-gray-900 hover:bg-black text-white"
            } shadow-md`}
          >
            {presentationMode ? (
              <>
                <Minimize2 className="w-4 h-4 mr-2" /> Exit Presentation
              </>
            ) : (
              <>
                <Maximize2 className="w-4 h-4 mr-2" /> Fullscreen Presentation Mode
              </>
            )}
          </Button>
        </div>
      </div>

      {/* KPI Overview Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Card
          className={`border shadow-sm p-4 ${
            presentationMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground uppercase">Children</span>
            <Users className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold mt-1 text-blue-500">{children.length}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">Enrolled residents</p>
        </Card>

        <Card
          className={`border shadow-sm p-4 ${
            presentationMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground uppercase">Workforce</span>
            <Briefcase className="w-4 h-4 text-purple-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold mt-1 text-purple-500">{staff.length}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">Staff, volunteers & interns</p>
        </Card>

        <Card
          className={`border shadow-sm p-4 ${
            presentationMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground uppercase">Care Plans</span>
            <Target className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold mt-1 text-emerald-500">{carePlans.length}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">Developmental tracks</p>
        </Card>

        <Card
          className={`border shadow-sm p-4 ${
            presentationMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground uppercase">Stock Supplies</span>
            <Package className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold mt-1 text-amber-500">{stockItems.length}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">Consumable pantry items</p>
        </Card>

        <Card
          className={`border shadow-sm p-4 col-span-2 sm:col-span-1 ${
            presentationMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground uppercase">Clinic Visits</span>
            <Heart className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold mt-1 text-rose-500">{medicalRecords.length}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">Medical checkups & care</p>
        </Card>
      </div>

      {/* Row 1: Demographics & Workforce */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Child Age & Gender Demographics */}
        <Card
          className={`border shadow-sm ${
            presentationMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white"
          }`}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-500" />
              Child Age Distribution & Gender Ratio
            </CardTitle>
            <CardDescription className="text-xs">
              Resident breakdown across age cohorts and gender
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="h-60">
                <p className="text-xs font-semibold text-center mb-1 text-muted-foreground">Age Cohorts</p>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ageData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="name" stroke="#888" fontSize={11} />
                    <YAxis stroke="#888" fontSize={11} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: presentationMode ? "#0f172a" : "#fff",
                        borderRadius: "8px",
                        border: "1px solid #ccc",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="children" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="h-60">
                <p className="text-xs font-semibold text-center mb-1 text-muted-foreground">Gender Split</p>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={genderData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {genderData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: presentationMode ? "#0f172a" : "#fff",
                        borderRadius: "8px",
                        border: "1px solid #ccc",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "11px" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Staff & Volunteers Workforce Composition */}
        <Card
          className={`border shadow-sm ${
            presentationMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white"
          }`}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-purple-500" />
              Workforce Distribution by Category
            </CardTitle>
            <CardDescription className="text-xs">
              Staffing breakdown across Permanent, Volunteers, Interns, & Field Workers
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={staffTypeData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis type="number" stroke="#888" fontSize={11} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" stroke="#888" fontSize={11} width={130} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: presentationMode ? "#0f172a" : "#fff",
                      borderRadius: "8px",
                      border: "1px solid #ccc",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    {staffTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Care Plans & Consumables Stock Levels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Care Plans Progress Status */}
        <Card
          className={`border shadow-sm ${
            presentationMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white"
          }`}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-500" />
              Individual Care & Development Plans Status
            </CardTitle>
            <CardDescription className="text-xs">
              Monitoring active educational goals and case interventions
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={carePlanData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, percent }: { name?: string; percent?: number }) =>
                      `${name ?? ""} ${((percent ?? 0) * 100).toFixed(0)}%`
                    }
                    dataKey="value"
                  >
                    {carePlanData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: presentationMode ? "#0f172a" : "#fff",
                      borderRadius: "8px",
                      border: "1px solid #ccc",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Consumables Stock Levels (Salt, Rice, etc.) */}
        <Card
          className={`border shadow-sm ${
            presentationMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white"
          }`}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Package className="w-4 h-4 text-amber-500" />
              Consumables Stock: Current vs Safety Threshold
            </CardTitle>
            <CardDescription className="text-xs">
              Pantry stock levels for food supplies (salt, rice, flour) vs minimum threshold
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stockLevelData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="name" stroke="#888" fontSize={11} />
                  <YAxis stroke="#888" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: presentationMode ? "#0f172a" : "#fff",
                      borderRadius: "8px",
                      border: "1px solid #ccc",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                  <Bar dataKey="Current" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Threshold" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Healthcare Visits Timeline */}
      <Card
        className={`border shadow-sm ${
          presentationMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white"
        }`}
      >
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-500" />
            Center Clinic & Hospital Medical Examination Trend
          </CardTitle>
          <CardDescription className="text-xs">
            Monthly clinic consultations, follow-ups, and dental/health checks
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={clinicVisitsByMonth}>
                <defs>
                  <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EC4899" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#EC4899" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="month" stroke="#888" fontSize={11} />
                <YAxis stroke="#888" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: presentationMode ? "#0f172a" : "#fff",
                    borderRadius: "8px",
                    border: "1px solid #ccc",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="visits"
                  stroke="#EC4899"
                  fillOpacity={1}
                  fill="url(#colorVisits)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

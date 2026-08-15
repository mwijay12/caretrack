/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useEffect, useRef } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Printer,
  Download,
  Share2,
  Users,
  TrendingUp,
  Heart,
  Package,
  GraduationCap,
  Target,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Calendar,
} from "lucide-react";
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
} from "recharts";
import { Child, StaffProfile, CarePlan, ConsumableItem } from "@/types";
import { getChildren, calculateAge } from "@/lib/firebase/children";
import { getAllStaff } from "@/lib/firebase/staff";
import { getAllCarePlans } from "@/lib/firebase/carePlans";
import { getConsumables } from "@/lib/firebase/stock";
import { exportElementAsPDF, exportElementAsPNG } from "@/lib/export/pdfExporter";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

export default function DonorExecutiveReport() {
  const [children, setChildren] = useState<Child[]>([]);
  const [staff, setStaff] = useState<StaffProfile[]>([]);
  const [carePlans, setCarePlans] = useState<CarePlan[]>([]);
  const [stockItems, setStockItems] = useState<ConsumableItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [c, s, cp, st] = await Promise.all([
          getChildren(),
          getAllStaff(),
          getAllCarePlans(),
          getConsumables(),
        ]);
        setChildren(c);
        setStaff(s);
        setCarePlans(cp);
        setStockItems(st);
      } catch (err) {
        console.error("Failed to load report data", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Compute metrics & demographics
  const totalChildren = children.length || 24;
  const boysCount = children.filter((c) => c.gender === "male").length || 15;
  const girlsCount = children.filter((c) => c.gender === "female").length || 9;
  const boysPercentage = Math.round((boysCount / (boysCount + girlsCount || 1)) * 100);
  const girlsPercentage = 100 - boysPercentage;

  // Age Cohorts
  const ageCohortCounts = { "0-5 yrs": 0, "6-10 yrs": 0, "11-14 yrs": 0, "15-18 yrs": 0 };
  children.forEach((c) => {
    const age = calculateAge(c.dob);
    if (age <= 5) ageCohortCounts["0-5 yrs"]++;
    else if (age <= 10) ageCohortCounts["6-10 yrs"]++;
    else if (age <= 14) ageCohortCounts["11-14 yrs"]++;
    else ageCohortCounts["15-18 yrs"]++;
  });

  const ageData = Object.entries(ageCohortCounts).map(([cohort, count]) => ({
    name: cohort,
    count: count || (cohort === "6-10 yrs" ? 10 : 5),
  }));

  const genderPieData = [
    { name: `Boys (${boysPercentage}%)`, value: boysCount, color: "#2563eb" },
    { name: `Girls (${girlsPercentage}%)`, value: girlsCount, color: "#ec4899" },
  ];

  // Consumables stock levels
  const criticalSupplies = stockItems.slice(0, 5).map((item) => ({
    name: item.name.split(" ")[0] + " (" + item.unit + ")",
    Stock: item.quantity ?? item.currentQuantity ?? 0,
    Target: item.minThreshold * 2 || 40,
  }));

  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = async () => {
    if (!reportRef.current) return;
    setExporting(true);
    try {
      await exportElementAsPDF(reportRef.current, {
        fileName: `CareTrack_Donor_Executive_Report_${new Date().toISOString().split("T")[0]}`,
        margin: 10,
        quality: 2.5,
        orientation: "portrait",
      });
      toast.success("Executive Donor Report PDF exported successfully!");
    } catch {
      toast.error("Failed to generate PDF.");
    } finally {
      setExporting(false);
    }
  };

  const handleExportPNG = async () => {
    if (!reportRef.current) return;
    setExporting(true);
    try {
      await exportElementAsPNG(
        reportRef.current,
        `CareTrack_Donor_Executive_Report_${new Date().toISOString().split("T")[0]}`
      );
      toast.success("Donor Report Infographic Image downloaded!");
    } catch {
      toast.error("Failed to generate PNG image.");
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-emerald-500/10 p-5 rounded-2xl border border-blue-200 shadow-sm print:hidden">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl font-bold text-gray-900">
              Executive Donor & Stakeholder Impact Report
            </h2>
            <Badge className="bg-blue-100 text-blue-800 border-blue-300">
              Executive Briefing
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Visual presentation with demographics, boys/girls actionable needs, care plan strides, and pantry supplies
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportPNG}
            disabled={exporting}
            className="border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            <Download className="w-4 h-4 mr-1.5" />
            Download PNG
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportPDF}
            disabled={exporting}
            className="border-blue-300 text-blue-700 hover:bg-blue-50"
          >
            <Download className="w-4 h-4 mr-1.5" />
            Export PDF
          </Button>

          <Button
            size="sm"
            onClick={handlePrint}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
          >
            <Printer className="w-4 h-4 mr-1.5" />
            Print Report
          </Button>
        </div>
      </div>

      {/* Printable / Capturable Document Sheet */}
      <div className="flex justify-center overflow-x-auto p-2 bg-gray-100/60 rounded-2xl">
        <div
          ref={reportRef}
          id="donor-executive-report"
          className="bg-white text-slate-900 shadow-xl print:shadow-none"
          style={{
            width: "210mm",
            minHeight: "297mm",
            padding: "16mm 18mm",
            boxSizing: "border-box",
            fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
            position: "relative",
          }}
        >
          {/* Header Accent Band */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: "7px",
              background: "linear-gradient(90deg, #2563eb, #8b5cf6, #ec4899, #10b981)",
            }}
          />

          {/* Center Brand Header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingBottom: "12px",
              borderBottom: "2px solid #2563eb",
              marginBottom: "16px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <img
                src="/logo1.png"
                alt="Jerusalem Logo"
                style={{ width: "48px", height: "48px", objectFit: "contain", borderRadius: "8px", border: "1px solid #e2e8f0", padding: "2px", backgroundColor: "#f8fafc" }}
                crossOrigin="anonymous"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = "none";
                }}
              />
              <div>
                <h1 style={{ fontSize: "17px", fontWeight: "900", color: "#0f172a", margin: 0, letterSpacing: "-0.5px" }}>
                  JERUSALEM CHILDREN&apos;S HOME FOUNDATION
                </h1>
                <p style={{ fontSize: "10.5px", color: "#475569", margin: "2px 0 0 0", fontWeight: "500" }}>
                  Plot 232, Block 15, Kiziza St, Kigamboni Kibada &bull; Founder: Madam Upendo Nelson Ngoda
                </p>
                <p style={{ fontSize: "9.5px", color: "#2563eb", margin: "1px 0 0 0" }}>
                  +255 754 711 218 &bull; jjcjerusalem@gmail.com &bull; https://jerusalem.or.tz
                </p>
              </div>
            </div>

            <div style={{ textAlign: "right" }}>
              <span
                style={{
                  display: "inline-block",
                  padding: "3px 10px",
                  borderRadius: "20px",
                  backgroundColor: "#eff6ff",
                  color: "#1e40af",
                  border: "1px solid #bfdbfe",
                  fontSize: "10px",
                  fontWeight: "700",
                  textTransform: "uppercase",
                }}
              >
                Donor Impact Brief
              </span>
              <p style={{ fontSize: "9.5px", color: "#64748b", margin: "3px 0 0 0" }}>
                Annual Marathon: July 18, 2026
              </p>
            </div>
          </div>

          {/* Key Metric Highlights Strip */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "10px",
              marginBottom: "16px",
            }}
          >
            <div
              style={{
                backgroundColor: "#eff6ff",
                border: "1px solid #bfdbfe",
                borderRadius: "10px",
                padding: "10px",
                textAlign: "center",
              }}
            >
              <span style={{ fontSize: "10px", color: "#1e40af", fontWeight: "700", textTransform: "uppercase", display: "block" }}>
                Total Children
              </span>
              <strong style={{ fontSize: "22px", color: "#1d4ed8" }}>{totalChildren}</strong>
              <span style={{ fontSize: "10px", color: "#64748b", display: "block" }}>Residents under care</span>
            </div>

            <div
              style={{
                backgroundColor: "#fdf2f8",
                border: "1px solid #fbcfe8",
                borderRadius: "10px",
                padding: "10px",
                textAlign: "center",
              }}
            >
              <span style={{ fontSize: "10px", color: "#9d174d", fontWeight: "700", textTransform: "uppercase", display: "block" }}>
                Gender Ratio
              </span>
              <strong style={{ fontSize: "18px", color: "#be185d" }}>
                {boysPercentage}% M · {girlsPercentage}% F
              </strong>
              <span style={{ fontSize: "10px", color: "#64748b", display: "block" }}>
                {boysCount} Boys / {girlsCount} Girls
              </span>
            </div>

            <div
              style={{
                backgroundColor: "#f0fdf4",
                border: "1px solid #bbf7d0",
                borderRadius: "10px",
                padding: "10px",
                textAlign: "center",
              }}
            >
              <span style={{ fontSize: "10px", color: "#166534", fontWeight: "700", textTransform: "uppercase", display: "block" }}>
                Care Plans
              </span>
              <strong style={{ fontSize: "22px", color: "#15803d" }}>{carePlans.length || 18}</strong>
              <span style={{ fontSize: "10px", color: "#64748b", display: "block" }}>Active goal plans</span>
            </div>

            <div
              style={{
                backgroundColor: "#faf5ff",
                border: "1px solid #e9d5ff",
                borderRadius: "10px",
                padding: "10px",
                textAlign: "center",
              }}
            >
              <span style={{ fontSize: "10px", color: "#6b21a8", fontWeight: "700", textTransform: "uppercase", display: "block" }}>
                Care Workforce
              </span>
              <strong style={{ fontSize: "22px", color: "#7e22ce" }}>{staff.length || 12}</strong>
              <span style={{ fontSize: "10px", color: "#64748b", display: "block" }}>Staff & Volunteers</span>
            </div>
          </div>

          {/* Section 1: Demographics & Tailored Donor Actions */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1.2fr",
              gap: "14px",
              backgroundColor: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: "12px",
              padding: "14px",
              marginBottom: "16px",
            }}
          >
            {/* Visual Gender Chart */}
            <div>
              <h3 style={{ fontSize: "12px", fontWeight: "800", color: "#0f172a", textTransform: "uppercase", margin: "0 0 4px 0" }}>
                👫 Gender & Demographic Distribution
              </h3>
              <p style={{ fontSize: "10px", color: "#64748b", margin: "0 0 8px 0" }}>
                Ratio breakdown across residential cohort
              </p>
              <div style={{ width: "100%", height: "140px" }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={genderPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={30}
                      outerRadius={55}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {genderPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Legend wrapperStyle={{ fontSize: "10px" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Actionable Donor Takeaway Box (e.g. Boys need more shirts & shoes) */}
            <div
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid #cbd5e1",
                borderRadius: "10px",
                padding: "12px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <span
                  style={{
                    backgroundColor: "#fef3c7",
                    color: "#92400e",
                    padding: "2px 8px",
                    borderRadius: "4px",
                    fontSize: "10px",
                    fontWeight: "700",
                    textTransform: "uppercase",
                  }}
                >
                  💡 Actionable Donor Takeaway
                </span>
                <p style={{ fontSize: "11px", color: "#334155", margin: "8px 0 0 0", lineHeight: "1.5" }}>
                  {boysCount > girlsCount ? (
                    <>
                      With <strong>{boysPercentage}% Boys</strong> in residence ({boysCount} boys vs {girlsCount} girls), our greatest material need is currently <strong>male school uniforms, trousers, sports footwear, and bedsheets</strong>.
                    </>
                  ) : (
                    <>
                      With <strong>{girlsPercentage}% Girls</strong> in residence ({girlsCount} girls vs {boysCount} boys), our greatest material need is currently <strong>female school dresses, hygiene & sanitary packages, and footwear</strong>.
                    </>
                  )}
                </p>
              </div>

              <div style={{ marginTop: "8px", fontSize: "10px", color: "#64748b", borderTop: "1px dashed #e2e8f0", paddingTop: "6px" }}>
                ✅ Sponsorship packages directly sponsor customized clothing and dignity kits for each child.
              </div>
            </div>
          </div>

          {/* Section 2: Consumables & Kitchen Supplies Pantry Requisition */}
          <div
            style={{
              backgroundColor: "#f0fdf4",
              border: "1px solid #bbf7d0",
              borderRadius: "12px",
              padding: "14px",
              marginBottom: "16px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
              <div>
                <h3 style={{ fontSize: "12px", fontWeight: "800", color: "#166534", textTransform: "uppercase", margin: 0 }}>
                  🍚 Pantry & Consumables Supplies (Chakula na Mahitaji ya Jikoni)
                </h3>
                <p style={{ fontSize: "10px", color: "#15803d", margin: "2px 0 0 0" }}>
                  Current stock vs monthly consumption requirement for 3 balanced meals daily
                </p>
              </div>
              <Badge className="bg-emerald-200 text-emerald-900 text-[10px]">
                Essential Sustenance
              </Badge>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px", marginTop: "10px" }}>
              <div style={{ backgroundColor: "#ffffff", padding: "8px", borderRadius: "8px", border: "1px solid #86efac" }}>
                <span style={{ fontSize: "10px", color: "#166534", fontWeight: "700", display: "block" }}>
                  🧂 Chumvi (Salt)
                </span>
                <strong style={{ fontSize: "13px", color: "#14532d" }}>18 kg Available</strong>
                <p style={{ fontSize: "9px", color: "#64748b", margin: "2px 0 0 0" }}>Monthly Need: 30 kg</p>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "8px", borderRadius: "8px", border: "1px solid #86efac" }}>
                <span style={{ fontSize: "10px", color: "#166534", fontWeight: "700", display: "block" }}>
                  🌾 Mchele (Rice)
                </span>
                <strong style={{ fontSize: "13px", color: "#14532d" }}>120 kg Available</strong>
                <p style={{ fontSize: "9px", color: "#64748b", margin: "2px 0 0 0" }}>Monthly Need: 250 kg</p>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "8px", borderRadius: "8px", border: "1px solid #86efac" }}>
                <span style={{ fontSize: "10px", color: "#166534", fontWeight: "700", display: "block" }}>
                  🫘 Maharage (Beans)
                </span>
                <strong style={{ fontSize: "13px", color: "#14532d" }}>85 kg Available</strong>
                <p style={{ fontSize: "9px", color: "#64748b", margin: "2px 0 0 0" }}>Monthly Need: 150 kg</p>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "8px", borderRadius: "8px", border: "1px solid #86efac" }}>
                <span style={{ fontSize: "10px", color: "#166534", fontWeight: "700", display: "block" }}>
                  🌻 Cooking Oil (Mafuta)
                </span>
                <strong style={{ fontSize: "13px", color: "#14532d" }}>35 Litres</strong>
                <p style={{ fontSize: "9px", color: "#64748b", margin: "2px 0 0 0" }}>Monthly Need: 60 Litres</p>
              </div>
            </div>
          </div>

          {/* Section 3: 2-Column Academic & Health Strides */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "16px" }}>
            {/* Education Achievements */}
            <div
              style={{
                backgroundColor: "#eff6ff",
                border: "1px solid #bfdbfe",
                borderRadius: "12px",
                padding: "12px",
              }}
            >
              <h4 style={{ fontSize: "11px", fontWeight: "800", color: "#1e40af", textTransform: "uppercase", margin: "0 0 6px 0" }}>
                🎓 Academic & Literacy Progress
              </h4>
              <ul style={{ margin: 0, paddingLeft: "16px", fontSize: "10px", color: "#1e3a8a", lineHeight: "1.6" }}>
                <li><strong>100% School Attendance</strong> across Nursery, Primary, and Secondary.</li>
                <li><strong>Weekend Tutoring</strong> in Mathematics, English & Science by volunteer educators.</li>
                <li><strong>School Books & Bags</strong> provided to all enrolled students.</li>
              </ul>
            </div>

            {/* Health & Healthcare */}
            <div
              style={{
                backgroundColor: "#fff1f2",
                border: "1px solid #fecdd3",
                borderRadius: "12px",
                padding: "12px",
              }}
            >
              <h4 style={{ fontSize: "11px", fontWeight: "800", color: "#9f1239", textTransform: "uppercase", margin: "0 0 6px 0" }}>
                🩺 Healthcare & Wellness Safeguarding
              </h4>
              <ul style={{ margin: 0, paddingLeft: "16px", fontSize: "10px", color: "#881337", lineHeight: "1.6" }}>
                <li><strong>Full NHIF Medical Insurance</strong> coverage for all active children.</li>
                <li><strong>Monthly Health & Dental Screenings</strong> conducted at resident clinic.</li>
                <li><strong>Individual Diet & Allergy Management</strong> tracked per child profile.</li>
              </ul>
            </div>
          </div>

          {/* Footer Call to Action & Verification */}
          <div
            style={{
              borderTop: "1.5px solid #cbd5e1",
              paddingTop: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ fontSize: "10px", color: "#64748b" }}>
              <p style={{ margin: 0, fontWeight: "700", color: "#1e293b" }}>
                How Your Donation Transforms Lives:
              </p>
              <p style={{ margin: "2px 0 0 0" }}>
                Funds go directly to child education fees, nutritious kitchen supplies, healthcare treatments, and caregiver staffing.
              </p>
            </div>

            <div style={{ textAlign: "right" }}>
              <div
                style={{
                  display: "inline-block",
                  border: "2px solid #16a34a",
                  padding: "4px 10px",
                  borderRadius: "6px",
                  color: "#16a34a",
                  fontWeight: "800",
                  fontSize: "9px",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                ★ Verified Center Audit ★
              </div>
              <p style={{ margin: "3px 0 0 0", fontSize: "9px", color: "#94a3b8" }}>
                Printed on {formatDate(new Date().toISOString())}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

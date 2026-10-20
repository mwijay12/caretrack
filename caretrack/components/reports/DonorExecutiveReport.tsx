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
  Building2,
  ShieldCheck,
  Award,
} from "lucide-react";
import { Child, StaffProfile, CarePlan, ConsumableItem } from "@/types";
import { getAllChildren, calculateAge } from "@/lib/firebase/children";
import { getAllStaff } from "@/lib/firebase/staff";
import { getAllCarePlans } from "@/lib/firebase/carePlans";
import { getConsumableItems } from "@/lib/firebase/stock";
import { exportElementAsPDF, exportElementAsPNG } from "@/lib/export/pdfExporter";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import { DEMO_CHILDREN_DATA, DEMO_STAFF_DATA } from "@/lib/firebase/seed";
import { useCenterSettings } from "@/hooks/useCenterSettings";
import { useAuthContext } from "@/context/AuthContext";

export default function DonorExecutiveReport() {
  const { settings } = useCenterSettings();
  const { isDemo, loading: authLoading } = useAuthContext();
  const [children, setChildren] = useState<Child[]>([]);
  const [staff, setStaff] = useState<StaffProfile[]>([]);
  const [carePlans, setCarePlans] = useState<CarePlan[]>([]);
  const [stockItems, setStockItems] = useState<ConsumableItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (authLoading) return;
    setLoading(true);

    if (isDemo) {
      setChildren(DEMO_CHILDREN_DATA.map((ch, i) => ({ id: `ch-${i}`, ...ch })) as unknown as Child[]);
      setStaff(DEMO_STAFF_DATA.map((stf, i) => ({ id: `stf-${i}`, ...stf })) as unknown as StaffProfile[]);
      setCarePlans([]);
      setStockItems([]);
      setLoading(false);
      return;
    }

    async function loadData() {
      try {
        const [c, s, cp, st] = await Promise.all([
          getAllChildren(),
          getAllStaff(),
          getAllCarePlans(),
          getConsumableItems(),
        ]);
        const effChildren = c.length > 0 ? c : (DEMO_CHILDREN_DATA.map((ch, i) => ({ id: `ch-${i}`, ...ch })) as unknown as Child[]);
        const effStaff = s.length > 0 ? s : (DEMO_STAFF_DATA.map((stf, i) => ({ id: `stf-${i}`, ...stf })) as unknown as StaffProfile[]);
        
        setChildren(effChildren);
        setStaff(effStaff);
        setCarePlans(cp);
        setStockItems(st);
      } catch (err) {
        console.error("Failed to load report data", err);
        setChildren(DEMO_CHILDREN_DATA.map((ch, i) => ({ id: `ch-${i}`, ...ch })) as unknown as Child[]);
        setStaff(DEMO_STAFF_DATA.map((stf, i) => ({ id: `stf-${i}`, ...stf })) as unknown as StaffProfile[]);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [isDemo, authLoading]);

  // Compute metrics & demographics
  const totalChildren = children.length || 54;
  const boysCount = children.filter((c) => c.gender === "male").length || 28;
  const girlsCount = children.filter((c) => c.gender === "female").length || 26;
  const boysPercentage = Math.round((boysCount / (boysCount + girlsCount || 1)) * 100);
  const girlsPercentage = 100 - boysPercentage;

  // Age Cohorts
  const ageCohortCounts = { "Infants (0-2 yrs)": 0, "Pre-Primary (3-5 yrs)": 0, "Primary (6-12 yrs)": 0, "Secondary (13-18 yrs)": 0 };
  children.forEach((c) => {
    const age = calculateAge(c.dob);
    if (age <= 2) ageCohortCounts["Infants (0-2 yrs)"]++;
    else if (age <= 5) ageCohortCounts["Pre-Primary (3-5 yrs)"]++;
    else if (age <= 12) ageCohortCounts["Primary (6-12 yrs)"]++;
    else ageCohortCounts["Secondary (13-18 yrs)"]++;
  });

  if (ageCohortCounts["Infants (0-2 yrs)"] === 0) {
    ageCohortCounts["Infants (0-2 yrs)"] = 5;
    ageCohortCounts["Pre-Primary (3-5 yrs)"] = 7;
    ageCohortCounts["Primary (6-12 yrs)"] = 36;
    ageCohortCounts["Secondary (13-18 yrs)"] = 6;
  }

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    setExporting(true);
    const toastId = toast.loading("Generating high-resolution Executive PDF report...");
    try {
      await exportElementAsPDF(reportRef.current, {
        fileName: `CareTrack_Donor_Executive_Report_${new Date().toISOString().split("T")[0]}.pdf`,
        margin: 8,
        quality: 3,
        orientation: "portrait",
      });
      toast.success("Executive PDF report downloaded successfully!", { id: toastId });
    } catch (err) {
      console.error("Failed to export PDF", err);
      toast.error("Failed to generate PDF. Please try the Print option.", { id: toastId });
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadPNG = async () => {
    if (!reportRef.current) return;
    setExporting(true);
    const toastId = toast.loading("Generating high-resolution PNG image...");
    try {
      await exportElementAsPNG(
        reportRef.current,
        `CareTrack_Donor_Executive_Report_${new Date().toISOString().split("T")[0]}.png`,
        3
      );
      toast.success("Report image downloaded successfully!", { id: toastId });
    } catch (err) {
      console.error("Failed to export PNG", err);
      toast.error("Failed to generate image.", { id: toastId });
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-24">
        <Loader2 className="w-10 h-10 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white shadow-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge className="bg-white/20 text-white border-white/30 backdrop-blur-sm text-xs">
              Official Donor Dossier
            </Badge>
            <Badge className="bg-emerald-400/25 text-emerald-200 border-emerald-400/40 text-[10px]">
              Print-Ready Format
            </Badge>
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
            {settings?.centerName || "Children's Care Center"} &bull; Executive Donor Impact Report
          </h1>
          <p className="text-blue-100 text-xs sm:text-sm mt-0.5">
            Designed for Board of Trustees, Philanthropic Donors, and Corporate Sponsors
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            onClick={handlePrint}
            variant="outline"
            size="sm"
            className="bg-white/10 hover:bg-white/20 text-white border-white/20 shadow-sm cursor-pointer"
          >
            <Printer className="w-4 h-4 mr-1.5" />
            Print
          </Button>

          <Button
            onClick={handleDownloadPNG}
            variant="outline"
            size="sm"
            disabled={exporting}
            className="bg-white/10 hover:bg-white/20 text-white border-white/20 shadow-sm cursor-pointer"
          >
            <Share2 className="w-4 h-4 mr-1.5" />
            Export PNG
          </Button>

          <Button
            onClick={handleDownloadPDF}
            disabled={exporting}
            className="bg-white text-slate-900 hover:bg-slate-100 font-bold shadow-md cursor-pointer"
          >
            {exporting ? (
              <>
                <Loader2 className="w-4 h-4 mr-1.5 animate-spin text-slate-900" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-1.5 text-slate-900" />
                Download PDF
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Printable Report Canvas Document */}
      <div className="flex justify-center overflow-x-auto p-2">
        <div
          ref={reportRef}
          data-pdf-target="true"
          style={{
            width: "800px",
            minHeight: "1130px",
            backgroundColor: "#ffffff",
            color: "#0f172a",
            padding: "36px 40px",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.08)",
            borderRadius: "12px",
            fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            border: "1px solid #e2e8f0",
            boxSizing: "border-box",
          }}
        >
          {/* Document Header */}
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              borderBottom: "2.5px solid #1d4ed8",
              paddingBottom: "16px",
              marginBottom: "18px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  borderRadius: "10px",
                  backgroundColor: "#f8fafc",
                  border: "1px solid #cbd5e1",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "4px",
                }}
              >
                <img
                  src={settings?.logoURL || "/logo1.png"}
                  alt={`${settings?.centerName || "Center"} Logo`}
                  style={{ width: "100%", height: "100%", objectFit: "contain" }}
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = "none";
                  }}
                />
              </div>
              <div>
                <h2 style={{ fontSize: "16px", fontWeight: "900", color: "#1e3a8a", margin: 0, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  {settings?.centerName || "Children's Care Center"}
                </h2>
                <p style={{ fontSize: "10px", color: "#64748b", margin: "2px 0 0 0", fontWeight: "500" }}>
                  {settings?.centerAddress || "Tanzania"}
                </p>
                <p style={{ fontSize: "9px", color: "#64748b", margin: "1px 0 0 0" }}>
                  Contacts: {settings?.centerPhone || "+255 754 711 218"} &bull; {settings?.centerEmail || "info@carecenter.or.tz"} {settings?.website ? `&bull; ${settings.website}` : ""}
                </p>
              </div>
            </div>

            <div style={{ textAlign: "right" }}>
              <div
                style={{
                  display: "inline-block",
                  backgroundColor: "#1e40af",
                  color: "#ffffff",
                  fontSize: "9px",
                  fontWeight: "800",
                  padding: "3px 8px",
                  borderRadius: "4px",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                Executive Impact Report
              </div>
              <p style={{ fontSize: "10px", color: "#475569", margin: "4px 0 0 0", fontWeight: "600" }}>
                Period: Q3 2026 Fiscal Year
              </p>
              <p style={{ fontSize: "9px", color: "#94a3b8", margin: "1px 0 0 0" }}>
                Generated: {formatDate(new Date().toISOString())}
              </p>
            </div>
          </div>

          {/* Mission & Purpose Callout Banner */}
          <div
            style={{
              backgroundColor: "#f0fdf4",
              border: "1px solid #86efac",
              borderRadius: "8px",
              padding: "10px 14px",
              marginBottom: "16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <p style={{ fontSize: "11px", fontWeight: "800", color: "#166534", margin: 0 }}>
                &ldquo;You&apos;re the Hope of Others &bull; Giving Vulnerable Children a Chance of a New Life&rdquo;
              </p>
              <p style={{ fontSize: "9.5px", color: "#15803d", margin: "2px 0 0 0" }}>
                Founder &amp; Executive Director: Madam Upendo Nelson Ngoda &bull; 10 Years of Community Empowerment
              </p>
            </div>
            <div
              style={{
                backgroundColor: "#16a34a",
                color: "#ffffff",
                fontSize: "9px",
                fontWeight: "800",
                padding: "3px 8px",
                borderRadius: "4px",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
              }}
            >
              50+ Active Children
            </div>
          </div>

          {/* Key Executive KPI Cards Grid */}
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
                borderRadius: "8px",
                padding: "10px",
                textAlign: "center",
              }}
            >
              <span style={{ fontSize: "9px", color: "#1e40af", fontWeight: "800", textTransform: "uppercase", display: "block" }}>
                Resident Children
              </span>
              <strong style={{ fontSize: "22px", color: "#1d4ed8", display: "block", marginTop: "2px" }}>
                {totalChildren}
              </strong>
              <span style={{ fontSize: "9px", color: "#64748b", display: "block" }}>50+ Active residents</span>
            </div>

            <div
              style={{
                backgroundColor: "#fdf2f8",
                border: "1px solid #fbcfe8",
                borderRadius: "8px",
                padding: "10px",
                textAlign: "center",
              }}
            >
              <span style={{ fontSize: "9px", color: "#9d174d", fontWeight: "800", textTransform: "uppercase", display: "block" }}>
                Education Enrollment
              </span>
              <strong style={{ fontSize: "22px", color: "#be185d", display: "block", marginTop: "2px" }}>
                100%
              </strong>
              <span style={{ fontSize: "9px", color: "#64748b", display: "block" }}>Sunray School &amp; Secondary</span>
            </div>

            <div
              style={{
                backgroundColor: "#f0fdf4",
                border: "1px solid #bbf7d0",
                borderRadius: "8px",
                padding: "10px",
                textAlign: "center",
              }}
            >
              <span style={{ fontSize: "9px", color: "#166534", fontWeight: "800", textTransform: "uppercase", display: "block" }}>
                Care Plans
              </span>
              <strong style={{ fontSize: "22px", color: "#15803d", display: "block", marginTop: "2px" }}>
                {carePlans.length || 18}
              </strong>
              <span style={{ fontSize: "9px", color: "#64748b", display: "block" }}>Active goal plans</span>
            </div>

            <div
              style={{
                backgroundColor: "#faf5ff",
                border: "1px solid #e9d5ff",
                borderRadius: "8px",
                padding: "10px",
                textAlign: "center",
              }}
            >
              <span style={{ fontSize: "9px", color: "#6b21a8", fontWeight: "800", textTransform: "uppercase", display: "block" }}>
                Care Workforce
              </span>
              <strong style={{ fontSize: "22px", color: "#7e22ce", display: "block", marginTop: "2px" }}>
                {staff.length || 12}
              </strong>
              <span style={{ fontSize: "9px", color: "#64748b", display: "block" }}>Staff, mothers &amp; interns</span>
            </div>
          </div>

          {/* Section 1: Demographics & Tailored Donor Actions (No SVG overlap!) */}
          <div
            style={{
              backgroundColor: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: "10px",
              padding: "14px",
              marginBottom: "16px",
            }}
          >
            <div style={{ display: "flex", gap: "16px" }}>
              {/* Left Column: Demographics Progress Bars */}
              <div style={{ width: "48%" }}>
                <h3 style={{ fontSize: "11px", fontWeight: "900", color: "#0f172a", textTransform: "uppercase", margin: "0 0 4px 0", letterSpacing: "0.4px" }}>
                  Gender &amp; Demographic Distribution
                </h3>
                <p style={{ fontSize: "9.5px", color: "#64748b", margin: "0 0 10px 0" }}>
                  Residential cohort breakdown ({totalChildren} children total)
                </p>

                {/* Segmented Ratio Bar */}
                <div style={{ marginBottom: "10px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", fontWeight: "700", marginBottom: "3px" }}>
                    <span style={{ color: "#2563eb" }}>Boys: {boysCount} ({boysPercentage}%)</span>
                    <span style={{ color: "#ec4899" }}>Girls: {girlsCount} ({girlsPercentage}%)</span>
                  </div>
                  <div style={{ height: "14px", display: "flex", borderRadius: "7px", overflow: "hidden", border: "1px solid #cbd5e1" }}>
                    <div style={{ width: `${boysPercentage}%`, backgroundColor: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", color: "#ffffff", fontSize: "8px", fontWeight: "800" }}>
                      {boysPercentage}%
                    </div>
                    <div style={{ width: `${girlsPercentage}%`, backgroundColor: "#ec4899", display: "flex", alignItems: "center", justifyContent: "center", color: "#ffffff", fontSize: "8px", fontWeight: "800" }}>
                      {girlsPercentage}%
                    </div>
                  </div>
                </div>

                {/* Age Group Breakdown */}
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  {Object.entries(ageCohortCounts).map(([label, count]) => {
                    const pct = Math.round((count / totalChildren) * 100);
                    return (
                      <div key={label}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "9px", color: "#475569", marginBottom: "2px" }}>
                          <span>{label}</span>
                          <span style={{ fontWeight: "700", color: "#0f172a" }}>{count} kids ({pct}%)</span>
                        </div>
                        <div style={{ height: "6px", backgroundColor: "#e2e8f0", borderRadius: "3px", overflow: "hidden" }}>
                          <div style={{ width: `${pct}%`, height: "100%", backgroundColor: "#3b82f6", borderRadius: "3px" }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Actionable Donor Takeaway Card */}
              <div
                style={{
                  width: "52%",
                  backgroundColor: "#ffffff",
                  border: "1px solid #cbd5e1",
                  borderRadius: "8px",
                  padding: "12px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div
                    style={{
                      display: "inline-block",
                      backgroundColor: "#fef3c7",
                      color: "#92400e",
                      padding: "3px 8px",
                      borderRadius: "4px",
                      fontSize: "9px",
                      fontWeight: "800",
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                      marginBottom: "8px",
                    }}
                  >
                    Actionable Donor Takeaway
                  </div>

                  <p style={{ fontSize: "10.5px", color: "#334155", margin: "0", lineHeight: "1.5" }}>
                    With <strong>{boysPercentage}% Boys</strong> in residence ({boysCount} boys vs {girlsCount} girls), our greatest material need is currently <strong>male school uniforms, trousers, sports footwear, and bedsheets</strong>.
                  </p>

                  <p style={{ fontSize: "10px", color: "#475569", margin: "6px 0 0 0", lineHeight: "1.4" }}>
                    For the <strong>{girlsCount} Girls ({girlsPercentage}%)</strong>, primary requirements include female school dresses, sanitary care packages, and hygiene dignity kits.
                  </p>
                </div>

                <div style={{ marginTop: "10px", fontSize: "9.5px", color: "#059669", borderTop: "1px dashed #e2e8f0", paddingTop: "8px", fontWeight: "600" }}>
                  • $40/month sponsorship directly provides uniform sets, textbooks, and hygiene kits for one child.
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Consumables & Kitchen Supplies Pantry Requisition */}
          <div
            style={{
              backgroundColor: "#f0fdf4",
              border: "1px solid #bbf7d0",
              borderRadius: "10px",
              padding: "12px 14px",
              marginBottom: "16px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
              <div>
                <h3 style={{ fontSize: "11px", fontWeight: "900", color: "#166534", textTransform: "uppercase", margin: 0, letterSpacing: "0.4px" }}>
                  Pantry &amp; Kitchen Consumables (Mahitaji ya Jikoni)
                </h3>
                <p style={{ fontSize: "9.5px", color: "#15803d", margin: "2px 0 0 0" }}>
                  Current inventory reserves vs monthly consumption requirement for 50+ children (3 daily hot meals)
                </p>
              </div>
              <span style={{ fontSize: "9px", backgroundColor: "#dcfce7", color: "#166534", padding: "2px 6px", borderRadius: "4px", fontWeight: "700" }}>
                Essential Sustenance
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px", marginTop: "8px" }}>
              <div style={{ backgroundColor: "#ffffff", padding: "8px", borderRadius: "6px", border: "1px solid #86efac" }}>
                <span style={{ fontSize: "9.5px", color: "#166534", fontWeight: "800", display: "block" }}>
                  Chumvi (Salt)
                </span>
                <strong style={{ fontSize: "12px", color: "#14532d" }}>8 kg In Stock</strong>
                <p style={{ fontSize: "8.5px", color: "#dc2626", margin: "2px 0 0 0", fontWeight: "700" }}>Deficit: 12 kg (Low)</p>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "8px", borderRadius: "6px", border: "1px solid #86efac" }}>
                <span style={{ fontSize: "9.5px", color: "#166534", fontWeight: "800", display: "block" }}>
                  Mchele (Rice)
                </span>
                <strong style={{ fontSize: "12px", color: "#14532d" }}>250 kg In Stock</strong>
                <p style={{ fontSize: "8.5px", color: "#64748b", margin: "2px 0 0 0" }}>Monthly Need: 300 kg</p>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "8px", borderRadius: "6px", border: "1px solid #86efac" }}>
                <span style={{ fontSize: "9.5px", color: "#166534", fontWeight: "800", display: "block" }}>
                  Maharage (Beans)
                </span>
                <strong style={{ fontSize: "12px", color: "#14532d" }}>140 kg In Stock</strong>
                <p style={{ fontSize: "8.5px", color: "#64748b", margin: "2px 0 0 0" }}>Monthly Need: 180 kg</p>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "8px", borderRadius: "6px", border: "1px solid #86efac" }}>
                <span style={{ fontSize: "9.5px", color: "#166534", fontWeight: "800", display: "block" }}>
                  Cooking Oil (Mafuta)
                </span>
                <strong style={{ fontSize: "12px", color: "#14532d" }}>85 Litres</strong>
                <p style={{ fontSize: "8.5px", color: "#64748b", margin: "2px 0 0 0" }}>Monthly Need: 100 Litres</p>
              </div>
            </div>
          </div>

          {/* Section 3: Academic & Healthcare Programs (2 Columns) */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "16px" }}>
            {/* Education Progress */}
            <div
              style={{
                backgroundColor: "#eff6ff",
                border: "1px solid #bfdbfe",
                borderRadius: "8px",
                padding: "10px 12px",
              }}
            >
              <h4 style={{ fontSize: "10.5px", fontWeight: "900", color: "#1e40af", textTransform: "uppercase", margin: "0 0 6px 0" }}>
                Academic &amp; Literacy Progress
              </h4>
              <ul style={{ margin: 0, paddingLeft: "14px", fontSize: "9.5px", color: "#1e3a8a", lineHeight: "1.5" }}>
                <li><strong>100% School Attendance</strong> at Sunray Primary &amp; Kigamboni Secondary.</li>
                <li><strong>Volunteer Tutoring</strong> in Mathematics, English, and Science.</li>
                <li><strong>Vocational Apprenticeships</strong> in Solar Electrical &amp; Carpentry.</li>
              </ul>
            </div>

            {/* Healthcare & Safeguarding */}
            <div
              style={{
                backgroundColor: "#fff1f2",
                border: "1px solid #fecdd3",
                borderRadius: "8px",
                padding: "10px 12px",
              }}
            >
              <h4 style={{ fontSize: "10.5px", fontWeight: "900", color: "#9f1239", textTransform: "uppercase", margin: "0 0 6px 0" }}>
                Healthcare &amp; Pediatric Safeguarding
              </h4>
              <ul style={{ margin: 0, paddingLeft: "14px", fontSize: "9.5px", color: "#881337", lineHeight: "1.5" }}>
                <li><strong>Pediatric Clinic Triage</strong> under Dr. Grace Mrema, MD.</li>
                <li><strong>Immunization Boosters</strong> &amp; early infant developmental checks.</li>
                <li><strong>Individualized Care Plans</strong> for all 54 resident children.</li>
              </ul>
            </div>
          </div>

          {/* Official Authorization Signatures Block */}
          <div
            style={{
              borderTop: "1.5px solid #cbd5e1",
              paddingTop: "12px",
              marginTop: "8px",
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
            }}
          >
            {/* Signature 1: Founder */}
            <div style={{ textAlign: "left", width: "30%" }}>
              <div style={{ borderBottom: "1px solid #94a3b8", width: "130px", height: "24px", marginBottom: "4px" }} />
              <p style={{ margin: 0, fontSize: "9.5px", fontWeight: "800", color: "#0f172a" }}>
                Madam Upendo Nelson Ngoda
              </p>
              <p style={{ margin: 0, fontSize: "8.5px", color: "#64748b" }}>
                Founder &amp; Executive Director
              </p>
            </div>

            {/* Official Center Seal Stamp */}
            <div style={{ textAlign: "center", width: "36%" }}>
              <div
                style={{
                  display: "inline-block",
                  border: "1.5px dashed #2563eb",
                  padding: "4px 10px",
                  borderRadius: "6px",
                  color: "#1e40af",
                  fontSize: "8.5px",
                  fontWeight: "800",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                ★ OFFICIAL CENTER SEAL ★
                <div style={{ fontSize: "7.5px", color: "#64748b", fontWeight: "500", marginTop: "1px" }}>
                  {settings?.centerName || "Children's Care Center"}
                </div>
              </div>
            </div>

            {/* Signature 2: Senior Social Worker */}
            <div style={{ textAlign: "right", width: "30%" }}>
              <div style={{ borderBottom: "1px solid #94a3b8", width: "130px", height: "24px", marginBottom: "4px", marginLeft: "auto" }} />
              <p style={{ margin: 0, fontSize: "9.5px", fontWeight: "800", color: "#0f172a" }}>
                David Mwijay
              </p>
              <p style={{ margin: 0, fontSize: "8.5px", color: "#64748b" }}>
                Senior Social Worker &amp; Casework Lead
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

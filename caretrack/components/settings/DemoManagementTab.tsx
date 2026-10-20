"use client";

import { useState, useEffect } from "react";
import {
  Sparkles,
  Trash2,
  Database,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Users,
  HeartHandshake,
  Stethoscope,
  Boxes,
  MapPin,
  FileSpreadsheet,
  Baby,
  ShieldCheck,
  RotateCcw,
  BookOpen,
  HelpCircle,
  PlayCircle,
  Target,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { seedInitialDatabase, wipeDemoDatabase, checkDatabaseEmpty } from "@/lib/firebase/seed";
import { useAuthContext } from "@/context/AuthContext";
import { useDashboardStats } from "@/hooks/useDashboardStats";
import { blockDemoAction } from "@/lib/demo/guard";
import SystemTutorialModal from "@/components/tutorials/SystemTutorialModal";

export default function DemoManagementTab() {
  const { user, isDemo } = useAuthContext();
  const dashboardStats = useDashboardStats();
  const [isEmpty, setIsEmpty] = useState<boolean | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [wiping, setWiping] = useState(false);
  const [seedProgress, setSeedProgress] = useState(0);
  const [wipeProgress, setWipeProgress] = useState(0);
  const [showWipeDialog, setShowWipeDialog] = useState(false);
  const [showTutorialModal, setShowTutorialModal] = useState(false);

  const checkDb = async () => {
    const empty = await checkDatabaseEmpty();
    setIsEmpty(empty);
  };

  useEffect(() => {
    checkDb();
  }, [dashboardStats.totalChildren]);

  const handleSeedDemoData = async () => {
    if (blockDemoAction(isDemo)) return;
    setSeeding(true);
    setSeedProgress(15);
    const toastId = toast.loading("Populating comprehensive presentation demo dataset...");

    try {
      setSeedProgress(45);
      const res = await seedInitialDatabase(user?.uid || "admin-system");
      setSeedProgress(90);

      if (res.success) {
        toast.success("Presentation Demo Data loaded successfully!", {
          id: toastId,
          description:
            "54 Children & Babies (50+ active residents), 12 Staff (Founder Madam Upendo, David Mwijay, House Mothers, Doctor), 18 Care Plans, and Pantry stock loaded.",
          duration: 7000,
        });
        setSeedProgress(100);
        await checkDb();
      } else {
        toast.error(res.message, { id: toastId });
      }
    } catch (err) {
      const e = err as Error;
      toast.error(`Seeding failed: ${e.message}`, { id: toastId });
    } finally {
      setTimeout(() => {
        setSeeding(false);
        setSeedProgress(0);
      }, 600);
    }
  };

  const handleWipeDemoData = async () => {
    if (blockDemoAction(isDemo)) return;
    setWiping(true);
    setWipeProgress(20);
    const toastId = toast.loading("Wiping demo records and resetting database...");

    try {
      setWipeProgress(60);
      const res = await wipeDemoDatabase();
      setWipeProgress(90);

      if (res.success) {
        toast.success("Database cleanly wiped!", {
          id: toastId,
          description: `Deleted ${res.totalDeleted} demo documents. The system is fresh and ready for live real data. Opening Quick Start Tutorial...`,
          duration: 7000,
        });
        setShowWipeDialog(false);
        setWipeProgress(100);
        await checkDb();

        // Auto-launch the tutorial modal to guide the user on starting fresh
        setTimeout(() => {
          setShowTutorialModal(true);
        }, 800);
      } else {
        toast.error(res.message, { id: toastId });
      }
    } catch (err) {
      const e = err as Error;
      toast.error(`Wipe failed: ${e.message}`, { id: toastId });
    } finally {
      setTimeout(() => {
        setWiping(false);
        setWipeProgress(0);
      }, 600);
    }
  };

  return (
    <div className="space-y-6 w-full max-w-5xl">
      {/* Interactive Tutorials & Guide Modal */}
      <SystemTutorialModal
        open={showTutorialModal}
        onOpenChange={setShowTutorialModal}
      />

      {/* ── Status Banner ── */}
      <div className="p-5 rounded-2xl border bg-gradient-to-br from-indigo-50/70 via-purple-50/50 to-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-gray-900">
                Presentation Demo &amp; Live Mode Control
              </h2>
              {dashboardStats.totalChildren > 0 ? (
                <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300 text-xs gap-1 font-bold">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  Demo Dataset Active ({dashboardStats.totalChildren} Kids, {dashboardStats.totalStaff} Staff)
                </Badge>
              ) : (
                <Badge className="bg-blue-100 text-blue-800 border-blue-300 text-xs gap-1 font-bold">
                  <Database className="w-3 h-3 text-blue-600" />
                  Clean Live System (Empty)
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1 max-w-xl">
              Switch seamlessly between a rich presentation demo mode for board / donor demonstrations, and a fresh clean database for live deployment.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {/* Quick Tutorials Launch Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowTutorialModal(true)}
            className="text-xs text-indigo-700 border-indigo-200 hover:bg-indigo-50 font-bold gap-1.5 shadow-xs cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
            Mwongozo &amp; Tutorials
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={checkDb}
            className="text-xs text-gray-600 gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Refresh Status
          </Button>
        </div>
      </div>

      {/* ── Action Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: Load Demo Suite */}
        <Card className="border border-indigo-200 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-3 bg-indigo-50/30">
            <CardTitle className="text-sm font-bold text-indigo-950 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              Populate Presentation Demo Suite
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground">
              Loads 54 Tanzanian children &amp; babies with authentic photos, 12 staff (Madam Upendo Ngoda, David Mwijay, House Mothers, Doctor), 18 Care Plans, healthcare logs, and pantry stock.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-gray-700 bg-white p-2 rounded-lg border">
                <Baby className="w-4 h-4 text-pink-500 shrink-0" />
                <span className="font-bold">54 Kids &amp; Babies</span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-700 bg-white p-2 rounded-lg border">
                <Users className="w-4 h-4 text-indigo-500 shrink-0" />
                <span className="font-bold">12 Verified Staff</span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-700 bg-white p-2 rounded-lg border">
                <Target className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="font-bold">18 Child Care Plans</span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-700 bg-white p-2 rounded-lg border">
                <Boxes className="w-4 h-4 text-amber-500 shrink-0" />
                <span className="font-bold">11 Pantry Supplies</span>
              </div>
            </div>

            {seeding && (
              <div className="space-y-1">
                <Progress value={seedProgress} className="h-2 [&>div]:bg-indigo-600" />
                <p className="text-[11px] text-center text-muted-foreground">
                  Seeding records… {seedProgress}%
                </p>
              </div>
            )}

            <Button
              onClick={handleSeedDemoData}
              disabled={seeding || wiping}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs h-10 gap-2 shadow-sm cursor-pointer"
            >
              {seeding ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating Demo Records…
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Load Full Presentation Demo
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Card 2: Wipe & Fresh Start */}
        <Card className="border border-red-200 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-3 bg-red-50/30">
            <CardTitle className="text-sm font-bold text-red-950 flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-red-600" />
              Wipe Demo Data (Fresh System Reset)
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground">
              Cleanly wipes all demo records across all collections while keeping administrator accounts and center preferences intact.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-xs text-red-800 space-y-1">
              <p className="font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-red-600" />
                Ready for Live Deployment
              </p>
              <p className="text-[11px] text-red-700/90 leading-relaxed">
                When your demo or presentation is approved, click below to wipe all mock data. Your system will immediately be 100% clean and launch the interactive setup tutorials.
              </p>
            </div>

            {wiping && (
              <div className="space-y-1">
                <Progress value={wipeProgress} className="h-2 [&>div]:bg-red-600" />
                <p className="text-[11px] text-center text-muted-foreground">
                  Resetting system… {wipeProgress}%
                </p>
              </div>
            )}

            {!showWipeDialog ? (
              <Button
                variant="outline"
                onClick={() => setShowWipeDialog(true)}
                disabled={seeding || wiping || isEmpty === true}
                className="w-full border-red-300 text-red-700 hover:bg-red-50 font-semibold text-xs h-10 gap-2 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                Wipe All Demo Data &amp; Reset System
              </Button>
            ) : (
              <div className="p-3 border border-red-300 bg-white rounded-xl space-y-2 shadow-sm animate-fade-in">
                <p className="text-xs font-bold text-red-900 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-red-600" /> Confirm Reset Database?
                </p>
                <p className="text-[11px] text-gray-600">
                  This will delete all demo children, staff, healthcare, care plans, and stock records, and launch the Step-by-Step Tutorial.
                </p>
                <div className="flex gap-2 pt-1">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowWipeDialog(false)}
                    className="flex-1 text-xs h-8 cursor-pointer"
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleWipeDemoData}
                    disabled={wiping}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold text-xs h-8 gap-1.5 cursor-pointer"
                  >
                    {wiping ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                    Confirm Wipe &amp; Start Fresh
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── Demo Presentation Highlights Guide ── */}
      <Card className="border shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-bold text-gray-900 flex items-center gap-2">
            <HeartHandshake className="w-4 h-4 text-violet-600" />
            Key Presentation Highlights in this Demo
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            Use these curated modules and profiles during your system demonstration:
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 pt-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-violet-50/50 border border-violet-100 space-y-1">
              <span className="font-bold text-violet-900 flex items-center gap-1.5">
                <Baby className="w-3.5 h-3.5 text-violet-600" />
                Infant &amp; Toddler Development Tracker
              </span>
              <p className="text-gray-600 text-[11px] leading-relaxed">
                Open <strong>Baby Zawadi Mussa (7 mo)</strong> or <strong>Ethan Emmanuel (2 yr)</strong> to show early childhood milestones, weaning schedules, sensory play, and motherly care by <strong>Mama Beatrice Mushi</strong>.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-teal-50/50 border border-teal-100 space-y-1">
              <span className="font-bold text-teal-900 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-teal-600" />
                Social Work &amp; Field Reintegration
              </span>
              <p className="text-gray-600 text-[11px] leading-relaxed">
                Demonstrate <strong>David Mwijay</strong> (<code>mwijaydavie@gmail.com</code>) conducting supervised family visits with <strong>Bibi Fatuma</strong> and offline mobile home visits in Chamazi and Mbweni.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100 space-y-1">
              <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                <Stethoscope className="w-3.5 h-3.5 text-emerald-600" />
                Pediatric Healthcare &amp; Clinic Records
              </span>
              <p className="text-gray-600 text-[11px] leading-relaxed">
                Show <strong>Dr. Grace Mrema&apos;s</strong> clinical records, blood pressure, child growth percentiles, prescription renewals, and asthma management for <strong>Neema Ally</strong>.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-amber-50/50 border border-amber-100 space-y-1">
              <span className="font-bold text-amber-900 flex items-center gap-1.5">
                <Boxes className="w-3.5 h-3.5 text-amber-600" />
                Consumables Pantry &amp; Low Stock Alerts
              </span>
              <p className="text-gray-600 text-[11px] leading-relaxed">
                Highlight the live <strong>Low Stock Alert</strong> on <strong>Table Salt (Chumvi)</strong>, daily kitchen meal distributions, and matching donor pledges with <strong>Rotary Club Mikocheni</strong>.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

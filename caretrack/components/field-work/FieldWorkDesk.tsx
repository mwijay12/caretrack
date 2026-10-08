"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Home,
  Wifi,
  WifiOff,
  RefreshCw,
  Plus,
  Search,
  MapPin,
  Phone,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  UserCheck,
  ShieldCheck,
  Loader2,
  Trash2,
  Send,
  Navigation,
} from "lucide-react";
import {
  Child,
  HomeVisitAssessment,
  LivingConditionRating,
  ReintegrationViability,
} from "@/types";
import { getChildren } from "@/lib/firebase/children";
import {
  getHomeVisits,
  createHomeVisit,
  deleteHomeVisit,
  cacheChildrenForOffline,
  getCachedChildrenForOffline,
} from "@/lib/firebase/fieldWork";
import { useAuthContext } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { useOfflineQueue } from "@/hooks/useOfflineQueue";
import { useOfflineWrite } from "@/hooks/useOfflineWrite";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import DemoReadOnlyNotice from "@/components/demo/DemoReadOnlyNotice";

export default function FieldWorkDesk() {
  const { user, profile, isDemo } = useAuthContext();
  const { t, isSwahili } = useLanguage();
  const { isOnline } = useNetworkStatus();
  const { operations, counts, syncing, syncNow } = useOfflineQueue();
  const { executeWrite } = useOfflineWrite();

  const [children, setChildren] = useState<Child[]>([]);
  const [visits, setVisits] = useState<HomeVisitAssessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChildFilter, setSelectedChildFilter] = useState("all");

  // Home Visit Modal
  const [visitModalOpen, setVisitModalOpen] = useState(false);
  const [selectedChildId, setSelectedChildId] = useState("");
  const [visitDate, setVisitDate] = useState(new Date().toISOString().slice(0, 10));
  const [householdHeadName, setHouseholdHeadName] = useState("");
  const [relationship, setRelationship] = useState("Grandparent / Bibi au Babu");
  const [contactPhone, setContactPhone] = useState("");
  const [villageStreet, setVillageStreet] = useState("Chamazi, Temeke, Dar es Salaam");
  const [livingRating, setLivingRating] = useState<LivingConditionRating>("adequate");
  const [reintegrationViability, setReintegrationViability] = useState<ReintegrationViability>("medium");
  const [supportNeeds, setSupportNeeds] = useState<string[]>([
    "School Uniform & Supplies",
    "Food Support (Unga, Maharage)",
  ]);
  const [keyObservations, setKeyObservations] = useState("");
  const [actionPlan, setActionPlan] = useState("");
  const [nextVisitDate, setNextVisitDate] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );
  const [submitting, setSubmitting] = useState(false);

  const availableNeeds = [
    "School Uniform & Supplies",
    "Food Support (Unga, Maharage)",
    "Shelter & Roofing Repairs",
    "Health Insurance (NHIF)",
    "Psychosocial Counseling",
    "Caregiver Income Support",
  ];

  // Load Data with Offline Fallback
  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        // Guest preview: static sample children, no visits, never Firestore.
        if (isDemo) {
          const { DEMO_MOCK_CHILDREN } = await import("@/lib/demo/mockData");
          setChildren(DEMO_MOCK_CHILDREN);
          setVisits([]);
          if (DEMO_MOCK_CHILDREN.length > 0) setSelectedChildId(DEMO_MOCK_CHILDREN[0].id);
          return;
        }
        if (isOnline) {
          const [cList, vList] = await Promise.all([
            getChildren(),
            getHomeVisits(),
          ]);
          setChildren(cList);
          setVisits(vList);
          cacheChildrenForOffline(cList);
          if (cList.length > 0) setSelectedChildId(cList[0].id);
        } else {
          // Offline fallback
          const cachedC = getCachedChildrenForOffline();
          const cachedV = await getHomeVisits();
          setChildren(cachedC);
          setVisits(cachedV);
          if (cachedC.length > 0) setSelectedChildId(cachedC[0].id);
          toast.info("Offline mode: Using cached field directory.");
        }
      } catch (err) {
        console.warn("Failed loading online, loading offline cache:", err);
        const cachedC = getCachedChildrenForOffline();
        const cachedV = await getHomeVisits();
        setChildren(cachedC);
        setVisits(cachedV);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [isOnline, isDemo]);

  const toggleSupportNeed = (need: string) => {
    setSupportNeeds((prev) =>
      prev.includes(need) ? prev.filter((n) => n !== need) : [...prev, need]
    );
  };

  const handleSaveVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDemo) {
      const { blockDemoAction } = await import("@/lib/demo/guard");
      blockDemoAction(true);
      return;
    }
    if (!selectedChildId) {
      toast.error("Please select a child.");
      return;
    }
    if (!householdHeadName.trim()) {
      toast.error("Please enter household head name.");
      return;
    }

    const targetChild = children.find((c) => c.id === selectedChildId);
    const childName = targetChild?.fullName || targetChild?.name || "Child";

    setSubmitting(true);

    const visitData: Omit<HomeVisitAssessment, "id" | "createdAt"> = {
      childId: selectedChildId,
      childName,
      visitDate,
      fieldWorkerId: user?.uid || "field_staff",
      fieldWorkerName: profile?.name || "Field Officer",
      householdHeadName: householdHeadName.trim(),
      relationshipToChild: relationship,
      contactPhone: contactPhone.trim() || undefined,
      villageStreet: villageStreet.trim(),
      livingConditionRating: livingRating,
      supportNeedsIdentified: supportNeeds,
      reintegrationViability,
      keyObservations:
        keyObservations.trim() ||
        "Household visited. Caregiver receptive to social worker guidance and schooling plan.",
      actionPlan:
        actionPlan.trim() ||
        "Follow-up scheduled with local ward welfare officer for family support.",
      nextRecommendedVisitDate: nextVisitDate || undefined,
      isSyncedOffline: !isOnline,
    };

    try {
      if (isOnline) {
        const newId = await createHomeVisit(visitData);
        setVisits((prev) => [
          {
            id: newId,
            ...visitData,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
        toast.success(`Home visit for ${childName} synced directly to cloud.`);
      } else {
        // Queue operation offline
        await executeWrite(
          async () => {
            await createHomeVisit(visitData);
          },
          {
            type: "LOG_HOME_VISIT",
            collectionPath: "homeVisits",
            data: visitData as unknown as Record<string, unknown>,
            entityName: `Home Visit: ${childName}`,
          }
        );

        // Add to local state for immediate offline display
        const offlineTempVisit: HomeVisitAssessment = {
          id: `local_${Date.now()}`,
          ...visitData,
          isSyncedOffline: true,
          createdAt: new Date().toISOString(),
        };
        setVisits((prev) => [offlineTempVisit, ...prev]);
        toast.success(`Home visit saved in device offline memory. Will sync when online.`);
      }

      setVisitModalOpen(false);
      // Reset
      setHouseholdHeadName("");
      setContactPhone("");
      setKeyObservations("");
      setActionPlan("");
    } catch {
      toast.error("Failed to record home visit.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (isDemo) {
      const { blockDemoAction } = await import("@/lib/demo/guard");
      blockDemoAction(true);
      return;
    }
    if (!confirm("Are you sure you want to delete this home visit report?")) return;
    try {
      await deleteHomeVisit(id);
      setVisits((prev) => prev.filter((v) => v.id !== id));
      toast.success("Home visit record deleted.");
    } catch {
      toast.error("Failed to delete record.");
    }
  };

  const filteredVisits = visits.filter((v) => {
    const matchesSearch =
      v.childName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.householdHeadName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.villageStreet.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.relationshipToChild.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesChild =
      selectedChildFilter === "all" || v.childId === selectedChildFilter;

    return matchesSearch && matchesChild;
  });

  return (
    <div className="space-y-6 animate-fade-in-down">
      {isDemo && <DemoReadOnlyNotice />}
      {/* Network & Offline Status Banner */}
      <div
        className={`p-4 rounded-2xl border transition-all ${
          isOnline
            ? "bg-gradient-to-r from-blue-500/10 via-sky-500/10 to-indigo-500/10 border-blue-200"
            : "bg-gradient-to-r from-amber-500/20 via-orange-500/15 to-rose-500/15 border-amber-300 shadow-md"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                isOnline
                  ? "bg-blue-100 text-blue-700 border border-blue-300"
                  : "bg-amber-100 text-amber-800 border border-amber-300 animate-pulse"
              }`}
            >
              {isOnline ? <Wifi className="w-5 h-5" /> : <WifiOff className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-gray-900">
                  {isOnline
                    ? t("fw_cloud_connected")
                    : t("fw_offline_active")}
                </h3>
                <Badge
                  className={`text-[10px] ${
                    isOnline
                      ? "bg-blue-100 text-blue-800 border-blue-300"
                      : "bg-amber-100 text-amber-900 border-amber-400"
                  }`}
                >
                  {isOnline ? t("fw_live_ready") : t("fw_cached_badge")}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isOnline
                  ? t("fw_banner_online_desc")
                  : t("fw_banner_offline_desc")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {counts.pending > 0 && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => syncNow()}
                disabled={syncing || !isOnline}
                className="text-xs font-semibold border-amber-300 text-amber-900 bg-amber-50 hover:bg-amber-100"
              >
                <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${syncing ? "animate-spin" : ""}`} />
                {t("fw_btn_sync_pending").replace("{count}", counts.pending.toString())}
              </Button>
            )}

            <Button
              size="sm"
              onClick={() => setVisitModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              {t("fw_btn_new_visit")}
            </Button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="border shadow-sm p-4 bg-white">
          <p className="text-xs font-semibold text-blue-700 uppercase">{t("fw_kpi_visits")}</p>
          <p className="text-2xl font-bold text-blue-950 mt-1">{visits.length}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">{t("fw_kpi_visits_sub")}</p>
        </Card>

        <Card className="border shadow-sm p-4 bg-white">
          <p className="text-xs font-semibold text-blue-700 uppercase">{t("fw_kpi_reintegration")}</p>
          <p className="text-2xl font-bold text-blue-950 mt-1">
            {visits.filter((v) => v.reintegrationViability === "high").length}
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">{t("fw_kpi_reintegration_sub")}</p>
        </Card>

        <Card className="border shadow-sm p-4 bg-white">
          <p className="text-xs font-semibold text-amber-700 uppercase">{t("fw_kpi_queue")}</p>
          <p className="text-2xl font-bold text-amber-950 mt-1">{counts.pending}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">{t("fw_kpi_queue_sub")}</p>
        </Card>

        <Card className="border shadow-sm p-4 bg-white">
          <p className="text-xs font-semibold text-purple-700 uppercase">{t("fw_kpi_cached")}</p>
          <p className="text-2xl font-bold text-purple-950 mt-1">{children.length}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">{t("fw_kpi_cached_sub")}</p>
        </Card>
      </div>

      {/* Visits List */}
      <Card className="border shadow-sm">
        <CardHeader className="pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Home className="w-4 h-4 text-blue-600" />
              {t("fw_register_title")}
            </CardTitle>
            <CardDescription className="text-xs">
              {t("fw_register_desc")}
            </CardDescription>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative w-48 sm:w-60">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder={t("fw_search_placeholder")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 text-xs h-9 bg-white"
              />
            </div>

            <Select value={selectedChildFilter} onValueChange={setSelectedChildFilter}>
              <SelectTrigger className="w-40 text-xs h-9 bg-white">
                <SelectValue placeholder={t("fw_filter_all_children")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="text-xs">{t("fw_filter_all_children")}</SelectItem>
                {children.map((c) => (
                  <SelectItem key={c.id} value={c.id} className="text-xs">
                    {c.fullName || c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent className="p-4">
          {loading ? (
            <div className="py-12 flex justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
            </div>
          ) : filteredVisits.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground text-xs">
              {t("fw_no_visits")}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredVisits.map((v) => (
                <Card
                  key={v.id}
                  className="border border-gray-200 hover:border-blue-300 transition-colors p-4 space-y-3 bg-white"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-gray-900">{v.childName}</h4>
                        <Badge
                          className={`text-[10px] ${
                            v.reintegrationViability === "high"
                              ? "bg-blue-50 text-blue-700 border-blue-200"
                              : v.reintegrationViability === "medium"
                              ? "bg-sky-50 text-sky-700 border-sky-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}
                        >
                          {t("fw_reintegration_prefix")}: {v.reintegrationViability.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-blue-600" />
                        {v.villageStreet}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      {v.isSyncedOffline ? (
                        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300 text-[10px]">
                          {t("fw_badge_offline")}
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300 text-[10px]">
                          {t("fw_badge_cloud")}
                        </Badge>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(v.id)}
                        className="h-7 w-7 text-red-400 hover:text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase font-semibold block">
                        {t("fw_guardian_label")}
                      </span>
                      <strong className="text-gray-800">{v.householdHeadName}</strong>
                      <p className="text-[11px] text-gray-500">{v.relationshipToChild}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase font-semibold block">
                        {t("fw_living_conditions")}
                      </span>
                      <Badge
                        variant="outline"
                        className={`text-[10px] capitalize ${
                          v.livingConditionRating === "good"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : v.livingConditionRating === "adequate"
                            ? "bg-sky-50 text-sky-700 border-sky-200"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}
                      >
                        {isSwahili
                          ? (v.livingConditionRating === "good" ? "Nzuri" : v.livingConditionRating === "adequate" ? "Inaridhisha" : v.livingConditionRating === "concerning" ? "Inatilia Shaka" : "Hatari")
                          : v.livingConditionRating}
                      </Badge>
                    </div>
                  </div>

                  {v.supportNeedsIdentified && v.supportNeedsIdentified.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[10px] text-muted-foreground uppercase font-semibold block">
                        {t("fw_support_needs")}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {v.supportNeedsIdentified.map((need, idx) => (
                          <Badge
                            key={idx}
                            variant="outline"
                            className="text-[10px] bg-white text-gray-700 border-gray-200"
                          >
                            • {need}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="text-xs space-y-1">
                    <p className="text-gray-700 font-medium line-clamp-2">
                      {v.keyObservations}
                    </p>
                    {v.actionPlan && (
                      <p className="text-[11px] text-blue-800 bg-blue-50/70 p-2 rounded border border-blue-100">
                        <strong>{t("fw_action_plan")}</strong> {v.actionPlan}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>{t("fw_visited_by")}: {formatDate(v.visitDate)} {t("fw_by")} {v.fieldWorkerName}</span>
                    {v.nextRecommendedVisitDate && (
                      <span className="text-blue-700 font-semibold">
                        {t("fw_next_visit")}: {formatDate(v.nextRecommendedVisitDate)}
                      </span>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* New Home Visit Modal */}
      <Dialog open={visitModalOpen} onOpenChange={setVisitModalOpen}>
        <DialogContent className="max-w-[95vw] sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Home className="w-4 h-4 text-blue-600" />
              {t("fw_modal_title")}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {t("fw_modal_desc")}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveVisit} className="space-y-3.5 mt-2">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">{t("fw_form_child")}</Label>
              <Select value={selectedChildId} onValueChange={setSelectedChildId}>
                <SelectTrigger className="text-xs">
                  <SelectValue placeholder={t("fw_form_child")} />
                </SelectTrigger>
                <SelectContent>
                  {children.map((c) => (
                    <SelectItem key={c.id} value={c.id} className="text-xs">
                      {c.fullName || c.name} ({isSwahili ? "Kuzaliwa" : "Born"}: {c.birthPlace || "TZ"})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">{t("fw_form_guardian")}</Label>
                <Input
                  value={householdHeadName}
                  onChange={(e) => setHouseholdHeadName(e.target.value)}
                  placeholder="e.g. Fatuma Juma"
                  required
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">{t("fw_form_relationship")}</Label>
                <Select value={relationship} onValueChange={setRelationship}>
                  <SelectTrigger className="text-xs">
                    <SelectValue placeholder={t("fw_form_relationship")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Grandparent" className="text-xs">
                      {isSwahili ? "Bibi / Babu" : "Grandparent"}
                    </SelectItem>
                    <SelectItem value="Aunt / Uncle" className="text-xs">
                      {isSwahili ? "Shangazi / Mjomba" : "Aunt / Uncle"}
                    </SelectItem>
                    <SelectItem value="Biological Parent" className="text-xs">
                      {isSwahili ? "Mzazi wa Kumzaa" : "Biological Parent"}
                    </SelectItem>
                    <SelectItem value="Older Sibling" className="text-xs">
                      {isSwahili ? "Kaka / Dada Mkubwa" : "Older Sibling"}
                    </SelectItem>
                    <SelectItem value="Foster Parent" className="text-xs">
                      {isSwahili ? "Mlezi wa Hiari" : "Foster Parent"}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">{t("fw_form_village")}</Label>
                <Input
                  value={villageStreet}
                  onChange={(e) => setVillageStreet(e.target.value)}
                  placeholder="e.g. Chamazi, Temeke"
                  required
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">{t("fw_form_phone")}</Label>
                <Input
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+255 7XX XXX XXX"
                  className="text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">{t("fw_form_living_rating")}</Label>
                <Select value={livingRating} onValueChange={(v) => setLivingRating(v as any)}>
                  <SelectTrigger className="text-xs">
                    <SelectValue placeholder={t("fw_form_living_rating")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="good" className="text-xs">
                      {isSwahili ? "Nzuri (Safi, makazi salama)" : "Good (Clean, secure shelter)"}
                    </SelectItem>
                    <SelectItem value="adequate" className="text-xs">
                      {isSwahili ? "Inaridhisha (Makazi ya kawaida)" : "Adequate (Basic shelter)"}
                    </SelectItem>
                    <SelectItem value="concerning" className="text-xs">
                      {isSwahili ? "Inatilia Shaka (Msongamano, inavuja)" : "Concerning (Overcrowded, leaks)"}
                    </SelectItem>
                    <SelectItem value="critical" className="text-xs">
                      {isSwahili ? "Hatari (Si salama kwa mtoto)" : "Critical (Unsafe for child)"}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">{t("fw_form_reintegration")}</Label>
                <Select
                  value={reintegrationViability}
                  onValueChange={(v) => setReintegrationViability(v as any)}
                >
                  <SelectTrigger className="text-xs">
                    <SelectValue placeholder={t("fw_form_reintegration")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high" className="text-xs">
                      {isSwahili ? "Kubwa (Yuko tayari kwa likizo)" : "High (Ready for holiday visits)"}
                    </SelectItem>
                    <SelectItem value="medium" className="text-xs">
                      {isSwahili ? "Wastani (Inahitaji usaidizi)" : "Medium (Requires support)"}
                    </SelectItem>
                    <SelectItem value="low" className="text-xs">
                      {isSwahili ? "Ndogo (Haikidhi kwa sasa)" : "Low (Not viable now)"}
                    </SelectItem>
                    <SelectItem value="not_recommended" className="text-xs">
                      {isSwahili ? "Haipendekezwi" : "Not Recommended"}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Support Needs Checkbox pills */}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("fw_support_needs")}</Label>
              <div className="flex flex-wrap gap-1.5">
                {availableNeeds.map((need) => (
                  <button
                    key={need}
                    type="button"
                    onClick={() => toggleSupportNeed(need)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                      supportNeeds.includes(need)
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                    }`}
                  >
                    {supportNeeds.includes(need) ? "✓ " : "+ "}
                    {need}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">{t("fw_form_observations")}</Label>
              <Textarea
                value={keyObservations}
                onChange={(e) => setKeyObservations(e.target.value)}
                placeholder={t("fw_form_observations_placeholder")}
                rows={2}
                className="text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">{t("fw_form_action_plan")}</Label>
              <Textarea
                value={actionPlan}
                onChange={(e) => setActionPlan(e.target.value)}
                placeholder={t("fw_form_action_plan_placeholder")}
                rows={2}
                className="text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">{t("fw_form_date")}</Label>
                <Input
                  type="date"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">{t("fw_form_next_date")}</Label>
                <Input
                  type="date"
                  value={nextVisitDate}
                  onChange={(e) => setNextVisitDate(e.target.value)}
                  className="text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setVisitModalOpen(false)}
                className="text-xs"
              >
                {t("action_cancel")}
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={submitting}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
              >
                {submitting ? t("action_saving") : isOnline ? t("fw_form_btn_save_online") : t("fw_form_btn_save_offline")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

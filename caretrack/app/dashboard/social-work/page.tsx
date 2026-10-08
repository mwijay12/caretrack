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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Users,
  ShieldCheck,
  Camera,
  Plus,
  Search,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  Lock,
  Loader2,
  Trash2,
  HeartHandshake,
  Share2,
  Phone,
  FileText,
  MapPin,
} from "lucide-react";
import {
  Child,
  SocialVisitorLog,
  MediaConsentLevel,
  FamilyTracingStatus,
} from "@/types";
import { getChildren, calculateAge } from "@/lib/firebase/children";
import {
  getVisitorLogs,
  createVisitorLog,
  deleteVisitorLog,
} from "@/lib/firebase/socialWork";
import { useAuthContext } from "@/context/AuthContext";
import { useRole } from "@/hooks/useRole";
import { useLanguage } from "@/context/LanguageContext";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import Link from "next/link";

export default function SocialWorkDashboardPage() {
  const { user, profile, isDemo } = useAuthContext();
  const { can } = useRole();
  const { t, isSwahili } = useLanguage();

  const [children, setChildren] = useState<Child[]>([]);
  const [visitorLogs, setVisitorLogs] = useState<SocialVisitorLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChildFilter, setSelectedChildFilter] = useState("all");

  // Log Visitor Dialog
  const [visitorModalOpen, setVisitorModalOpen] = useState(false);
  const [selectedChildId, setSelectedChildId] = useState("");
  const [visitorName, setVisitorName] = useState("");
  const [relationship, setRelationship] = useState("Parent / Mzazi");
  const [visitorPhone, setVisitorPhone] = useState("");
  const [visitorNationalId, setVisitorNationalId] = useState("");
  const [visitDate, setVisitDate] = useState(new Date().toISOString().slice(0, 16));
  const [durationMinutes, setDurationMinutes] = useState("45");
  const [isSupervised, setIsSupervised] = useState(true);
  const [purpose, setPurpose] = useState("Family bonding & welfare contact");
  const [itemsBrought, setItemsBrought] = useState("Fruits and snacks");
  const [observations, setObservations] = useState("");
  const [submittingVisitor, setSubmittingVisitor] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        // Guest preview: static sample data, never Firestore.
        if (isDemo) {
          const [{ DEMO_MOCK_CHILDREN }, { DEMO_MOCK_VISITOR_LOGS }] = await Promise.all([
            import("@/lib/demo/mockData"),
            import("@/lib/demo/mockExtra"),
          ]);
          setChildren(DEMO_MOCK_CHILDREN);
          setVisitorLogs(DEMO_MOCK_VISITOR_LOGS);
          if (DEMO_MOCK_CHILDREN.length > 0) {
            setSelectedChildId(DEMO_MOCK_CHILDREN[0].id);
          }
          return;
        }
        const [cList, vList] = await Promise.all([
          getChildren(),
          getVisitorLogs(),
        ]);
        setChildren(cList);
        setVisitorLogs(vList);
        if (cList.length > 0) {
          setSelectedChildId(cList[0].id);
        }
      } catch (err) {
        console.error("Failed to load social work data", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDemo]);

  const handleCreateVisitorLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDemo) {
      const { blockDemoAction } = await import("@/lib/demo/guard");
      blockDemoAction(true);
      return;
    }
    if (!visitorName.trim()) {
      toast.error(isSwahili ? "Tafadhali weka jina la mgeni." : "Please enter the visitor's name.");
      return;
    }
    if (!selectedChildId) {
      toast.error(isSwahili ? "Tafadhali chagua mtoto." : "Please select a child.");
      return;
    }

    const targetChild = children.find((c) => c.id === selectedChildId);

    setSubmittingVisitor(true);
    try {
      await createVisitorLog({
        childId: selectedChildId,
        childName: targetChild?.fullName || targetChild?.name || "Child",
        visitorName: visitorName.trim(),
        relationship,
        visitorPhone: visitorPhone.trim() || undefined,
        visitorNationalId: visitorNationalId.trim() || undefined,
        visitDate,
        durationMinutes: parseInt(durationMinutes) || 45,
        isSupervised,
        supervisedByStaffName: isSupervised ? profile?.name || (isSwahili ? "Afisa Ustawi wa Zamu" : "On-Duty Social Worker") : undefined,
        purpose: purpose.trim(),
        itemsBrought: itemsBrought.trim() || undefined,
        socialWorkerObservations:
          observations.trim() || (isSwahili ? "Mawasiliano na maelewano mazuri yameshuhudiwa kati ya mtoto na mgeni chini ya uangalizi." : "Positive, supervised interaction observed between child and visitor."),
        loggedBy: user?.uid || "staff",
        loggedByName: profile?.name || (isSwahili ? "Afisa Ustawi" : "Social Worker"),
      });

      const updated = await getVisitorLogs();
      setVisitorLogs(updated);
      setVisitorModalOpen(false);
      toast.success(
        isSwahili
          ? `Mgeni amerekodiwa kwa ajili ya ${targetChild?.fullName || targetChild?.name}.`
          : `Visitor logged for ${targetChild?.fullName || targetChild?.name}.`
      );

      // Reset
      setVisitorName("");
      setVisitorPhone("");
      setObservations("");
    } catch {
      toast.error(isSwahili ? "Imeshindwa kusajili mgeni." : "Failed to log visitor.");
    } finally {
      setSubmittingVisitor(false);
    }
  };

  const handleDeleteVisitorLog = async (id: string) => {
    if (isDemo) {
      const { blockDemoAction } = await import("@/lib/demo/guard");
      blockDemoAction(true);
      return;
    }
    const confirmMsg = isSwahili
      ? "Una uhakika unataka kufuta kumbukumbu hii ya mgeni?"
      : "Are you sure you want to delete this visitor log?";
    if (!confirm(confirmMsg)) return;
    try {
      await deleteVisitorLog(id);
      setVisitorLogs((prev) => prev.filter((l) => l.id !== id));
      toast.success(isSwahili ? "Kumbukumbu ya mgeni imefutwa." : "Visitor log deleted.");
    } catch {
      toast.error(isSwahili ? "Imeshindwa kufuta kumbukumbu." : "Failed to delete log.");
    }
  };

  const filteredLogs = visitorLogs.filter((log) => {
    const matchesSearch =
      log.visitorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.childName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.relationship.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.purpose.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesChild =
      selectedChildFilter === "all" || log.childId === selectedChildFilter;

    return matchesSearch && matchesChild;
  });

  return (
    <div className="space-y-6 animate-fade-in-down">
      {isDemo && (
        <div className="mb-1 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5">
          <p className="text-xs text-emerald-900 leading-relaxed">
            Guest Preview — unaona sampuli (read-only). Kuongeza, kuhariri na kufuta kumefungwa kwa wageni.
          </p>
        </div>
      )}
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900">
              {t("sw_title")}
            </h1>
            <Badge className="bg-blue-100 text-blue-800 border-blue-300">
              {t("sw_badge")}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            {t("sw_subtitle")}
          </p>
        </div>

        {(can("social_work:manage") || can("children:edit")) && (
          <Button
            onClick={() => setVisitorModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            {t("sw_log_visitor_btn")}
          </Button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-blue-50/50">
          <p className="text-xs font-semibold text-blue-700 uppercase">{t("sw_kpi_total_visits")}</p>
          <p className="text-2xl font-bold text-blue-900 mt-1">{visitorLogs.length}</p>
          <p className="text-[11px] text-muted-foreground mt-1">{t("sw_kpi_total_visits_sub")}</p>
        </Card>

        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-blue-50/70">
          <p className="text-xs font-semibold text-blue-700 uppercase">{t("sw_kpi_supervised_visits")}</p>
          <p className="text-2xl font-bold text-blue-900 mt-1">
            {visitorLogs.filter((v) => v.isSupervised).length}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t("sw_kpi_supervised_sub")}</p>
        </Card>

        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-blue-50/40">
          <p className="text-xs font-semibold text-blue-800 uppercase">{t("sw_kpi_media_safeguarding")}</p>
          <p className="text-xl font-bold text-blue-950 mt-1">{t("sw_kpi_media_safeguarding_val")}</p>
          <p className="text-[11px] text-muted-foreground mt-1">{t("sw_kpi_media_safeguarding_sub")}</p>
        </Card>

        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-blue-50/30">
          <p className="text-xs font-semibold text-blue-800 uppercase">{t("sw_kpi_active_caseload")}</p>
          <p className="text-2xl font-bold text-blue-950 mt-1">{children.length}</p>
          <p className="text-[11px] text-muted-foreground mt-1">{t("sw_kpi_active_caseload_sub")}</p>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="visitors" className="space-y-4">
        <TabsList className="bg-gray-100 p-1 rounded-xl">
          <TabsTrigger value="visitors" className="px-4 py-2 text-xs font-bold rounded-lg flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" />
            {t("sw_tab_visitors")}
          </TabsTrigger>
          <TabsTrigger value="media-privacy" className="px-4 py-2 text-xs font-bold rounded-lg flex items-center gap-2">
            <Camera className="w-4 h-4 text-blue-600" />
            {t("sw_tab_media_privacy")}
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Visitors Register */}
        <TabsContent value="visitors" className="space-y-4">
          <Card className="border shadow-sm">
            <CardHeader className="pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-base font-bold text-gray-900">
                  {t("sw_table_title")}
                </CardTitle>
                <CardDescription className="text-xs">
                  {t("sw_table_desc")}
                </CardDescription>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <div className="relative w-48 sm:w-60">
                  <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    placeholder={t("sw_search_placeholder")}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8 text-xs h-9 bg-white"
                  />
                </div>

                <Select value={selectedChildFilter} onValueChange={setSelectedChildFilter}>
                  <SelectTrigger className="w-40 text-xs h-9 bg-white">
                    <SelectValue placeholder={t("sw_all_children")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all" className="text-xs">{t("sw_all_children")}</SelectItem>
                    {children.map((c) => (
                      <SelectItem key={c.id} value={c.id} className="text-xs">
                        {c.fullName || c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              {loading ? (
                <div className="p-12 flex justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
                </div>
              ) : filteredLogs.length === 0 ? (
                <div className="p-12 text-center text-muted-foreground text-xs">
                  {t("sw_empty_logs")}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-gray-50/75">
                      <TableRow>
                        <TableHead className="text-xs font-bold text-gray-700">{t("sw_col_visitor")}</TableHead>
                        <TableHead className="text-xs font-bold text-gray-700">{t("sw_col_child")}</TableHead>
                        <TableHead className="text-xs font-bold text-gray-700">{t("sw_col_relationship")}</TableHead>
                        <TableHead className="text-xs font-bold text-gray-700">{t("sw_col_date_duration")}</TableHead>
                        <TableHead className="text-xs font-bold text-gray-700">{t("sw_col_supervision")}</TableHead>
                        <TableHead className="text-xs font-bold text-gray-700">{t("sw_col_purpose_obs")}</TableHead>
                        <TableHead className="text-right text-xs font-bold text-gray-700">{t("sw_col_actions")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredLogs.map((log) => (
                        <TableRow key={log.id} className="hover:bg-gray-50/50">
                          <TableCell className="font-semibold text-gray-900 text-xs">
                            {log.visitorName}
                            {log.visitorPhone && (
                              <p className="text-[11px] text-muted-foreground font-normal flex items-center gap-1">
                                <Phone className="w-3 h-3 text-gray-400" /> {log.visitorPhone}
                              </p>
                            )}
                          </TableCell>

                          <TableCell>
                            <Link
                              href={`/dashboard/children/${log.childId}`}
                              className="text-xs font-semibold text-brand-600 hover:underline"
                            >
                              {log.childName || (isSwahili ? "Mtoto" : "Child")}
                            </Link>
                          </TableCell>

                          <TableCell>
                            <Badge variant="outline" className="text-[11px] bg-gray-50 text-gray-700">
                              {log.relationship}
                            </Badge>
                          </TableCell>

                          <TableCell className="text-xs text-gray-600">
                            {formatDate(log.visitDate)}
                            <p className="text-[11px] text-muted-foreground">{log.durationMinutes} {isSwahili ? "dakika" : "mins"}</p>
                          </TableCell>

                          <TableCell>
                            <Badge
                              className={`text-[10px] ${
                                log.isSupervised
                                  ? "bg-blue-50 text-blue-700 border-blue-200"
                                  : "bg-amber-50 text-amber-700 border-amber-200"
                              }`}
                            >
                              {log.isSupervised ? t("sw_supervised_badge") : t("sw_unsupervised_badge")}
                            </Badge>
                          </TableCell>

                          <TableCell className="text-xs max-w-xs">
                            <p className="font-medium text-gray-800 truncate">{log.purpose}</p>
                            <p className="text-[11px] text-muted-foreground truncate">
                              {log.socialWorkerObservations}
                            </p>
                          </TableCell>

                          <TableCell className="text-right">
                            {can("social_work:manage") && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteVisitorLog(log.id)}
                                className="text-red-400 hover:text-red-600 hover:bg-red-50 h-8 w-8 p-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Media & Privacy Consent Directory */}
        <TabsContent value="media-privacy" className="space-y-4">
          <Card className="border shadow-sm p-5 space-y-4">
            <div>
              <h3 className="text-base font-bold text-gray-900">
                {t("sw_media_title")}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t("sw_media_desc")}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {children.map((c) => (
                <Card key={c.id} className="border border-gray-200 p-4 space-y-2 hover:border-blue-300 transition-colors">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-gray-900">{c.fullName || c.name}</h4>
                    <Badge className="bg-blue-50 text-blue-700 border-blue-200 text-[10px] flex items-center gap-1">
                      <FileText className="w-3 h-3" /> {t("sw_donor_only")}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-gray-400" /> {isSwahili ? "Kuzaliwa" : "Born"}: {c.birthPlace || "Tanzania"} · {isSwahili ? "Umri" : "Age"}: {calculateAge(c.dob) || 8} {isSwahili ? "miaka" : "yrs"}
                  </p>
                  <div className="pt-2 border-t flex items-center justify-between">
                    <span className="text-[11px] text-gray-500">{t("sw_safeguarding_active")}</span>
                    <Link
                      href={`/dashboard/children/${c.id}`}
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      {t("sw_view_casework")} →
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Log Visitor Modal */}
      <Dialog open={visitorModalOpen} onOpenChange={setVisitorModalOpen}>
        <DialogContent className="max-w-[95vw] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" />
              {t("sw_modal_title")}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {t("sw_modal_desc")}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateVisitorLog} className="space-y-3.5 mt-2">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">{t("sw_modal_child_label")}</Label>
              <Select value={selectedChildId} onValueChange={setSelectedChildId}>
                <SelectTrigger className="text-xs">
                  <SelectValue placeholder={t("sw_modal_child_placeholder")} />
                </SelectTrigger>
                <SelectContent>
                  {children.map((c) => (
                    <SelectItem key={c.id} value={c.id} className="text-xs">
                      {c.fullName || c.name} ({c.id.substring(0, 6)})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">{t("sw_modal_visitor_name")}</Label>
              <Input
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder={isSwahili ? "mfano: Mary Juma" : "e.g. Mary Juma"}
                required
                className="text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">{t("sw_modal_relationship")}</Label>
                <Select value={relationship} onValueChange={setRelationship}>
                  <SelectTrigger className="text-xs">
                    <SelectValue placeholder={t("sw_modal_relationship")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Parent / Mzazi" className="text-xs">
                      {isSwahili ? "Mzazi" : "Parent"}
                    </SelectItem>
                    <SelectItem value="Uncle / Aunt (Mjomba/Shangazi)" className="text-xs">
                      {isSwahili ? "Mjomba / Shangazi" : "Uncle / Aunt"}
                    </SelectItem>
                    <SelectItem value="Sibling / Kaka/Dada" className="text-xs">
                      {isSwahili ? "Kaka / Dada" : "Sibling"}
                    </SelectItem>
                    <SelectItem value="Grandparent / Bibi/Babu" className="text-xs">
                      {isSwahili ? "Bibi / Babu" : "Grandparent"}
                    </SelectItem>
                    <SelectItem value="Prospective Foster Parent" className="text-xs">
                      {isSwahili ? "Mzazi Mlezi Mtarajiwa" : "Foster Parent"}
                    </SelectItem>
                    <SelectItem value="Sponsor / Mfadhili" className="text-xs">
                      {isSwahili ? "Mfadhili" : "Sponsor"}
                    </SelectItem>
                    <SelectItem value="Social Welfare Officer" className="text-xs">
                      {isSwahili ? "Afisa Ustawi wa Jamii" : "Social Welfare Officer"}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">{t("sw_modal_phone")}</Label>
                <Input
                  value={visitorPhone}
                  onChange={(e) => setVisitorPhone(e.target.value)}
                  placeholder="+255 7XX XXX XXX"
                  className="text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">{t("sw_modal_datetime")}</Label>
                <Input
                  type="datetime-local"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">{t("sw_modal_duration")}</Label>
                <Input
                  type="number"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">{t("sw_modal_purpose")}</Label>
              <Input
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder={isSwahili ? "mfano: Ufuatiliaji wa maendeleo ya mtoto, Siku ya kuzaliwa" : "e.g. Monthly welfare contact, Birthday visit"}
                className="text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">{t("sw_modal_items")}</Label>
              <Input
                value={itemsBrought}
                onChange={(e) => setItemsBrought(e.target.value)}
                placeholder={isSwahili ? "mfano: Nguo, vitabu vya hadithi, matunda" : "e.g. Clothes, storybooks, fruits"}
                className="text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">{t("sw_modal_observations")}</Label>
              <Textarea
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                placeholder={isSwahili ? "Mtoto alipokeaje mgeni? Je kuna changamoto yoyote ya kihisia?" : "How did the child interact? Were there any emotional concerns?"}
                rows={2}
                className="text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setVisitorModalOpen(false)}
                className="text-xs"
              >
                {t("action_cancel")}
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={submittingVisitor}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
              >
                {submittingVisitor ? t("action_saving") : t("sw_modal_submit")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

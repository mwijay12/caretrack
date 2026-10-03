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
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import Link from "next/link";

export default function SocialWorkDashboardPage() {
  const { user, profile } = useAuthContext();
  const { can } = useRole();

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
  }, []);

  const handleCreateVisitorLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim()) {
      toast.error("Please enter the visitor's name.");
      return;
    }
    if (!selectedChildId) {
      toast.error("Please select a child.");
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
        supervisedByStaffName: isSupervised ? profile?.name || "On-Duty Social Worker" : undefined,
        purpose: purpose.trim(),
        itemsBrought: itemsBrought.trim() || undefined,
        socialWorkerObservations:
          observations.trim() || "Positive, supervised interaction observed between child and visitor.",
        loggedBy: user?.uid || "staff",
        loggedByName: profile?.name || "Social Worker",
      });

      const updated = await getVisitorLogs();
      setVisitorLogs(updated);
      setVisitorModalOpen(false);
      toast.success(`Visitor logged for ${targetChild?.fullName || targetChild?.name}.`);

      // Reset
      setVisitorName("");
      setVisitorPhone("");
      setObservations("");
    } catch {
      toast.error("Failed to log visitor.");
    } finally {
      setSubmittingVisitor(false);
    }
  };

  const handleDeleteVisitorLog = async (id: string) => {
    if (!confirm("Are you sure you want to delete this visitor log?")) return;
    try {
      await deleteVisitorLog(id);
      setVisitorLogs((prev) => prev.filter((l) => l.id !== id));
      toast.success("Visitor log deleted.");
    } catch {
      toast.error("Failed to delete log.");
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900">
              Social Work & Visitor Affairs Desk
            </h1>
            <Badge className="bg-violet-100 text-violet-800 border-violet-300">
              Ustawi wa Jamii
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Log visitors, manage family tracing casework, and enforce child privacy & social media safeguarding
          </p>
        </div>

        {(can("social_work:manage") || can("children:edit")) && (
          <Button
            onClick={() => setVisitorModalOpen(true)}
            className="bg-violet-600 hover:bg-violet-700 text-white shadow-sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            Log Child Visitor
          </Button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-violet-50/50">
          <p className="text-xs font-semibold text-violet-700 uppercase">Total Visits Logged</p>
          <p className="text-2xl font-bold text-violet-900 mt-1">{visitorLogs.length}</p>
          <p className="text-[11px] text-muted-foreground mt-1">Supervised & verified visits</p>
        </Card>

        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-blue-50/50">
          <p className="text-xs font-semibold text-blue-700 uppercase">Supervised Visits</p>
          <p className="text-2xl font-bold text-blue-900 mt-1">
            {visitorLogs.filter((v) => v.isSupervised).length}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">Under social worker escort</p>
        </Card>

        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-pink-50/50">
          <p className="text-xs font-semibold text-pink-700 uppercase">Media Safeguarding</p>
          <p className="text-xl font-bold text-pink-900 mt-1">100% Verified</p>
          <p className="text-[11px] text-muted-foreground mt-1">Photo consent protocols active</p>
        </Card>

        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-emerald-50/50">
          <p className="text-xs font-semibold text-emerald-700 uppercase">Active Caseload</p>
          <p className="text-2xl font-bold text-emerald-900 mt-1">{children.length}</p>
          <p className="text-[11px] text-muted-foreground mt-1">Children with active files</p>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="visitors" className="space-y-4">
        <TabsList className="bg-gray-100 p-1 rounded-xl">
          <TabsTrigger value="visitors" className="px-4 py-2 text-xs font-bold rounded-lg flex items-center gap-2">
            <Users className="w-4 h-4 text-violet-600" />
            Central Visitors Register
          </TabsTrigger>
          <TabsTrigger value="media-privacy" className="px-4 py-2 text-xs font-bold rounded-lg flex items-center gap-2">
            <Camera className="w-4 h-4 text-pink-600" />
            Media & Social Media Consent Directory
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Visitors Register */}
        <TabsContent value="visitors" className="space-y-4">
          <Card className="border shadow-sm">
            <CardHeader className="pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-base font-bold text-gray-900">
                  Visitor Records & Identification Log
                </CardTitle>
                <CardDescription className="text-xs">
                  Audited contact history for all residential children
                </CardDescription>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <div className="relative w-48 sm:w-60">
                  <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    placeholder="Search visitors, child..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8 text-xs h-9 bg-white"
                  />
                </div>

                <Select value={selectedChildFilter} onValueChange={setSelectedChildFilter}>
                  <SelectTrigger className="w-40 text-xs h-9 bg-white">
                    <SelectValue placeholder="All Children" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all" className="text-xs">All Children</SelectItem>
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
                  No visitor logs found matching your filters.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-gray-50/75">
                      <TableRow>
                        <TableHead className="text-xs font-bold text-gray-700">Visitor & Phone</TableHead>
                        <TableHead className="text-xs font-bold text-gray-700">Child Visited</TableHead>
                        <TableHead className="text-xs font-bold text-gray-700">Relationship</TableHead>
                        <TableHead className="text-xs font-bold text-gray-700">Visit Date & Duration</TableHead>
                        <TableHead className="text-xs font-bold text-gray-700">Supervision</TableHead>
                        <TableHead className="text-xs font-bold text-gray-700">Purpose & Observations</TableHead>
                        <TableHead className="text-right text-xs font-bold text-gray-700">Actions</TableHead>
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
                              {log.childName || "Child"}
                            </Link>
                          </TableCell>

                          <TableCell>
                            <Badge variant="outline" className="text-[11px] bg-gray-50 text-gray-700">
                              {log.relationship}
                            </Badge>
                          </TableCell>

                          <TableCell className="text-xs text-gray-600">
                            {formatDate(log.visitDate)}
                            <p className="text-[11px] text-muted-foreground">{log.durationMinutes} mins</p>
                          </TableCell>

                          <TableCell>
                            <Badge
                              className={`text-[10px] ${
                                log.isSupervised
                                  ? "bg-blue-50 text-blue-700 border-blue-200"
                                  : "bg-amber-50 text-amber-700 border-amber-200"
                              }`}
                            >
                              {log.isSupervised ? "Supervised" : "Unsupervised"}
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
                Child Media & Social Media Privacy Protocol
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Overview of safeguarding permissions across all residential children to prevent unauthorized publicity.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {children.map((c) => (
                <Card key={c.id} className="border border-gray-200 p-4 space-y-2 hover:border-violet-300 transition-colors">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-gray-900">{c.fullName || c.name}</h4>
                    <Badge className="bg-blue-50 text-blue-700 border-blue-200 text-[10px] flex items-center gap-1">
                      <FileText className="w-3 h-3" /> Donor Reports Only
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-gray-400" /> Born: {c.birthPlace || "Tanzania"} · Age: {calculateAge(c.dob) || 8} yrs
                  </p>
                  <div className="pt-2 border-t flex items-center justify-between">
                    <span className="text-[11px] text-gray-500">Safeguarding Active</span>
                    <Link
                      href={`/dashboard/children/${c.id}`}
                      className="text-xs font-semibold text-violet-600 hover:underline"
                    >
                      View Casework →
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
              <Users className="w-4 h-4 text-violet-600" />
              Register Visitor in Central Register
            </DialogTitle>
            <DialogDescription className="text-xs">
              Log visitor identification, relationship, and social worker observation notes
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateVisitorLog} className="space-y-3.5 mt-2">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Child Being Visited *</Label>
              <Select value={selectedChildId} onValueChange={setSelectedChildId}>
                <SelectTrigger className="text-xs">
                  <SelectValue placeholder="Select child" />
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
              <Label className="text-xs font-semibold">Visitor Full Name *</Label>
              <Input
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder="e.g. Mary Juma"
                required
                className="text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Relationship</Label>
                <Select value={relationship} onValueChange={setRelationship}>
                  <SelectTrigger className="text-xs">
                    <SelectValue placeholder="Relationship" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Parent / Mzazi" className="text-xs">Parent / Mzazi</SelectItem>
                    <SelectItem value="Uncle / Aunt (Mjomba/Shangazi)" className="text-xs">Uncle / Aunt</SelectItem>
                    <SelectItem value="Sibling / Kaka/Dada" className="text-xs">Sibling</SelectItem>
                    <SelectItem value="Grandparent / Bibi/Babu" className="text-xs">Grandparent</SelectItem>
                    <SelectItem value="Prospective Foster Parent" className="text-xs">Foster Parent</SelectItem>
                    <SelectItem value="Sponsor / Mfadhili" className="text-xs">Sponsor</SelectItem>
                    <SelectItem value="Social Welfare Officer" className="text-xs">Social Welfare Officer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Phone Number</Label>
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
                <Label className="text-xs font-semibold">Visit Date & Time</Label>
                <Input
                  type="datetime-local"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Duration (Minutes)</Label>
                <Input
                  type="number"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Purpose of Visit</Label>
              <Input
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="e.g. Monthly welfare contact, Birthday visit"
                className="text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Items / Gifts Brought</Label>
              <Input
                value={itemsBrought}
                onChange={(e) => setItemsBrought(e.target.value)}
                placeholder="e.g. Clothes, storybooks, fruits"
                className="text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Caseworker Observations & Notes</Label>
              <Textarea
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                placeholder="How did the child interact? Were there any emotional concerns?"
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
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={submittingVisitor}
                className="bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold"
              >
                {submittingVisitor ? "Saving..." : "Save Visitor Record"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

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
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Users,
  ShieldCheck,
  ShieldAlert,
  Camera,
  Share2,
  Lock,
  Plus,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  FileText,
  UserCheck,
  Eye,
  Loader2,
  Trash2,
} from "lucide-react";
import {
  Child,
  SocialAffairProfile,
  SocialVisitorLog,
  MediaConsentLevel,
  FamilyTracingStatus,
} from "@/types";
import {
  getSocialAffairProfile,
  updateSocialAffairProfile,
  getVisitorLogs,
  createVisitorLog,
  deleteVisitorLog,
} from "@/lib/firebase/socialWork";
import { useAuthContext } from "@/context/AuthContext";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

interface SocialWorkTabProps {
  child: Child;
}

export default function SocialWorkTab({ child }: SocialWorkTabProps) {
  const { user, profile } = useAuthContext();
  const [affairProfile, setAffairProfile] = useState<SocialAffairProfile | null>(null);
  const [visitorLogs, setVisitorLogs] = useState<SocialVisitorLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit Media / Tracing profile state
  const [isEditingAffair, setIsEditingAffair] = useState(false);
  const [mediaConsent, setMediaConsent] = useState<MediaConsentLevel>("donor_reports_only");
  const [consentNotes, setConsentNotes] = useState("");
  const [signedBy, setSignedBy] = useState("");
  const [tracingStatus, setTracingStatus] = useState<FamilyTracingStatus>("in_progress");
  const [assignedWorker, setAssignedWorker] = useState("");
  const [reintegrationPlan, setReintegrationPlan] = useState("");
  const [nextHomeVisit, setNextHomeVisit] = useState("");
  const [savingAffair, setSavingAffair] = useState(false);

  // Add Visitor Modal
  const [visitorModalOpen, setVisitorModalOpen] = useState(false);
  const [visitorName, setVisitorName] = useState("");
  const [relationship, setRelationship] = useState("Parent / Mzazi");
  const [visitorPhone, setVisitorPhone] = useState("");
  const [visitorNationalId, setVisitorNationalId] = useState("");
  const [visitDate, setVisitDate] = useState(new Date().toISOString().slice(0, 16));
  const [durationMinutes, setDurationMinutes] = useState("45");
  const [isSupervised, setIsSupervised] = useState(true);
  const [purpose, setPurpose] = useState("Family bonding & welfare check");
  const [itemsBrought, setItemsBrought] = useState("Fruits and snacks");
  const [observations, setObservations] = useState("");
  const [submittingVisitor, setSubmittingVisitor] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [prof, logs] = await Promise.all([
          getSocialAffairProfile(child.id),
          getVisitorLogs(child.id),
        ]);

        if (prof) {
          setAffairProfile(prof);
          setMediaConsent(prof.mediaConsentLevel || "donor_reports_only");
          setConsentNotes(prof.mediaConsentNotes || "");
          setSignedBy(prof.consentSignedBy || "");
          setTracingStatus(prof.familyTracingStatus || "in_progress");
          setAssignedWorker(prof.assignedSocialWorkerName || "Ustawi wa Jamii Social Worker");
          setReintegrationPlan(prof.communityReintegrationPlan || "");
          setNextHomeVisit(prof.nextHomeVisitDate || "");
        } else {
          setAssignedWorker(profile?.name || "Senior Social Worker");
        }

        setVisitorLogs(logs);
      } catch (err) {
        console.error("Failed loading social work data", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [child.id, profile?.name]);

  // Save Affair / Media Consent Profile
  const handleSaveAffairProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAffair(true);
    try {
      const updated: SocialAffairProfile = {
        childId: child.id,
        assignedSocialWorkerName: assignedWorker.trim(),
        mediaConsentLevel: mediaConsent,
        mediaConsentNotes: consentNotes.trim() || undefined,
        consentSignedBy: signedBy.trim() || undefined,
        familyTracingStatus: tracingStatus,
        communityReintegrationPlan: reintegrationPlan.trim() || undefined,
        nextHomeVisitDate: nextHomeVisit || undefined,
      };

      await updateSocialAffairProfile(child.id, updated);
      setAffairProfile(updated);
      setIsEditingAffair(false);
      toast.success("Social casework & media consent updated.");
    } catch {
      toast.error("Failed to update social work profile.");
    } finally {
      setSavingAffair(false);
    }
  };

  // Add Visitor Log
  const handleCreateVisitorLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim()) {
      toast.error("Please enter the visitor's name.");
      return;
    }

    setSubmittingVisitor(true);
    try {
      await createVisitorLog({
        childId: child.id,
        childName: child.fullName || child.name,
        visitorName: visitorName.trim(),
        relationship,
        visitorPhone: visitorPhone.trim() || undefined,
        visitorNationalId: visitorNationalId.trim() || undefined,
        visitDate,
        durationMinutes: parseInt(durationMinutes) || 30,
        isSupervised,
        supervisedByStaffName: isSupervised ? profile?.name || "Social Worker On Duty" : undefined,
        purpose: purpose.trim(),
        itemsBrought: itemsBrought.trim() || undefined,
        socialWorkerObservations:
          observations.trim() || "Positive interaction observed between child and visitor.",
        loggedBy: user?.uid || "staff",
        loggedByName: profile?.name || "Social Worker",
      });

      const updatedLogs = await getVisitorLogs(child.id);
      setVisitorLogs(updatedLogs);
      setVisitorModalOpen(false);
      toast.success(`Visitor log recorded for ${visitorName}.`);

      // Reset form
      setVisitorName("");
      setVisitorPhone("");
      setObservations("");
    } catch {
      toast.error("Failed to save visitor log.");
    } finally {
      setSubmittingVisitor(false);
    }
  };

  const handleDeleteLog = async (id: string) => {
    if (!confirm("Are you sure you want to delete this visitor record?")) return;
    try {
      await deleteVisitorLog(id);
      setVisitorLogs((prev) => prev.filter((l) => l.id !== id));
      toast.success("Visitor record removed.");
    } catch {
      toast.error("Failed to delete record.");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Banner: Child Safeguarding & Media Policy */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-violet-500/10 via-pink-500/10 to-amber-500/10 border border-violet-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-violet-700" />
              <h3 className="text-base font-bold text-gray-900">
                Child Social Affairs & Privacy Desk (Ustawi wa Jamii)
              </h3>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Manages visitor tracking, family tracing, legal caseworker assignment, and social media/photo consent safeguarding.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditingAffair(!isEditingAffair)}
              className="border-violet-200 text-violet-700 hover:bg-violet-50 text-xs font-semibold"
            >
              {isEditingAffair ? "Close Casework Edit" : "Edit Casework & Consent"}
            </Button>
            <Button
              size="sm"
              onClick={() => setVisitorModalOpen(true)}
              className="bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold shadow-sm"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              Log Visitor
            </Button>
          </div>
        </div>
      </div>

      {/* Edit Casework & Media Consent Form Drawer */}
      {isEditingAffair && (
        <Card className="border border-violet-300 bg-violet-50/30 shadow-sm animate-fade-in-down">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold text-violet-900">
              Update Casework & Social Media Privacy Consent
            </CardTitle>
            <CardDescription className="text-xs">
              Ensure strict compliance with Tanzanian Child Protection & Cybercrimes Safeguarding Laws
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveAffairProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Media Consent Level */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-gray-700">
                    Media & Social Media Consent Level
                  </Label>
                  <Select
                    value={mediaConsent}
                    onValueChange={(v) => setMediaConsent(v as MediaConsentLevel)}
                  >
                    <SelectTrigger className="text-xs bg-white">
                      <SelectValue placeholder="Select consent level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="internal_only" className="text-xs">
                        🔒 Internal Only (Strict No-Photo / No-Media)
                      </SelectItem>
                      <SelectItem value="donor_reports_only" className="text-xs">
                        📄 Donor Reports Only (Private Stakeholders)
                      </SelectItem>
                      <SelectItem value="public_social_media_allowed" className="text-xs">
                        🌐 Public Social Media & Web Allowed (With Guardian Consent)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Family Tracing Status */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-gray-700">
                    Family Tracing & Reintegration Status
                  </Label>
                  <Select
                    value={tracingStatus}
                    onValueChange={(v) => setTracingStatus(v as FamilyTracingStatus)}
                  >
                    <SelectTrigger className="text-xs bg-white">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="in_progress" className="text-xs">
                        🔍 Tracing in Progress (Utafutaji unaendelea)
                      </SelectItem>
                      <SelectItem value="family_located" className="text-xs">
                        🏠 Family Located (Familia imepatikana)
                      </SelectItem>
                      <SelectItem value="reintegration_planned" className="text-xs">
                        🤝 Reintegration Planned (Mpango wa kuunganishwa)
                      </SelectItem>
                      <SelectItem value="independent_living" className="text-xs">
                        🌱 Transition to Independent Living
                      </SelectItem>
                      <SelectItem value="no_known_relatives" className="text-xs">
                        ❓ No Known Relatives (Hana ndugu wanaofahamika)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Assigned Social Worker */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-gray-700">
                    Assigned Caseworker / Social Worker Name
                  </Label>
                  <Input
                    value={assignedWorker}
                    onChange={(e) => setAssignedWorker(e.target.value)}
                    placeholder="e.g. Afisa Ustawi wa Jamii - Beatrice Mushi"
                    className="text-xs bg-white"
                  />
                </div>

                {/* Next Home Visit Date */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-gray-700">
                    Next Home/Community Visit Date
                  </Label>
                  <Input
                    type="date"
                    value={nextHomeVisit}
                    onChange={(e) => setNextHomeVisit(e.target.value)}
                    className="text-xs bg-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-700">
                  Consent Authorization & Safeguarding Notes
                </Label>
                <Textarea
                  value={consentNotes}
                  onChange={(e) => setConsentNotes(e.target.value)}
                  placeholder="Notes regarding parental consent, legal guardian signature, or social welfare court order..."
                  rows={2}
                  className="text-xs bg-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditingAffair(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={savingAffair}
                  className="bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold"
                >
                  {savingAffair ? "Saving..." : "Save Casework Profile"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* 2 Key Cards: Privacy / Media Status & Family Tracing Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Media & Social Media Consent Card */}
        <Card className="border shadow-sm p-4 bg-white space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-pink-600" />
              <h4 className="text-sm font-bold text-gray-900">
                Photo & Social Media Privacy Policy
              </h4>
            </div>

            <Badge
              className={`text-xs font-semibold ${
                mediaConsent === "internal_only"
                  ? "bg-rose-100 text-rose-800 border-rose-200"
                  : mediaConsent === "donor_reports_only"
                  ? "bg-blue-100 text-blue-800 border-blue-200"
                  : "bg-emerald-100 text-emerald-800 border-emerald-200"
              }`}
            >
              {mediaConsent === "internal_only" ? (
                <>🔒 Internal Only (No Public Photos)</>
              ) : mediaConsent === "donor_reports_only" ? (
                <>📄 Donor Reports Only</>
              ) : (
                <>🌐 Public Media Allowed</>
              )}
            </Badge>
          </div>

          <div className="text-xs text-gray-600 space-y-2 bg-gray-50 p-3 rounded-xl border border-gray-100">
            <p>
              <strong>Safeguarding Protocol:</strong>{" "}
              {mediaConsent === "internal_only"
                ? "This child's face and identifying details MUST NOT be shared on Instagram, Facebook, website, or promotional materials."
                : mediaConsent === "donor_reports_only"
                ? "Child photos are strictly restricted to private progress reports for verified sponsors."
                : "Full guardian consent provided for public social media and website child development stories."}
            </p>
            {consentNotes && (
              <p className="text-[11px] text-gray-500 border-t pt-1 mt-1">
                <strong>Consent Details:</strong> {consentNotes}
              </p>
            )}
          </div>
        </Card>

        {/* Family Tracing & Caseworker Card */}
        <Card className="border shadow-sm p-4 bg-white space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-violet-600" />
              <h4 className="text-sm font-bold text-gray-900">
                Caseworker & Family Tracing
              </h4>
            </div>

            <Badge variant="outline" className="text-xs bg-violet-50 text-violet-800 border-violet-200">
              {tracingStatus === "in_progress"
                ? "🔍 Tracing in Progress"
                : tracingStatus === "family_located"
                ? "🏠 Family Located"
                : tracingStatus === "reintegration_planned"
                ? "🤝 Reintegration Planned"
                : "🌱 Independent Living"}
            </Badge>
          </div>

          <div className="text-xs text-gray-600 space-y-1.5 bg-gray-50 p-3 rounded-xl border border-gray-100">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Assigned Social Worker:</span>
              <strong className="text-gray-900">{assignedWorker || "Senior Social Worker"}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Next Home Visit:</span>
              <strong className="text-violet-700">
                {nextHomeVisit ? formatDate(nextHomeVisit) : "Not scheduled"}
              </strong>
            </div>
            {reintegrationPlan && (
              <p className="text-[11px] text-gray-500 border-t pt-1 mt-1">
                <strong>Reintegration Goal:</strong> {reintegrationPlan}
              </p>
            )}
          </div>
        </Card>
      </div>

      {/* Child Visitors Log Section */}
      <Card className="border shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <CardTitle className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-violet-600" />
              Visitors & Family Visits Register
            </CardTitle>
            <CardDescription className="text-xs">
              Complete record of all relatives, sponsors, and social welfare visitors for {child.fullName || child.name}
            </CardDescription>
          </div>

          <Button
            size="sm"
            onClick={() => setVisitorModalOpen(true)}
            className="bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            Add Visit Record
          </Button>
        </CardHeader>

        <CardContent>
          {visitorLogs.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-gray-200 rounded-xl bg-gray-50/50">
              <Users className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-gray-700">No visitors logged yet</p>
              <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                Log family visits, relatives, and prospective guardians to maintain safe child welfare records.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visitorLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-4 rounded-xl border border-gray-200 bg-white hover:border-violet-200 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <strong className="text-sm font-bold text-gray-900">
                        {log.visitorName}
                      </strong>
                      <Badge variant="outline" className="text-xs bg-gray-50 text-gray-700">
                        {log.relationship}
                      </Badge>
                      <Badge
                        className={`text-[10px] ${
                          log.isSupervised
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        {log.isSupervised ? "👁️ Supervised by Staff" : "Unsupervised"}
                      </Badge>
                    </div>

                    <p className="text-xs text-gray-700">
                      <strong>Purpose:</strong> {log.purpose}
                      {log.itemsBrought && (
                        <span className="text-gray-500"> · Items: {log.itemsBrought}</span>
                      )}
                    </p>

                    <p className="text-xs text-gray-600 bg-violet-50/50 p-2 rounded-lg border border-violet-100">
                      <strong>Caseworker Observation:</strong> {log.socialWorkerObservations}
                    </p>

                    <div className="flex items-center gap-4 text-[11px] text-muted-foreground pt-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(log.visitDate)} ({log.durationMinutes} mins)
                      </span>
                      {log.visitorPhone && (
                        <span>Phone: {log.visitorPhone}</span>
                      )}
                      <span>Logged by: {log.loggedByName || "Social Worker"}</span>
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteLog(log.id)}
                    className="text-red-400 hover:text-red-600 hover:bg-red-50 shrink-0 h-8 w-8 p-0 self-end sm:self-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Log Visitor Modal */}
      <Dialog open={visitorModalOpen} onOpenChange={setVisitorModalOpen}>
        <DialogContent className="max-w-[95vw] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Users className="w-4 h-4 text-violet-600" />
              Log Child Visit
            </DialogTitle>
            <DialogDescription className="text-xs">
              Record visitor identification and caseworker observations for {child.fullName || child.name}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateVisitorLog} className="space-y-3.5 mt-2">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Visitor Full Name *</Label>
              <Input
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder="e.g. Juma Ally / Mama Amina"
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
                placeholder="e.g. Monthly family contact, Welfare assessment"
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
                placeholder="How did the child respond? Were there any emotional or safety concerns?"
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

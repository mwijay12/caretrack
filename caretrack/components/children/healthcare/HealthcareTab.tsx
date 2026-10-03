"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
  Heart,
  Plus,
  Calendar,
  Activity,
  AlertCircle,
  Pill,
  Clock,
  CheckCircle2,
  Stethoscope,
  ShieldAlert,
  Loader2,
  FileText,
  User,
  Trash2,
  Building2,
  AlertTriangle,
} from "lucide-react";
import { Child, MedicalRecord, HealthProfile, PrescriptionItem } from "@/types";
import {
  getMedicalRecords,
  createMedicalRecord,
  deleteMedicalRecord,
  getChildHealthProfile,
  updateChildHealthProfile,
} from "@/lib/firebase/healthcare";
import { useAuthContext } from "@/context/AuthContext";
import { useRole } from "@/hooks/useRole";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";

interface HealthcareTabProps {
  child: Child;
}

export default function HealthcareTab({ child }: HealthcareTabProps) {
  const { user, profile: userProfile } = useAuthContext();
  const { can } = useRole();

  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [healthProfile, setHealthProfile] = useState<HealthProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Dialog states
  const [visitDialogOpen, setVisitDialogOpen] = useState(false);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Visit form state
  const [visitDate, setVisitDate] = useState(new Date().toISOString().split("T")[0]);
  const [facilityName, setFacilityName] = useState("CareTrack Resident Clinic");
  const [attendingDoctor, setAttendingDoctor] = useState("");
  const [reason, setReason] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [temperature, setTemperature] = useState("");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [bloodPressure, setBloodPressure] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [visitStatus, setVisitStatus] = useState<"ongoing" | "recovered" | "scheduled_followup">("recovered");
  const [visitNotes, setVisitNotes] = useState("");

  // Prescriptions state
  const [medName, setMedName] = useState("");
  const [medDosage, setMedDosage] = useState("");
  const [medDuration, setMedDuration] = useState("");
  const [prescriptions, setPrescriptions] = useState<PrescriptionItem[]>([]);

  // Health profile form state
  const [bloodGroup, setBloodGroup] = useState("");
  const [allergiesStr, setAllergiesStr] = useState("");
  const [conditionsStr, setConditionsStr] = useState("");
  const [insuranceNumber, setInsuranceNumber] = useState("");
  const [primaryFacility, setPrimaryFacility] = useState("");

  const loadHealthData = async () => {
    setLoading(true);
    try {
      const [recs, prof] = await Promise.all([
        getMedicalRecords(child.id),
        getChildHealthProfile(child.id),
      ]);
      setRecords(recs);
      setHealthProfile(prof);
      if (prof) {
        setBloodGroup(prof.bloodGroup || "");
        setAllergiesStr(prof.allergies?.join(", ") || "");
        setConditionsStr(prof.chronicConditions?.join(", ") || "");
        setInsuranceNumber(prof.insuranceNumber || "");
        setPrimaryFacility(prof.primaryFacility || "");
      }
    } catch {
      toast.error("Failed to load health records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHealthData();
  }, [child.id]);

  const handleAddPrescription = () => {
    if (!medName.trim()) return;
    setPrescriptions([
      ...prescriptions,
      {
        medication: medName.trim(),
        dosage: medDosage.trim() || "As directed",
        duration: medDuration.trim() || "5 days",
      },
    ]);
    setMedName("");
    setMedDosage("");
    setMedDuration("");
  };

  const handleLogVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!facilityName.trim() || !reason.trim()) {
      toast.error("Please provide healthcare facility and reason for visit.");
      return;
    }

    setSubmitting(true);
    try {
      await createMedicalRecord({
        childId: child.id,
        childName: child.name,
        visitDate,
        facilityName: facilityName.trim(),
        attendingDoctor: attendingDoctor.trim() || undefined,
        reason: reason.trim(),
        diagnosis: diagnosis.trim() || undefined,
        temperature: temperature ? parseFloat(temperature) : undefined,
        weight: weight ? parseFloat(weight) : undefined,
        height: height ? parseFloat(height) : undefined,
        bloodPressure: bloodPressure.trim() || undefined,
        prescriptions,
        followUpDate: followUpDate || undefined,
        status: visitStatus,
        notes: visitNotes.trim() || undefined,
        createdBy: user?.uid || "system",
        createdByName: userProfile?.name || "Healthcare Officer",
      });

      toast.success("Medical visit recorded successfully!");
      setVisitDialogOpen(false);
      // Reset form
      setReason("");
      setDiagnosis("");
      setTemperature("");
      setWeight("");
      setHeight("");
      setBloodPressure("");
      setPrescriptions([]);
      setVisitNotes("");
      loadHealthData();
    } catch {
      toast.error("Failed to log medical visit.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveHealthProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const allergies = allergiesStr
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const conditions = conditionsStr
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      await updateChildHealthProfile(child.id, {
        bloodGroup: bloodGroup.trim(),
        allergies,
        chronicConditions: conditions,
        insuranceNumber: insuranceNumber.trim(),
        primaryFacility: primaryFacility.trim(),
      });

      toast.success("Child medical profile updated.");
      setProfileDialogOpen(false);
      loadHealthData();
    } catch {
      toast.error("Failed to update medical profile.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRecord = async (recordId: string) => {
    if (!confirm("Are you sure you want to delete this medical record?")) return;
    try {
      await deleteMedicalRecord(recordId);
      setRecords((prev) => prev.filter((r) => r.id !== recordId));
      toast.success("Medical record removed.");
    } catch {
      toast.error("Failed to delete record.");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-rose-500/10 via-emerald-500/10 to-teal-500/10 border border-rose-200/70 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-rose-600 text-white flex items-center justify-center shadow-md shrink-0">
            <Heart className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-bold text-gray-900">
                Child Healthcare & Medical Records
              </h2>
              <Badge className="bg-rose-100 text-rose-800 border-rose-300 text-xs">
                Afya na Matibabu
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Medical profile, clinic visits, prescriptions, and vital statistics for {child.name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {(can("healthcare:edit") || can("children:edit")) && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setProfileDialogOpen(true)}
                className="border-rose-200 text-rose-700 hover:bg-rose-50"
              >
                <Stethoscope className="w-4 h-4 mr-1.5" />
                Edit Medical Profile
              </Button>
              <Button
                size="sm"
                onClick={() => setVisitDialogOpen(true)}
                className="bg-rose-600 hover:bg-rose-700 text-white shadow-sm"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                Log Clinic Visit
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Top Grid: Vitals & Medical Profile Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Blood Group & Vitals */}
        <Card className="border shadow-sm bg-gradient-to-br from-white to-rose-50/30">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-rose-800 flex items-center gap-2">
              <Activity className="w-4 h-4 text-rose-600" />
              Blood Group & Vitals
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-2.5 bg-white rounded-xl border">
              <span className="text-xs text-muted-foreground">Blood Type:</span>
              <Badge className="bg-rose-100 text-rose-900 border-rose-300 font-bold text-sm">
                {healthProfile?.bloodGroup || "Not Set"}
              </Badge>
            </div>
            <div className="flex items-center justify-between p-2.5 bg-white rounded-xl border text-xs">
              <span className="text-muted-foreground">Health Insurance (NHIF):</span>
              <span className="font-semibold text-gray-800">
                {healthProfile?.insuranceNumber || "Active Center NHIF"}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Allergies Alert Card */}
        <Card className="border shadow-sm bg-gradient-to-br from-white to-amber-50/30">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-amber-800 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              Allergies & Dietary Restrictions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {healthProfile?.allergies && healthProfile.allergies.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {healthProfile.allergies.map((allergy, idx) => (
                  <Badge key={idx} variant="outline" className="bg-amber-50 text-amber-900 border-amber-300 text-xs flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3 text-amber-600" /> {allergy}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-600 italic pt-1">
                {child.healthNotes || "No known severe allergies reported."}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Chronic Conditions & Clinic */}
        <Card className="border shadow-sm bg-gradient-to-br from-white to-teal-50/30">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-teal-800 flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-teal-600" />
              Primary Clinic & Care
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-xs font-semibold text-gray-900">
              {healthProfile?.primaryFacility || "Amana Regional Referral Hospital / Resident Clinic"}
            </p>
            {healthProfile?.chronicConditions && healthProfile.chronicConditions.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1">
                {healthProfile.chronicConditions.map((cond, idx) => (
                  <Badge key={idx} className="bg-teal-50 text-teal-900 border-teal-200 text-xs">
                    {cond}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Medical Visits History Timeline */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-rose-600" />
            Clinic Visits & Medical Examination Logs ({records.length})
          </h3>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-rose-600" />
          </div>
        ) : records.length === 0 ? (
          <Card className="p-10 text-center border-dashed rounded-2xl space-y-2">
            <Heart className="w-10 h-10 text-rose-300 mx-auto" />
            <h4 className="text-sm font-bold text-gray-800">No Clinic Visits Logged Yet</h4>
            <p className="text-xs text-muted-foreground">
              Log periodic health checkups, hospital treatments, or doctor visits for {child.name}.
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {records.map((record) => (
              <Card key={record.id} className="border shadow-sm">
                <CardHeader className="pb-3 border-b bg-gray-50/50">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <CardTitle className="text-sm sm:text-base font-bold text-gray-900">
                          {record.reason}
                        </CardTitle>
                        <Badge
                          variant="outline"
                          className={`text-[10px] uppercase font-semibold ${
                            record.status === "recovered"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}
                        >
                          {record.status === "recovered" ? "Recovered" : "Follow-up Scheduled"}
                        </Badge>
                      </div>
                      <CardDescription className="text-xs text-muted-foreground mt-1 flex items-center gap-3 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-gray-400" />
                          {record.facilityName}
                        </span>
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-gray-400" />
                          {formatDate(record.visitDate)}
                        </span>
                        {record.attendingDoctor && (
                          <>
                            <span>·</span>
                            <span className="flex items-center gap-1">
                              <User className="w-3 h-3 text-gray-400" />
                              {record.attendingDoctor}
                            </span>
                          </>
                        )}
                      </CardDescription>
                    </div>

                    {can("healthcare:edit") && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteRecord(record.id)}
                        className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="p-5 space-y-4">
                  {/* Diagnosis & Vitals Bar */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-gray-50 rounded-xl border text-xs">
                    <div>
                      <span className="text-muted-foreground">Temperature:</span>
                      <p className="font-bold text-gray-900">{record.temperature ? `${record.temperature}°C` : "—"}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Weight:</span>
                      <p className="font-bold text-gray-900">{record.weight ? `${record.weight} kg` : "—"}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Height:</span>
                      <p className="font-bold text-gray-900">{record.height ? `${record.height} cm` : "—"}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Blood Pressure:</span>
                      <p className="font-bold text-gray-900">{record.bloodPressure || "—"}</p>
                    </div>
                  </div>

                  {record.diagnosis && (
                    <div className="text-xs sm:text-sm text-gray-800">
                      <strong>Clinical Diagnosis:</strong> {record.diagnosis}
                    </div>
                  )}

                  {/* Prescriptions */}
                  {record.prescriptions && record.prescriptions.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t">
                      <p className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                        <Pill className="w-3.5 h-3.5 text-rose-500" /> Prescribed Medications:
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {record.prescriptions.map((p, idx) => (
                          <div key={idx} className="p-2 rounded-lg bg-rose-50/50 border border-rose-100 text-xs">
                            <p className="font-bold text-gray-900">{p.medication}</p>
                            <p className="text-muted-foreground">
                              {p.dosage} · Duration: {p.duration || "N/A"}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {record.followUpDate && (
                    <div className="flex items-center gap-2 text-xs text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Next Follow-up Scheduled: <strong>{formatDate(record.followUpDate)}</strong></span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Log Clinic Visit Modal */}
      <Dialog open={visitDialogOpen} onOpenChange={setVisitDialogOpen}>
        <DialogContent className="max-w-[95vw] sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-rose-600" />
              Log Clinic Visit for {child.name}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Record medical findings, diagnosis, vitals, and prescribed medications.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleLogVisit} className="space-y-4 mt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-700">
                  Visit Date <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="date"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  required
                  className="h-10"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-700">
                  Healthcare Facility / Hospital <span className="text-red-500">*</span>
                </Label>
                <Input
                  placeholder="e.g. Amana Hospital / CareTrack Clinic"
                  value={facilityName}
                  onChange={(e) => setFacilityName(e.target.value)}
                  required
                  className="h-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-700">Attending Doctor / Clinical Officer</Label>
                <Input
                  placeholder="e.g. Dr. Grace Mrema"
                  value={attendingDoctor}
                  onChange={(e) => setAttendingDoctor(e.target.value)}
                  className="h-10"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-700">
                  Reason for Visit <span className="text-red-500">*</span>
                </Label>
                <Input
                  placeholder="e.g. Fever check, Routine dental, Asthma review"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  required
                  className="h-10"
                />
              </div>
            </div>

            {/* Vitals */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-gray-50 rounded-xl border">
              <div className="space-y-1">
                <Label className="text-[11px] font-semibold text-gray-600">Temp (°C)</Label>
                <Input
                  type="number"
                  step="0.1"
                  placeholder="36.8"
                  value={temperature}
                  onChange={(e) => setTemperature(e.target.value)}
                  className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[11px] font-semibold text-gray-600">Weight (kg)</Label>
                <Input
                  type="number"
                  step="0.5"
                  placeholder="32.0"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[11px] font-semibold text-gray-600">Height (cm)</Label>
                <Input
                  type="number"
                  placeholder="135"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[11px] font-semibold text-gray-600">BP (mmHg)</Label>
                <Input
                  placeholder="110/70"
                  value={bloodPressure}
                  onChange={(e) => setBloodPressure(e.target.value)}
                  className="h-8 text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">Diagnosis & Clinical Findings</Label>
              <Textarea
                placeholder="Doctor's diagnosis and medical examination notes..."
                rows={2}
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                className="resize-none text-xs"
              />
            </div>

            {/* Prescriptions */}
            <div className="space-y-2 pt-2 border-t">
              <Label className="text-xs font-semibold text-gray-700">Prescriptions</Label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <Input
                  placeholder="Medicine name"
                  value={medName}
                  onChange={(e) => setMedName(e.target.value)}
                  className="h-9 text-xs"
                />
                <Input
                  placeholder="Dosage (e.g. 5ml 2x daily)"
                  value={medDosage}
                  onChange={(e) => setMedDosage(e.target.value)}
                  className="h-9 text-xs"
                />
                <div className="flex gap-2">
                  <Input
                    placeholder="Duration (e.g. 7 days)"
                    value={medDuration}
                    onChange={(e) => setMedDuration(e.target.value)}
                    className="h-9 text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddPrescription}
                    className="h-9 shrink-0 text-xs"
                  >
                    Add
                  </Button>
                </div>
              </div>

              {prescriptions.length > 0 && (
                <div className="space-y-1 mt-1">
                  {prescriptions.map((p, idx) => (
                    <div key={idx} className="flex justify-between p-2 rounded bg-rose-50 border text-xs">
                      <span><strong>{p.medication}</strong> - {p.dosage} ({p.duration})</span>
                      <button
                        type="button"
                        onClick={() => setPrescriptions(prescriptions.filter((_, i) => i !== idx))}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-700">Follow-up Date</Label>
                <Input
                  type="date"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-700">Recovery Status</Label>
                <select
                  value={visitStatus}
                  onChange={(e) => setVisitStatus(e.target.value as any)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-xs"
                >
                  <option value="recovered">Recovered / Treatment Complete</option>
                  <option value="scheduled_followup">Scheduled Follow-up</option>
                  <option value="ongoing">Ongoing Treatment</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setVisitDialogOpen(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={submitting}
                className="bg-rose-600 hover:bg-rose-700 text-white min-w-[130px]"
              >
                {submitting ? "Saving..." : "Save Record"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Health Profile Modal */}
      <Dialog open={profileDialogOpen} onOpenChange={setProfileDialogOpen}>
        <DialogContent className="max-w-[95vw] sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-rose-600" />
              Edit Medical Profile for {child.name}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSaveHealthProfile} className="space-y-4 mt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-700">Blood Group</Label>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Select Blood Type</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-700">NHIF / Insurance Card No.</Label>
                <Input
                  placeholder="e.g. NHIF-TZ-123456"
                  value={insuranceNumber}
                  onChange={(e) => setInsuranceNumber(e.target.value)}
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">
                Known Allergies (comma separated)
              </Label>
              <Input
                placeholder="e.g. Peanuts, Penicillin, Cold weather"
                value={allergiesStr}
                onChange={(e) => setAllergiesStr(e.target.value)}
                className="h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">
                Chronic Conditions (comma separated)
              </Label>
              <Input
                placeholder="e.g. Asthma, Sickle cell trait, Eczema"
                value={conditionsStr}
                onChange={(e) => setConditionsStr(e.target.value)}
                className="h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">Primary Hospital / Clinic</Label>
              <Input
                placeholder="e.g. Amana Hospital / Mwananyamala Hospital"
                value={primaryFacility}
                onChange={(e) => setPrimaryFacility(e.target.value)}
                className="h-10"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setProfileDialogOpen(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={submitting}
                className="bg-rose-600 hover:bg-rose-700 text-white min-w-[130px]"
              >
                {submitting ? "Saving..." : "Save Profile"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

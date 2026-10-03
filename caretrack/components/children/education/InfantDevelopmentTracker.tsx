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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Baby,
  Sparkles,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  Heart,
  Smile,
  Loader2,
  Calendar,
  Utensils,
  Moon,
} from "lucide-react";
import {
  Child,
  InfantDevelopmentProfile,
  ECDMilestone,
  MilestoneStatus,
  ECDAgeGroup,
} from "@/types";
import {
  getInfantProfile,
  updateInfantProfile,
  DEFAULT_INFANT_MILESTONES,
} from "@/lib/firebase/socialWork";
import { calculateAge } from "@/lib/firebase/children";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

interface InfantDevelopmentTrackerProps {
  child: Child;
}

export default function InfantDevelopmentTracker({ child }: InfantDevelopmentTrackerProps) {
  const [profile, setProfile] = useState<InfantDevelopmentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingHabits, setEditingHabits] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form states
  const [ageGroup, setAgeGroup] = useState<ECDAgeGroup>("infant_0_12m");
  const [weaningStatus, setWeaningStatus] = useState("Introduced enriched soft foods & porridge");
  const [sleepRoutine, setSleepRoutine] = useState("2 daily naps (10:00 AM & 2:00 PM), sleeps 9 hrs at night");
  const [pottyStatus, setPottyStatus] = useState<"not_started" | "in_progress" | "fully_trained">("in_progress");
  const [caregiverNotes, setCaregiverNotes] = useState("");
  const [milestones, setMilestones] = useState<ECDMilestone[]>([]);

  const childAge = calculateAge(child.dob);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await getInfantProfile(child.id);
        if (data) {
          setProfile(data);
          setAgeGroup(data.ageGroup || (childAge <= 1 ? "infant_0_12m" : childAge <= 3 ? "toddler_1_3y" : "pre_unit_3_6y"));
          setWeaningStatus(data.weaningStatus || "Introduced enriched soft foods & porridge");
          setSleepRoutine(data.sleepRoutine || "2 daily naps, sleeps through the night");
          setPottyStatus(data.pottyTrainingStatus || "not_started");
          setCaregiverNotes(data.caregiverNotes || "");
          setMilestones(data.milestones || []);
        } else {
          // Initialize with default milestones
          const initMilestones: ECDMilestone[] = DEFAULT_INFANT_MILESTONES.map((m, idx) => ({
            id: `m_${Date.now()}_${idx}`,
            ...m,
          }));
          setMilestones(initMilestones);
          setAgeGroup(childAge <= 1 ? "infant_0_12m" : childAge <= 3 ? "toddler_1_3y" : "pre_unit_3_6y");
        }
      } catch (err) {
        console.error("Failed loading infant profile", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [child.id, childAge]);

  const handleSaveHabits = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated: InfantDevelopmentProfile = {
        childId: child.id,
        ageGroup,
        weaningStatus: weaningStatus.trim(),
        sleepRoutine: sleepRoutine.trim(),
        pottyTrainingStatus: pottyStatus,
        caregiverNotes: caregiverNotes.trim() || "",
        milestones,
      };

      await updateInfantProfile(child.id, updated);
      setProfile(updated);
      setEditingHabits(false);
      toast.success("Early development habits saved.");
    } catch {
      toast.error("Failed to update habits.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleMilestone = async (mId: string, nextStatus: MilestoneStatus) => {
    const updated = milestones.map((m) =>
      m.id === mId
        ? {
            ...m,
            status: nextStatus,
            observedDate: nextStatus === "achieved" ? new Date().toISOString() : m.observedDate,
          }
        : m
    );
    setMilestones(updated);

    try {
      await updateInfantProfile(child.id, {
        childId: child.id,
        ageGroup,
        weaningStatus,
        sleepRoutine,
        pottyTrainingStatus: pottyStatus,
        milestones: updated,
      });
      toast.success("Milestone status updated.");
    } catch {
      toast.error("Failed to save milestone.");
    }
  };

  const achievedCount = milestones.filter((m) => m.status === "achieved").length;
  const inProgressCount = milestones.filter((m) => m.status === "in_progress").length;

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <Loader2 className="w-6 h-6 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-rose-500/10 to-teal-500/15 border border-amber-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700">
              <Baby className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-gray-900">
                  Early Childhood & Infant Development (Watoto Wachanga)
                </h3>
                <Badge className="bg-amber-100 text-amber-900 border-amber-300 text-xs">
                  {childAge <= 1 ? "Infant (0-12m)" : childAge <= 3 ? "Toddler (1-3 yrs)" : "Chekechea / Pre-Unit (3-6 yrs)"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Tracks infant nutrition/weaning, sleeping habits, potty milestones, speech stimulation, and sensory motor progression.
              </p>
            </div>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={() => setEditingHabits(!editingHabits)}
            className="border-amber-300 text-amber-800 hover:bg-amber-50 text-xs font-semibold"
          >
            {editingHabits ? "Close Edit" : "Edit Daily Routines"}
          </Button>
        </div>
      </div>

      {/* Routine Edit Form */}
      {editingHabits && (
        <Card className="border border-amber-300 bg-amber-50/40 animate-fade-in-down">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold text-amber-900">
              Update Infant Daily Care, Weaning & Sleep Routine
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveHabits} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Developmental Age Stage</Label>
                  <Select value={ageGroup} onValueChange={(v) => setAgeGroup(v as ECDAgeGroup)}>
                    <SelectTrigger className="text-xs bg-white">
                      <SelectValue placeholder="Age stage" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="infant_0_12m" className="text-xs">Infant (0 - 12 Months / Mchanga)</SelectItem>
                      <SelectItem value="toddler_1_3y" className="text-xs">Toddler (1 - 3 Years / Kuanza Kutembea)</SelectItem>
                      <SelectItem value="pre_unit_3_6y" className="text-xs">Chekechea / Nursery (3 - 6 Years)</SelectItem>
                      <SelectItem value="school_age" className="text-xs">Primary School Age (7+ Years)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Potty Training Status</Label>
                  <Select value={pottyStatus} onValueChange={(v) => setPottyStatus(v as any)}>
                    <SelectTrigger className="text-xs bg-white">
                      <SelectValue placeholder="Potty status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="not_started" className="text-xs">Diapers Only (Bado Hajaanza)</SelectItem>
                      <SelectItem value="in_progress" className="text-xs">In Progress (Anafundishwa Potty)</SelectItem>
                      <SelectItem value="fully_trained" className="text-xs">Fully Potty Trained (Amehitimu)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Weaning & Nutrition Details (Chakula)</Label>
                  <Input
                    value={weaningStatus}
                    onChange={(e) => setWeaningStatus(e.target.value)}
                    placeholder="e.g. Uji wa lishe, ndizi mbivu, maziwa ya formula"
                    className="text-xs bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Sleep & Nap Schedule</Label>
                  <Input
                    value={sleepRoutine}
                    onChange={(e) => setSleepRoutine(e.target.value)}
                    placeholder="e.g. 2 naps daily, 9 hrs uninterrupted sleep"
                    className="text-xs bg-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Caregiver Observations & Special Needs</Label>
                <Textarea
                  value={caregiverNotes}
                  onChange={(e) => setCaregiverNotes(e.target.value)}
                  placeholder="Notes on teething, favorite bedtime stories, sensory toys..."
                  rows={2}
                  className="text-xs bg-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingHabits(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={saving}
                  className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold"
                >
                  {saving ? "Saving..." : "Save Infant Routines"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Routine Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Weaning / Feeding */}
        <Card className="border shadow-sm p-4 bg-white space-y-2">
          <div className="flex items-center gap-2 text-amber-700">
            <Utensils className="w-4 h-4" />
            <h4 className="text-xs font-bold uppercase">Nutrition & Weaning</h4>
          </div>
          <p className="text-xs text-gray-800 font-medium">{weaningStatus}</p>
          <p className="text-[11px] text-muted-foreground">Enriched soft diet & feeding timetable</p>
        </Card>

        {/* Sleep & Rest */}
        <Card className="border shadow-sm p-4 bg-white space-y-2">
          <div className="flex items-center gap-2 text-indigo-700">
            <Moon className="w-4 h-4" />
            <h4 className="text-xs font-bold uppercase">Sleep & Nap Schedule</h4>
          </div>
          <p className="text-xs text-gray-800 font-medium">{sleepRoutine}</p>
          <p className="text-[11px] text-muted-foreground">Rest and recovery monitoring</p>
        </Card>

        {/* Potty & Hygiene */}
        <Card className="border shadow-sm p-4 bg-white space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-emerald-700">
              <Smile className="w-4 h-4" />
              <h4 className="text-xs font-bold uppercase">Potty & Hygiene</h4>
            </div>
            <Badge
              variant="outline"
              className={`text-[10px] ${
                pottyStatus === "fully_trained"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : pottyStatus === "in_progress"
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : "bg-gray-50 text-gray-700"
              }`}
            >
              {pottyStatus === "fully_trained"
                ? "Fully Trained"
                : pottyStatus === "in_progress"
                ? "In Progress"
                : "Diapers"}
            </Badge>
          </div>
          <p className="text-xs text-gray-800 font-medium">
            {pottyStatus === "fully_trained"
              ? "Independent bathroom habits achieved"
              : pottyStatus === "in_progress"
              ? "Daytime potty prompts & caregiver training"
              : "Wearing diapers, prompt changing routine"}
          </p>
          <p className="text-[11px] text-muted-foreground">Self-care development</p>
        </Card>
      </div>

      {/* Development Milestones Checklist */}
      <Card className="border shadow-sm">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-600" />
              Early Years Milestones Checklist (Vigezo vya Makuzi)
            </CardTitle>
            <CardDescription className="text-xs">
              {achievedCount} of {milestones.length} milestones achieved · {inProgressCount} currently in progress
            </CardDescription>
          </div>

          <Badge className="bg-amber-100 text-amber-900 border-amber-300">
            {Math.round((achievedCount / (milestones.length || 1)) * 100)}% Milestone Score
          </Badge>
        </CardHeader>

        <CardContent>
          <div className="divide-y divide-gray-100">
            {milestones.map((m) => (
              <div key={m.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <strong className="text-xs sm:text-sm font-semibold text-gray-900">
                      {m.title}
                    </strong>
                    <Badge variant="outline" className="text-[10px] text-gray-600 capitalize">
                      {m.category.replace("_", " ")}
                    </Badge>
                  </div>
                  {m.swahiliTitle && (
                    <p className="text-xs text-amber-900 font-medium">
                      <span className="font-semibold text-gray-500 mr-1 text-[11px]">(SW)</span>
                      {m.swahiliTitle}
                    </p>
                  )}
                  {m.notes && (
                    <p className="text-[11px] text-muted-foreground">{m.notes}</p>
                  )}
                  {m.observedDate && (
                    <p className="text-[10px] text-emerald-700">
                      Achieved on {formatDate(m.observedDate)}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                  <Button
                    size="sm"
                    variant={m.status === "achieved" ? "default" : "outline"}
                    onClick={() => handleToggleMilestone(m.id, "achieved")}
                    className={`h-7 px-2 text-[11px] font-semibold ${
                      m.status === "achieved"
                        ? "bg-emerald-600 text-white hover:bg-emerald-700"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3 mr-1" /> Achieved
                  </Button>

                  <Button
                    size="sm"
                    variant={m.status === "in_progress" ? "default" : "outline"}
                    onClick={() => handleToggleMilestone(m.id, "in_progress")}
                    className={`h-7 px-2 text-[11px] font-semibold ${
                      m.status === "in_progress"
                        ? "bg-amber-500 text-white hover:bg-amber-600"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <Clock className="w-3 h-3 mr-1" /> In Progress
                  </Button>

                  <Button
                    size="sm"
                    variant={m.status === "needs_attention" ? "default" : "outline"}
                    onClick={() => handleToggleMilestone(m.id, "needs_attention")}
                    className={`h-7 px-2 text-[11px] font-semibold ${
                      m.status === "needs_attention"
                        ? "bg-rose-500 text-white hover:bg-rose-600"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <AlertCircle className="w-3 h-3 mr-1" /> Attention
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

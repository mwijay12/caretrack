"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Target,
  Plus,
  Calendar,
  GraduationCap,
  Heart,
  Smile,
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileCheck,
  UserCheck,
  Loader2,
  Trash2,
} from "lucide-react";
import { Child, CarePlan, CarePlanStatus, CarePlanIntervention } from "@/types";
import {
  getCarePlansByChildId,
  createCarePlan,
  updateCarePlan,
  deleteCarePlan,
} from "@/lib/firebase/carePlans";
import { useAuthContext } from "@/context/AuthContext";
import { useRole } from "@/hooks/useRole";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";

interface CarePlanTabProps {
  child: Child;
}

const statusBadgeStyles: Record<CarePlanStatus, { label: string; class: string; icon: typeof CheckCircle2 }> = {
  active: { label: "Active Plan", class: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: CheckCircle2 },
  in_review: { label: "Under Review", class: "bg-amber-50 text-amber-700 border-amber-200", icon: Clock },
  completed: { label: "Goal Achieved", class: "bg-blue-50 text-blue-700 border-blue-200", icon: FileCheck },
  needs_revision: { label: "Needs Revision", class: "bg-rose-50 text-rose-700 border-rose-200", icon: AlertTriangle },
};

export default function CarePlanTab({ child }: CarePlanTabProps) {
  const { user, profile } = useAuthContext();
  const { can } = useRole();

  const [carePlans, setCarePlans] = useState<CarePlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form states for new care plan
  const [title, setTitle] = useState("");
  const [educationLevel, setEducationLevel] = useState(child.educationLevel || "");
  const [educationGoals, setEducationGoals] = useState("");
  const [healthGoals, setHealthGoals] = useState("");
  const [emotionalGoals, setEmotionalGoals] = useState("");
  const [lifeSkillsGoals, setLifeSkillsGoals] = useState("");
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [targetDate, setTargetDate] = useState(
    new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [reviewDate, setReviewDate] = useState(
    new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [interventionTitle, setInterventionTitle] = useState("");
  const [interventions, setInterventions] = useState<CarePlanIntervention[]>([]);

  const loadPlans = async () => {
    setLoading(true);
    try {
      const plans = await getCarePlansByChildId(child.id);
      setCarePlans(plans);
    } catch {
      toast.error("Failed to load care plans.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlans();
  }, [child.id]);

  const handleAddIntervention = () => {
    if (!interventionTitle.trim()) return;
    const newInt: CarePlanIntervention = {
      id: "int-" + Date.now(),
      title: interventionTitle.trim(),
      status: "pending",
      targetDate: reviewDate,
      assignedTo: profile?.name || "Caseworker",
    };
    setInterventions([...interventions, newInt]);
    setInterventionTitle("");
  };

  const handleRemoveIntervention = (id: string) => {
    setInterventions(interventions.filter((i) => i.id !== id));
  };

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !educationGoals.trim()) {
      toast.error("Please provide plan title and education goals.");
      return;
    }

    setSubmitting(true);
    try {
      await createCarePlan({
        childId: child.id,
        childName: child.name,
        title: title.trim(),
        status: "active",
        startDate,
        targetDate,
        reviewDate,
        socialWorkerId: user?.uid,
        socialWorkerName: profile?.name || "Social Worker",
        educationLevel: educationLevel.trim() || child.educationLevel,
        educationGoals: educationGoals.trim(),
        healthGoals: healthGoals.trim(),
        emotionalGoals: emotionalGoals.trim(),
        lifeSkillsGoals: lifeSkillsGoals.trim(),
        interventions,
        progressNotes: "Initial care plan registered.",
        createdBy: user?.uid || "system",
      });

      toast.success("Individual Care Plan created successfully!");
      setDialogOpen(false);
      // Reset form
      setTitle("");
      setEducationGoals("");
      setHealthGoals("");
      setEmotionalGoals("");
      setLifeSkillsGoals("");
      setInterventions([]);
      loadPlans();
    } catch {
      toast.error("Failed to save care plan.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleIntervention = async (plan: CarePlan, intId: string) => {
    const updatedInts: CarePlanIntervention[] = plan.interventions.map((item) => {
      if (item.id === intId) {
        const nextStatus: "completed" | "in_progress" =
          item.status === "completed" ? "in_progress" : "completed";
        return { ...item, status: nextStatus };
      }
      return item;
    });

    try {
      await updateCarePlan(plan.id, { interventions: updatedInts });
      setCarePlans((prev) =>
        prev.map((p) => (p.id === plan.id ? { ...p, interventions: updatedInts } : p))
      );
      toast.success("Action status updated.");
    } catch {
      toast.error("Failed to update status.");
    }
  };

  const handleStatusChange = async (planId: string, nextStatus: CarePlanStatus) => {
    try {
      await updateCarePlan(planId, { status: nextStatus });
      setCarePlans((prev) =>
        prev.map((p) => (p.id === planId ? { ...p, status: nextStatus } : p))
      );
      toast.success(`Care Plan status changed to ${statusBadgeStyles[nextStatus].label}`);
    } catch {
      toast.error("Failed to update plan status.");
    }
  };

  const handleDelete = async (planId: string) => {
    if (!confirm("Are you sure you want to delete this care plan?")) return;
    try {
      await deleteCarePlan(planId);
      setCarePlans((prev) => prev.filter((p) => p.id !== planId));
      toast.success("Care plan deleted.");
    } catch {
      toast.error("Failed to delete care plan.");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-teal-500/10 border border-blue-200/70 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shrink-0">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-bold text-gray-900">
                Individual Care & Development Plans
              </h2>
              <Badge className="bg-blue-100 text-blue-800 border-blue-300 text-xs">
                Mpango wa Malezi
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Structured developmental milestones, educational goals, and case interventions for {child.name}
            </p>
          </div>
        </div>

        {(can("careplans:create") || can("children:edit")) && (
          <Button
            size="sm"
            onClick={() => setDialogOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Create Care Plan
          </Button>
        )}
      </div>

      {/* Care Plans List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : carePlans.length === 0 ? (
        <Card className="border border-dashed p-10 text-center space-y-3 rounded-2xl">
          <Target className="w-12 h-12 text-blue-400 mx-auto opacity-70" />
          <h3 className="text-base font-bold text-gray-800">No Care Plans Recorded Yet</h3>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
            Create an individual care plan to monitor education goals, personal health, life skills, and key review milestones for {child.name}.
          </p>
          {(can("careplans:create") || can("children:edit")) && (
            <Button
              size="sm"
              onClick={() => setDialogOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white mt-2"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Create First Care Plan
            </Button>
          )}
        </Card>
      ) : (
        <div className="space-y-6">
          {carePlans.map((plan) => {
            const badge = statusBadgeStyles[plan.status] || statusBadgeStyles.active;
            const completedInts = plan.interventions.filter((i) => i.status === "completed").length;
            const totalInts = plan.interventions.length;
            const progressPct = totalInts > 0 ? Math.round((completedInts / totalInts) * 100) : 0;

            return (
              <Card key={plan.id} className="border shadow-sm overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-gray-50 to-white pb-4 border-b">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <CardTitle className="text-base sm:text-lg font-bold text-gray-900">
                          {plan.title}
                        </CardTitle>
                        <Badge variant="outline" className={`text-xs font-semibold px-2.5 py-0.5 ${badge.class}`}>
                          <badge.icon className="w-3.5 h-3.5 mr-1 inline-block" />
                          {badge.label}
                        </Badge>
                      </div>
                      <CardDescription className="text-xs text-muted-foreground mt-1 flex items-center gap-3 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          Started: {formatDate(plan.startDate)}
                        </span>
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-amber-600" />
                          Next Review: {plan.reviewDate ? formatDate(plan.reviewDate) : "TBD"}
                        </span>
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                          Caseworker: {plan.socialWorkerName || "Assigned Worker"}
                        </span>
                      </CardDescription>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <Select
                        value={plan.status}
                        onValueChange={(val: CarePlanStatus) => handleStatusChange(plan.id, val)}
                        disabled={!can("careplans:edit")}
                      >
                        <SelectTrigger className="h-8 text-xs w-[140px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="in_review">In Review</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="needs_revision">Needs Revision</SelectItem>
                        </SelectContent>
                      </Select>

                      {can("careplans:delete") && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(plan.id)}
                          className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-6 space-y-6">
                  {/* Grid of Goals */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Education Goals */}
                    <div className="p-4 rounded-xl border border-amber-100 bg-amber-50/40 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                          <GraduationCap className="w-4 h-4 text-amber-600" />
                          Education Level & Academic Goals
                        </span>
                        <Badge className="bg-amber-100 text-amber-900 border-amber-300 text-[11px]">
                          {plan.educationLevel || child.educationLevel}
                        </Badge>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-800 leading-relaxed">
                        {plan.educationGoals}
                      </p>
                    </div>

                    {/* Health & Nutrition */}
                    <div className="p-4 rounded-xl border border-rose-100 bg-rose-50/40 space-y-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-rose-800 flex items-center gap-1.5">
                        <Heart className="w-4 h-4 text-rose-600" />
                        Health & Physical Wellness
                      </span>
                      <p className="text-xs sm:text-sm text-gray-800 leading-relaxed">
                        {plan.healthGoals || "Standard health monitoring and balanced nutrition plan."}
                      </p>
                    </div>

                    {/* Emotional & Behavioral */}
                    <div className="p-4 rounded-xl border border-indigo-100 bg-indigo-50/40 space-y-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-800 flex items-center gap-1.5">
                        <Smile className="w-4 h-4 text-indigo-600" />
                        Social & Emotional Milestones
                      </span>
                      <p className="text-xs sm:text-sm text-gray-800 leading-relaxed">
                        {plan.emotionalGoals || "Participation in peer social circles, choir, and arts."}
                      </p>
                    </div>

                    {/* Life Skills */}
                    <div className="p-4 rounded-xl border border-teal-100 bg-teal-50/40 space-y-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-teal-800 flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-teal-600" />
                        Daily Living & Practical Skills
                      </span>
                      <p className="text-xs sm:text-sm text-gray-800 leading-relaxed">
                        {plan.lifeSkillsGoals || "Building age-appropriate self-reliance and daily chores."}
                      </p>
                    </div>
                  </div>

                  {/* Interventions / Action Plan */}
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
                        <span>Action Steps & Interventions</span>
                        {totalInts > 0 && (
                          <Badge variant="secondary" className="text-xs">
                            {completedInts}/{totalInts} ({progressPct}%)
                          </Badge>
                        )}
                      </h4>
                    </div>

                    {plan.interventions.length === 0 ? (
                      <p className="text-xs text-muted-foreground italic">No action steps recorded.</p>
                    ) : (
                      <div className="space-y-2">
                        {plan.interventions.map((item) => (
                          <div
                            key={item.id}
                            className={`flex items-start justify-between p-3 rounded-xl border transition-colors ${
                              item.status === "completed"
                                ? "bg-emerald-50/60 border-emerald-200"
                                : "bg-gray-50 border-gray-200"
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <button
                                type="button"
                                onClick={() => handleToggleIntervention(plan, item.id)}
                                className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                                  item.status === "completed"
                                    ? "bg-emerald-600 border-emerald-600 text-white"
                                    : "bg-white border-gray-300 hover:border-gray-400"
                                }`}
                              >
                                {item.status === "completed" && <CheckCircle2 className="w-4 h-4" />}
                              </button>
                              <div className="space-y-0.5">
                                <p
                                  className={`text-xs sm:text-sm font-medium ${
                                    item.status === "completed" ? "line-through text-gray-500" : "text-gray-900"
                                  }`}
                                >
                                  {item.title}
                                </p>
                                {item.assignedTo && (
                                  <p className="text-[11px] text-muted-foreground">
                                    Assigned to: {item.assignedTo} {item.targetDate && `· Target: ${formatDate(item.targetDate)}`}
                                  </p>
                                )}
                              </div>
                            </div>
                            <Badge
                              variant="outline"
                              className={`text-[10px] uppercase font-semibold ${
                                item.status === "completed"
                                  ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                                  : "bg-amber-50 text-amber-700 border-amber-200"
                              }`}
                            >
                              {item.status === "completed" ? "Done" : "Pending"}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Care Plan Modal */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-[95vw] sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-600" />
              Create Individual Care Plan for {child.name}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Define educational objectives, health milestones, and key action steps for case management.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreatePlan} className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">
                Care Plan Title <span className="text-red-500">*</span>
              </Label>
              <Input
                placeholder="e.g. Primary School Academic & Sports Development Plan 2026"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="h-10"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-700">Education Level</Label>
                <Input
                  placeholder="e.g. Grade 3, Nursery, Form 1"
                  value={educationLevel}
                  onChange={(e) => setEducationLevel(e.target.value)}
                  className="h-10"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-700">Target Completion Date</Label>
                <Input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">
                Education & Academic Goals <span className="text-red-500">*</span>
              </Label>
              <Textarea
                placeholder="Specific subjects, literacy targets, tutoring needs, school attendance milestones..."
                rows={3}
                value={educationGoals}
                onChange={(e) => setEducationGoals(e.target.value)}
                required
                className="resize-none text-xs sm:text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-700">Health & Nutrition Goals</Label>
                <Textarea
                  placeholder="Physical wellness, clinic checkups, dietary needs..."
                  rows={2}
                  value={healthGoals}
                  onChange={(e) => setHealthGoals(e.target.value)}
                  className="resize-none text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-700">Social & Emotional Goals</Label>
                <Textarea
                  placeholder="Counseling, peer integration, extracurricular hobbies..."
                  rows={2}
                  value={emotionalGoals}
                  onChange={(e) => setEmotionalGoals(e.target.value)}
                  className="resize-none text-xs"
                />
              </div>
            </div>

            {/* Add Interventions */}
            <div className="space-y-2 pt-2 border-t">
              <Label className="text-xs font-semibold text-gray-700">Action Steps & Interventions</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="e.g. Schedule Saturday morning tutoring with volunteer"
                  value={interventionTitle}
                  onChange={(e) => setInterventionTitle(e.target.value)}
                  className="h-9 text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddIntervention}
                  className="h-9 shrink-0 text-xs"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" /> Add Step
                </Button>
              </div>

              {interventions.length > 0 && (
                <div className="space-y-1.5 mt-2">
                  {interventions.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-2 rounded-lg bg-gray-50 border text-xs"
                    >
                      <span>{item.title}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveIntervention(item.id)}
                        className="text-red-500 hover:text-red-700 ml-2"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setDialogOpen(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={submitting}
                className="bg-blue-600 hover:bg-blue-700 text-white min-w-[130px]"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Create Plan"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

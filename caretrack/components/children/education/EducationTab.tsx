"use client";

import { useEffect, useState, useCallback } from "react";
import {
  GraduationCap,
  School,
  BookOpen,
  Calendar,
  Phone,
  Plus,
  Trash2,
  Edit2,
  Award,
  Loader2,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Baby, Sparkles } from "lucide-react";
import InfantDevelopmentTracker from "./InfantDevelopmentTracker";
import { calculateAge } from "@/lib/firebase/children";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Child, EducationProfile, EducationTermResult, EnrollmentStatus } from "@/types";
import {
  getEducationProfile,
  updateEducationProfile,
  getTermResults,
  addTermResult,
  deleteTermResult,
} from "@/lib/firebase/education";
import { useAuthContext } from "@/context/AuthContext";
import { useRole } from "@/hooks/useRole";
import OfflineGuard from "@/components/pwa/OfflineGuard";
import EducationProgressChart from "./charts/EducationProgressChart";

interface EducationTabProps {
  child: Child;
}

const statusBadgeColor: Record<EnrollmentStatus, string> = {
  enrolled: "bg-emerald-50 text-emerald-700 border-emerald-200",
  completed: "bg-blue-50 text-blue-700 border-blue-200",
  transferred: "bg-purple-50 text-purple-700 border-purple-200",
  suspended: "bg-amber-50 text-amber-700 border-amber-200",
  not_enrolled: "bg-gray-100 text-gray-700 border-gray-200",
};

export default function EducationTab({ child }: EducationTabProps) {
  const { user } = useAuthContext();
  const { role, can } = useRole();

  const [profile, setProfile] = useState<EducationProfile | null>(null);
  const [termResults, setTermResults] = useState<EducationTermResult[]>([]);
  const [loading, setLoading] = useState(true);

  // Profile Edit Modal State
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [schoolName, setSchoolName] = useState("");
  const [currentGrade, setCurrentGrade] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [enrollmentStatus, setEnrollmentStatus] = useState<EnrollmentStatus>("enrolled");
  const [teacherContact, setTeacherContact] = useState("");
  const [notes, setNotes] = useState("");

  // Term Result Add Modal State
  const [addTermOpen, setAddTermOpen] = useState(false);
  const [addingTerm, setAddingTerm] = useState(false);
  const [termName, setTermName] = useState("Term 1");
  const [termYear, setTermYear] = useState(new Date().getFullYear().toString());
  const [mathScore, setMathScore] = useState<number>(75);
  const [englishScore, setEnglishScore] = useState<number>(80);
  const [scienceScore, setScienceScore] = useState<number>(78);
  const [socialScore, setSocialScore] = useState<number>(70);
  const [comments, setComments] = useState("");

  const loadEducationData = useCallback(async () => {
    try {
      setLoading(true);
      const [profData, termsData] = await Promise.all([
        getEducationProfile(child.id),
        getTermResults(child.id),
      ]);

      if (profData) {
        setProfile(profData);
        setSchoolName(profData.schoolName || "");
        setCurrentGrade(profData.currentGrade || child.educationLevel || "");
        setAcademicYear(profData.academicYear || new Date().getFullYear().toString());
        setEnrollmentStatus(profData.status || "enrolled");
        setTeacherContact(profData.teacherContact || "");
        setNotes(profData.notes || "");
      } else {
        // Default values from child record
        setCurrentGrade(child.educationLevel || "Primary 1");
      }

      setTermResults(termsData);
    } catch (err) {
      console.error("Error loading education data:", err);
      toast.error("Failed to load education profile.");
    } finally {
      setLoading(false);
    }
  }, [child.id, child.educationLevel]);

  useEffect(() => {
    loadEducationData();
  }, [loadEducationData]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      setSavingProfile(true);
      await updateEducationProfile(
        child.id,
        {
          schoolName,
          currentGrade,
          academicYear,
          status: enrollmentStatus,
          teacherContact,
          notes,
        },
        { id: user.uid, name: user.displayName || "User", role: role || "assistant" }
      );

      toast.success("Education profile updated successfully!");
      setEditProfileOpen(false);
      loadEducationData();
    } catch {
      toast.error("Failed to save education profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddTerm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      setAddingTerm(true);
      await addTermResult(
        child.id,
        {
          term: termName,
          year: parseInt(termYear, 10) || new Date().getFullYear(),
          mathScore: Number(mathScore),
          englishScore: Number(englishScore),
          scienceScore: Number(scienceScore),
          socialStudiesScore: Number(socialScore),
          overallScore: 0, // calculated by service
          teacherComments: comments,
        },
        { id: user.uid, name: user.displayName || "User", role: role || "assistant" }
      );

      toast.success("Term result added!");
      setAddTermOpen(false);
      setComments("");
      loadEducationData();
    } catch {
      toast.error("Failed to add term result.");
    } finally {
      setAddingTerm(false);
    }
  };

  const handleDeleteTerm = async (termId: string) => {
    if (!user || !confirm("Are you sure you want to delete this term result?")) return;

    try {
      await deleteTermResult(child.id, termId, {
        id: user.uid,
        name: user.displayName || "User",
        role: role || "assistant",
      });
      toast.success("Term result deleted.");
      loadEducationData();
    } catch {
      toast.error("Failed to delete term result.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-brand-600 mr-2" />
        <span className="text-sm font-medium text-muted-foreground">Loading education profile...</span>
      </div>
    );
  }

  const childAge = calculateAge(child.dob);

  return (
    <div className="space-y-6">
      <Tabs defaultValue={childAge <= 5 ? "early-development" : "academic"} className="space-y-6">
        <TabsList className="bg-gray-100 p-1 rounded-xl">
          <TabsTrigger value="academic" className="px-4 py-2 text-xs font-bold rounded-lg flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-amber-600" />
            School Enrollment & Academic Terms
          </TabsTrigger>
          <TabsTrigger value="early-development" className="px-4 py-2 text-xs font-bold rounded-lg flex items-center gap-2">
            <Baby className="w-4 h-4 text-pink-600" />
            Early Childhood & Infant Milestones (0-6 yrs)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="early-development" className="space-y-6">
          <InfantDevelopmentTracker child={child} />
        </TabsContent>

        <TabsContent value="academic" className="space-y-6">
          {/* ── Overview Header ────────────────────────────────────────────── */}
          <Card className="border shadow-sm">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-amber-500" />
                  School Enrollment & Education Overview
                </CardTitle>
                <CardDescription className="text-xs">
                  Academic placement, institution details, and teacher contacts.
                </CardDescription>
              </div>

              {can("children:edit") && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditProfileOpen(true)}
                  className="text-xs h-8 gap-1.5"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  Edit Education Profile
                </Button>
              )}
            </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-1">
                <School className="w-3.5 h-3.5 text-brand-500" />
                School Name
              </p>
              <p className="text-sm font-bold text-gray-900">
                {profile?.schoolName || "Not Specified"}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5 text-brand-500" />
                Current Grade / Level
              </p>
              <p className="text-sm font-bold text-gray-900">
                {profile?.currentGrade || child.educationLevel || "Primary 1"}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-brand-500" />
                Academic Year
              </p>
              <p className="text-sm font-bold text-gray-900">
                {profile?.academicYear || new Date().getFullYear()}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-brand-500" />
                Enrollment Status
              </p>
              <div>
                <Badge
                  variant="outline"
                  className={`capitalize font-semibold text-xs ${
                    statusBadgeColor[profile?.status || "enrolled"]
                  }`}
                >
                  {profile?.status ? profile.status.replace("_", " ") : "enrolled"}
                </Badge>
              </div>
            </div>
          </div>

          {(profile?.teacherContact || profile?.notes) && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {profile.teacherContact && (
                <div className="flex items-center gap-2 text-gray-700 bg-white p-3 rounded-lg border">
                  <Phone className="w-4 h-4 text-brand-600 shrink-0" />
                  <div>
                    <span className="font-semibold text-gray-900 block">Teacher Contact</span>
                    <span>{profile.teacherContact}</span>
                  </div>
                </div>
              )}
              {profile.notes && (
                <div className="flex items-start gap-2 text-gray-700 bg-white p-3 rounded-lg border">
                  <FileText className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-gray-900 block">Academic Notes</span>
                    <span>{profile.notes}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Education Progress & Analytics Charts ────────────────────────── */}
      {termResults.length > 0 && (
        <EducationProgressChart termResults={termResults} />
      )}

      {/* ── Term Results Section ────────────────────────────────────────── */}
      <Card className="border shadow-sm">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-brand-600" />
              Academic Term Results & Performance
            </CardTitle>
            <CardDescription className="text-xs">
              Recorded term scores, subjects, and teacher feedback.
            </CardDescription>
          </div>

          {can("children:edit") && (
            <Button
              size="sm"
              onClick={() => setAddTermOpen(true)}
              className="bg-brand-600 hover:bg-brand-700 text-white text-xs h-8 gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Term Result
            </Button>
          )}
        </CardHeader>
        <CardContent className="pt-0">
          {termResults.length === 0 ? (
            <div className="text-center py-10 border border-dashed rounded-xl bg-gray-50/50">
              <GraduationCap className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-gray-800">No Term Results Recorded</p>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1 mb-4">
                Add term examination scores to track this child&apos;s academic progress over time.
              </p>
              {can("children:edit") && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setAddTermOpen(true)}
                  className="text-xs gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add First Term Result
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto border rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 border-b text-gray-700 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Term & Year</th>
                    <th className="px-4 py-3">Math</th>
                    <th className="px-4 py-3">English</th>
                    <th className="px-4 py-3">Science</th>
                    <th className="px-4 py-3">Social St.</th>
                    <th className="px-4 py-3">Average</th>
                    <th className="px-4 py-3">Grade</th>
                    <th className="px-4 py-3">Comments</th>
                    {can("children:edit") && <th className="px-4 py-3 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {termResults.map((tr) => (
                    <tr key={tr.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="px-4 py-3 font-bold text-gray-900">
                        {tr.term} {tr.year}
                      </td>
                      <td className="px-4 py-3 font-semibold text-gray-700">{tr.mathScore}%</td>
                      <td className="px-4 py-3 font-semibold text-gray-700">{tr.englishScore}%</td>
                      <td className="px-4 py-3 font-semibold text-gray-700">{tr.scienceScore}%</td>
                      <td className="px-4 py-3 font-semibold text-gray-700">
                        {tr.socialStudiesScore !== undefined ? `${tr.socialStudiesScore}%` : "—"}
                      </td>
                      <td className="px-4 py-3 font-bold text-brand-700">{tr.overallScore}%</td>
                      <td className="px-4 py-3">
                        <Badge
                          variant="secondary"
                          className={`font-bold text-xs ${
                            tr.overallGrade === "A"
                              ? "bg-emerald-100 text-emerald-800"
                              : tr.overallGrade === "B"
                              ? "bg-blue-100 text-blue-800"
                              : tr.overallGrade === "C"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          Grade {tr.overallGrade || "C"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-gray-600 max-w-xs truncate">
                        {tr.teacherComments || "—"}
                      </td>
                      {can("children:edit") && (
                        <td className="px-4 py-3 text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteTerm(tr.id)}
                            className="h-7 w-7 text-red-500 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
      </TabsContent>
      </Tabs>

      {/* ── Edit Education Profile Modal ────────────────────────────────── */}
      <Dialog open={editProfileOpen} onOpenChange={setEditProfileOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleSaveProfile}>
            <DialogHeader>
              <DialogTitle className="text-base font-bold flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-brand-600" />
                Edit Education Profile
              </DialogTitle>
              <DialogDescription className="text-xs">
                Update school enrollment details for {child.name}.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4 text-xs">
              <div className="space-y-1.5">
                <Label htmlFor="schoolName" className="text-xs font-semibold">
                  School / Institution Name
                </Label>
                <Input
                  id="schoolName"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="e.g. Al Noor Primary School"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="currentGrade" className="text-xs font-semibold">
                    Current Grade / Level
                  </Label>
                  <Input
                    id="currentGrade"
                    value={currentGrade}
                    onChange={(e) => setCurrentGrade(e.target.value)}
                    placeholder="e.g. Primary 4"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="academicYear" className="text-xs font-semibold">
                    Academic Year
                  </Label>
                  <Input
                    id="academicYear"
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    placeholder="e.g. 2024"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="enrollmentStatus" className="text-xs font-semibold">
                  Enrollment Status
                </Label>
                <Select
                  value={enrollmentStatus}
                  onValueChange={(val) => setEnrollmentStatus(val as EnrollmentStatus)}
                >
                  <SelectTrigger id="enrollmentStatus" className="h-9 text-xs">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="enrolled">Enrolled & Active</SelectItem>
                    <SelectItem value="completed">Completed School</SelectItem>
                    <SelectItem value="transferred">Transferred</SelectItem>
                    <SelectItem value="suspended">Suspended / Paused</SelectItem>
                    <SelectItem value="not_enrolled">Not Enrolled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="teacherContact" className="text-xs font-semibold">
                  Teacher / School Contact Info
                </Label>
                <Input
                  id="teacherContact"
                  value={teacherContact}
                  onChange={(e) => setTeacherContact(e.target.value)}
                  placeholder="e.g. Mr. Hassan (+254 700 000 000)"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="notes" className="text-xs font-semibold">
                  Academic Notes
                </Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Special education needs, performance observations..."
                  rows={3}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditProfileOpen(false)}
                className="text-xs h-9"
              >
                Cancel
              </Button>
              <OfflineGuard softMode actionLabel="update education profile">
                <Button
                  type="submit"
                  disabled={savingProfile}
                  className="bg-brand-600 hover:bg-brand-700 text-white text-xs h-9"
                >
                  {savingProfile ? "Saving..." : "Save Profile"}
                </Button>
              </OfflineGuard>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ── Add Term Result Modal ────────────────────────────────────────── */}
      <Dialog open={addTermOpen} onOpenChange={setAddTermOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleAddTerm}>
            <DialogHeader>
              <DialogTitle className="text-base font-bold flex items-center gap-2">
                <Plus className="w-4 h-4 text-brand-600" />
                Add Term Result
              </DialogTitle>
              <DialogDescription className="text-xs">
                Enter exam results across core subjects.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="termName" className="text-xs font-semibold">
                    Term
                  </Label>
                  <Select value={termName} onValueChange={setTermName}>
                    <SelectTrigger id="termName" className="h-9 text-xs">
                      <SelectValue placeholder="Select Term" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Term 1">Term 1</SelectItem>
                      <SelectItem value="Term 2">Term 2</SelectItem>
                      <SelectItem value="Term 3">Term 3</SelectItem>
                      <SelectItem value="Final Exam">Final Exam</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="termYear" className="text-xs font-semibold">
                    Year
                  </Label>
                  <Input
                    id="termYear"
                    value={termYear}
                    onChange={(e) => setTermYear(e.target.value)}
                    placeholder="2024"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="mathScore" className="text-xs font-semibold">
                    Mathematics (%)
                  </Label>
                  <Input
                    id="mathScore"
                    type="number"
                    min="0"
                    max="100"
                    value={mathScore}
                    onChange={(e) => setMathScore(Number(e.target.value))}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="englishScore" className="text-xs font-semibold">
                    English Language (%)
                  </Label>
                  <Input
                    id="englishScore"
                    type="number"
                    min="0"
                    max="100"
                    value={englishScore}
                    onChange={(e) => setEnglishScore(Number(e.target.value))}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="scienceScore" className="text-xs font-semibold">
                    Science (%)
                  </Label>
                  <Input
                    id="scienceScore"
                    type="number"
                    min="0"
                    max="100"
                    value={scienceScore}
                    onChange={(e) => setScienceScore(Number(e.target.value))}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="socialScore" className="text-xs font-semibold">
                    Social Studies (%)
                  </Label>
                  <Input
                    id="socialScore"
                    type="number"
                    min="0"
                    max="100"
                    value={socialScore}
                    onChange={(e) => setSocialScore(Number(e.target.value))}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="comments" className="text-xs font-semibold">
                  Teacher Comments / Feedback
                </Label>
                <Textarea
                  id="comments"
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="e.g. Excellent progress in Mathematics. Shows good discipline."
                  rows={2}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddTermOpen(false)}
                className="text-xs h-9"
              >
                Cancel
              </Button>
              <OfflineGuard softMode actionLabel="add term result">
                <Button
                  type="submit"
                  disabled={addingTerm}
                  className="bg-brand-600 hover:bg-brand-700 text-white text-xs h-9"
                >
                  {addingTerm ? "Adding..." : "Add Term Result"}
                </Button>
              </OfflineGuard>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

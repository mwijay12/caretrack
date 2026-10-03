"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  User,
  Heart,
  GraduationCap,
  Pencil,
  Printer,
  Sparkles,
  ShieldCheck,
  BookOpen,
  Target,
  Stethoscope,
  HeartHandshake,
} from "lucide-react";
import { Child, LegalDocument } from "@/types";
import { getInitials, formatDate } from "@/lib/utils";
import { calculateAge } from "@/lib/firebase/children";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ChildTimelineTab from "./timeline/ChildTimelineTab";
import StatusBadge from "@/components/shared/StatusBadge";
import DeleteChildDialog from "./DeleteChildDialog";
import EditChildForm from "./EditChildForm";
import LegalDocuments from "./LegalDocuments";
import { useRole } from "@/hooks/useRole";
import ProfileCardModal from "./profile-card/ProfileCardModal";
import EducationTab from "./education/EducationTab";
import AIProgressTab from "./ai-summary/AIProgressTab";
import ChildStoryTab from "./ChildStoryTab";
import CarePlanTab from "./care-plan/CarePlanTab";
import HealthcareTab from "./healthcare/HealthcareTab";
import SocialWorkTab from "./social-work/SocialWorkTab";

interface ChildProfileProps {
  child: Child;
  onChildUpdated: (updatedChild: Child) => void;
}

function InfoRow({
  label,
  value,
  multiline = false,
}: {
  label: string;
  value?: string | number | null;
  multiline?: boolean;
}) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
        {label}
      </p>
      {multiline ? (
        <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
          {value || "—"}
        </p>
      ) : (
        <p className="text-sm font-medium text-gray-900">{value || "—"}</p>
      )}
    </div>
  );
}

const genderBadgeClass: Record<string, string> = {
  male: "bg-blue-50 text-blue-700 border-blue-200",
  female: "bg-pink-50 text-pink-700 border-pink-200",
  other: "bg-purple-50 text-purple-700 border-purple-200",
};

export default function ChildProfile({
  child: initialChild,
  onChildUpdated,
}: ChildProfileProps) {
  const { can } = useRole();
  const [child, setChild] = useState<Child>(initialChild);
  const [isEditing, setIsEditing] = useState(false);
  const [printModalOpen, setPrintModalOpen] = useState(false);

  const age = calculateAge(child.dob);

  const handleSave = (updatedChild: Child) => {
    setChild(updatedChild);
    setIsEditing(false);
    onChildUpdated(updatedChild);
  };

  const handleDocumentsChange = (documents: LegalDocument[]) => {
    const updatedChild = { ...child, legalDocuments: documents };
    setChild(updatedChild);
    onChildUpdated(updatedChild);
  };

  if (isEditing) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
            <Pencil className="w-4 h-4 text-amber-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">Edit Profile</h2>
            <p className="text-sm text-muted-foreground">
              Editing — {child.name}
            </p>
          </div>
        </div>
        <EditChildForm
          child={child}
          onSave={handleSave}
          onCancel={() => setIsEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header card */}
      <Card className="border shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
              <Avatar className="w-24 h-24 border-2 border-brand-100 shadow-sm shrink-0">
                <AvatarImage src={child.photoURL || ""} alt={child.name} />
                <AvatarFallback className="bg-brand-600 text-white text-2xl font-bold">
                  {getInitials(child.name)}
                </AvatarFallback>
              </Avatar>

              <div className="space-y-2">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    {child.name}
                  </h1>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    Admitted {formatDate(child.admissionDate)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <Badge variant="outline" className="text-xs font-semibold bg-blue-50 text-blue-700 border-blue-200 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-blue-600" />
                    Demo Record (Rekodi ya Mfano)
                  </Badge>

                  <Badge
                    variant="outline"
                    className={`capitalize font-semibold text-xs ${
                      genderBadgeClass[child.gender] || "bg-gray-50 text-gray-700"
                    }`}
                  >
                    {child.gender}
                  </Badge>

                  <Badge variant="outline" className="text-xs font-semibold bg-gray-50 text-gray-700">
                    {age} yrs old
                  </Badge>

                  <StatusBadge status={child.status} />

                  {child.educationLevel && (
                    <Badge variant="outline" className="text-xs bg-amber-50 text-amber-800 border-amber-200">
                      <GraduationCap className="w-3 h-3 mr-1" />
                      {child.educationLevel}
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 self-end sm:self-auto flex-wrap">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPrintModalOpen(true)}
                className="border-brand-200 text-brand-700 hover:bg-brand-50"
              >
                <Printer className="w-4 h-4 mr-2" />
                Print / Export Profile
              </Button>

              {can("children:edit") && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                  className="border-gray-200 text-gray-700 hover:bg-gray-50"
                >
                  <Pencil className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
              )}

              {can("children:delete") && (
                <DeleteChildDialog child={child} />
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Printable Profile Card Modal */}
      <ProfileCardModal
        open={printModalOpen}
        onClose={() => setPrintModalOpen(false)}
        child={child}
      />

      {/* Tabs section */}
      <Tabs defaultValue="story" className="space-y-6 max-w-full overflow-hidden">
        <div className="w-full overflow-x-auto no-scrollbar pb-1">
          <TabsList className="bg-gray-100 p-1 rounded-xl flex w-max min-w-full justify-start sm:justify-center">
            <TabsTrigger value="story" className="px-3.5 sm:px-4 py-2 text-xs font-bold rounded-lg shrink-0 whitespace-nowrap flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" /> Child Story
            </TabsTrigger>
            <TabsTrigger value="care-plan" className="px-3.5 sm:px-4 py-2 text-xs font-bold rounded-lg shrink-0 whitespace-nowrap flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5" /> Care Plan
            </TabsTrigger>
            <TabsTrigger value="healthcare" className="px-3.5 sm:px-4 py-2 text-xs font-bold rounded-lg shrink-0 whitespace-nowrap flex items-center gap-1.5">
              <Stethoscope className="w-3.5 h-3.5" /> Healthcare &amp; Clinic
            </TabsTrigger>
            <TabsTrigger value="social-work" className="px-3.5 sm:px-4 py-2 text-xs font-bold rounded-lg shrink-0 whitespace-nowrap flex items-center gap-1.5">
              <HeartHandshake className="w-3.5 h-3.5" /> Social Work &amp; Visitors
            </TabsTrigger>
            <TabsTrigger value="details" className="px-3.5 sm:px-4 py-2 text-xs font-bold rounded-lg shrink-0 whitespace-nowrap">
              Profile Details
            </TabsTrigger>
            <TabsTrigger value="education" className="px-3.5 sm:px-4 py-2 text-xs font-bold rounded-lg shrink-0 whitespace-nowrap">
              Education & ECD
            </TabsTrigger>
            <TabsTrigger value="timeline" className="px-3.5 sm:px-4 py-2 text-xs font-bold rounded-lg shrink-0 whitespace-nowrap">
              Timeline
            </TabsTrigger>
            <TabsTrigger value="ai-summary" className="px-3.5 sm:px-4 py-2 text-xs font-bold rounded-lg shrink-0 whitespace-nowrap flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-brand-600" />
              AI Summary
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="story" className="space-y-6">
          <ChildStoryTab child={child} onChildUpdated={(c) => { setChild(c); onChildUpdated(c); }} />
        </TabsContent>

        <TabsContent value="care-plan" className="space-y-6">
          <CarePlanTab child={child} />
        </TabsContent>

        <TabsContent value="healthcare" className="space-y-6">
          <HealthcareTab child={child} />
        </TabsContent>

        <TabsContent value="social-work" className="space-y-6">
          <SocialWorkTab child={child} />
        </TabsContent>

        <TabsContent value="details" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="border shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <User className="w-4 h-4 text-brand-500" />
                    Personal Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InfoRow label="Full Name" value={child.name} />
                    <InfoRow label="Gender" value={child.gender} />
                    <InfoRow label="Date of Birth" value={formatDate(child.dob)} />
                    <InfoRow label="Age" value={`${age} years old`} />
                    <InfoRow label="Admission Date" value={formatDate(child.admissionDate)} />
                    <InfoRow label="Status" value={child.status} />
                    <InfoRow label="Place of Birth" value={child.birthPlace || "—"} />
                    <InfoRow label="Education Level" value={child.educationLevel} />
                  </div>
                </CardContent>
              </Card>

              <Card className="border shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Heart className="w-4 h-4 text-rose-500" />
                    Health Overview
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <InfoRow label="Health Overview" value={child.healthInfo} multiline />
                </CardContent>
              </Card>

              <Card className="border shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-amber-500" />
                    Education & Background Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0 space-y-4">
                  <InfoRow label="Education Level" value={child.educationLevel} />
                  <Separator />
                  <InfoRow label="Family & Admission Background" value={child.familyBackground || child.notes} multiline />
                </CardContent>
              </Card>
            </div>

            <div>
              <LegalDocuments
                childId={child.id}
                documents={child.legalDocuments || []}
                onDocumentsChange={handleDocumentsChange}
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="education">
          <EducationTab child={child} />
        </TabsContent>

        <TabsContent value="timeline">
          <ChildTimelineTab
            child={child}
            onChildUpdate={() => onChildUpdated(child)}
          />
        </TabsContent>

        <TabsContent value="ai-summary">
          <AIProgressTab child={child} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
